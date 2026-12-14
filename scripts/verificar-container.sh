#!/usr/bin/env bash
# verificar-container.sh (BL-21)
# O painel roda num contêiner que só a própria máquina alcança (ADR-003). Este script:
#   1. copia o repositório para uma pasta temporária (o teste salva conteúdo; o portfolio.json
#      de verdade não é tocado) e põe iscas que não podem entrar na imagem (.env.local, .git,
#      node_modules da máquina), geradas aqui e nunca commitadas;
#   2. sobe o compose e espera o painel ficar saudável;
#   3. confere que o painel responde em 127.0.0.1 e que a porta não está aberta em outra interface;
#   4. salva pelo painel e confere que o arquivo mudou na máquina (volumes);
#   5. confere que o processo não roda como root e que as iscas não estão na imagem.
# Precisa de Docker com Compose v2. Rede com proxy: VERIFICAR_CONTEINER_EXTRA=<compose extra>.
set -euo pipefail

raiz="$(git rev-parse --show-toplevel)"
cd "$raiz"
falhas=0
falhar() { echo "FALHA: $*" >&2; falhas=$((falhas + 1)); }
fim() {
  if ((falhas > 0)); then
    echo "verificar-container: $falhas falha(s)." >&2
    exit 1
  fi
}

if ! docker compose version >/dev/null 2>&1; then
  falhar "Docker com Compose v2 não encontrado"
  fim
fi

for arquivo in Dockerfile compose.yaml .dockerignore; do
  [[ -f "$arquivo" ]] || falhar "$arquivo não existe"
done
fim

url="http://127.0.0.1:5173"
projeto="portfolio-verificar-$$"
tmp="$(mktemp -d)"
compose=(docker compose -p "$projeto" --project-directory "$tmp" -f "$tmp/compose.yaml")
if [[ -n "${VERIFICAR_CONTEINER_EXTRA:-}" ]]; then
  compose+=(-f "$VERIFICAR_CONTEINER_EXTRA")
fi
limpar() {
  "${compose[@]}" down -v --rmi local --remove-orphans >/dev/null 2>&1 || true
  rm -rf "$tmp"
}
trap limpar EXIT

# 1. Cópia do que está no Git (e do que ainda não foi commitado, fora o ignorado), mais as iscas.
git ls-files -z -co --exclude-standard | tar --null -T - -cf - | tar -xf - -C "$tmp"
isca="isca-$(od -An -tx1 -N16 /dev/urandom | tr -d ' \n')"
printf 'SEGREDO_FALSO=%s\n' "$isca" >"$tmp/.env.local"
mkdir -p "$tmp/.git" "$tmp/node_modules/isca-da-maquina"
printf '%s\n' "$isca" >"$tmp/.git/isca"
printf '%s\n' "$isca" >"$tmp/node_modules/isca-da-maquina/index.js"
# O contêiner grava como outro usuário; na cópia, as duas pastas montadas ficam graváveis.
chmod -R a+rwX "$tmp/src/content" "$tmp/public/uploads"

# 2. Sobe e espera o healthcheck.
if ! "${compose[@]}" up -d --build --wait --wait-timeout 300; then
  "${compose[@]}" logs --no-color --tail 50 >&2 || true
  falhar "o compose não subiu ou o painel não ficou saudável"
  fim
fi

# 3. Responde em 127.0.0.1 e só lá.
curl -fsS -o /dev/null "$url/admin" || falhar "o painel não respondeu em $url/admin"
conteudo="$(curl -fsS -H 'X-Portfolio-Admin: 1' "$url/api/admin/conteudo")" || falhar "a API do painel não respondeu em 127.0.0.1"

ligacoes="$("${compose[@]}" port --index 1 painel 5173 2>/dev/null || true)"
ids="$("${compose[@]}" ps -q painel)"
todas="$(docker inspect -f '{{range $p, $l := .NetworkSettings.Ports}}{{range $l}}{{$p}}={{.HostIp}}:{{.HostPort}} {{end}}{{end}}' $ids)"
[[ "$ligacoes" == "127.0.0.1:5173" ]] || falhar "a porta do painel deveria ser 127.0.0.1:5173, é \"$ligacoes\""
for ligacao in $todas; do
  [[ "$ligacao" == *=127.0.0.1:* ]] || falhar "porta publicada fora de 127.0.0.1: $ligacao"
done
if command -v hostname >/dev/null && ip_externo="$(hostname -I 2>/dev/null | awk '{print $1}')" && [[ -n "$ip_externo" ]]; then
  if curl -fsS --noproxy '*' --max-time 3 -o /dev/null "http://$ip_externo:5173/" 2>/dev/null; then
    falhar "o painel respondeu pelo IP da rede ($ip_externo); deveria responder só em 127.0.0.1"
  fi
fi

# 4. Salvar pelo painel muda os arquivos da máquina.
marca="Funcao de teste do conteiner"
novo="$(printf '%s' "$conteudo" | node -e '
  let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
    const c = JSON.parse(s); c.perfil.funcao = process.argv[1]; process.stdout.write(JSON.stringify(c));
  });' "$marca")"
status="$(curl -sS -o /dev/null -w '%{http_code}' -X PUT "$url/api/admin/conteudo" \
  -H 'X-Portfolio-Admin: 1' -H "Origin: $url" -H 'Content-Type: application/json' --data-binary "$novo")"
[[ "$status" == "200" ]] || falhar "salvar o conteúdo pelo painel deu $status"
grep -qF "$marca" "$tmp/src/content/portfolio.json" || falhar "o conteúdo salvo no contêiner não apareceu em src/content/ da máquina"

printf '\x89PNG\r\n\x1a\nimagem-falsa' >"$tmp/capa-falsa.png"
resposta="$(curl -sS -X POST "$url/api/admin/upload?pasta=projetos&nome=capa-do-conteiner.png" \
  -H 'X-Portfolio-Admin: 1' -H "Origin: $url" -H 'Content-Type: image/png' --data-binary "@$tmp/capa-falsa.png")"
[[ "$resposta" == *'/uploads/projetos/capa-do-conteiner.png'* ]] || falhar "o envio de imagem respondeu: $resposta"
[[ -f "$tmp/public/uploads/projetos/capa-do-conteiner.png" ]] || falhar "a imagem enviada não apareceu em public/uploads/ da máquina"

# 5. Sem root e sem as iscas na imagem.
uid="$("${compose[@]}" exec -T painel id -u)"
[[ "$uid" != "0" ]] || falhar "o painel roda como root dentro do contêiner"
for caminho in /app/.env.local /app/.git /app/node_modules/isca-da-maquina; do
  if "${compose[@]}" exec -T painel test -e "$caminho"; then
    falhar "a imagem contém $caminho (falta no .dockerignore)"
  fi
done
# find + grep do BusyBox (a imagem é Alpine): sem --exclude-dir. Erro na busca também é falha.
if ! achados="$("${compose[@]}" exec -T painel sh -c \
  'find /app -path /app/node_modules -prune -o -type f -exec grep -lF -- "$1" {} +; [ $? -le 1 ]' sh "$isca")"; then
  falhar "não foi possível procurar a isca dentro do contêiner"
elif [[ -n "$achados" ]]; then
  falhar "a isca gerada por este script apareceu dentro do contêiner: $achados"
fi

fim
echo "verificar-container: painel saudável só em 127.0.0.1, salva na máquina, sem root e sem segredo na imagem."
