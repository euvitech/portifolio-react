#!/usr/bin/env bash
# verificar-site-publicado.sh (BL-22)
# Prova que o site publicado é o deste repositório e não tem o painel (ADR-003).
# Uso: bash scripts/verificar-site-publicado.sh https://portifolio-react-ashen.vercel.app
#
# Confere:
#   1. / responde 200 com o <title> do index.html do repositório;
#   2. no navegador, o nome do perfil e os projetos visíveis de src/content/portfolio.json aparecem;
#   3. o formulário de contato está ligado (variáveis do EmailJS configuradas na Vercel);
#   4. /admin, /api/admin/conteudo e um endereço inventado dão 404, e /admin mostra "Página não encontrada";
#   5. nenhum arquivo JS publicado tem marca do painel.
set -euo pipefail

url="${1:-}"
if [[ -z "$url" ]]; then
  echo "uso: bash scripts/verificar-site-publicado.sh <url-do-site>" >&2
  exit 2
fi
url="${url%/}"
raiz="$(git rev-parse --show-toplevel)"
cd "$raiz"

falhas=0
falhar() { echo "FALHA: $*" >&2; falhas=$((falhas + 1)); }
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

status() { curl -s -o "$2" -w '%{http_code}' --max-time 30 "$url$1" || echo 000; }

# 1. Início com o título do repositório.
titulo_esperado="$(sed -n 's:.*<title>\(.*\)</title>.*:\1:p' index.html | head -1)"
codigo="$(status / "$tmp/inicio.html")"
if [[ "$codigo" != 200 ]]; then
  falhar "/ respondeu $codigo (esperado 200)"
else
  titulo="$(sed -n 's:.*<title>\(.*\)</title>.*:\1:p' "$tmp/inicio.html" | head -1)"
  [[ "$titulo" == "$titulo_esperado" ]] || falhar "título publicado \"$titulo\", esperado \"$titulo_esperado\""
fi

# 4. Nada do painel: tudo 404 (a página é a 404 do próprio site, BL-15).
for caminho in /admin /admin/ /api/admin/conteudo /api/admin/upload /pagina-que-nao-existe; do
  codigo="$(status "$caminho" "$tmp/resposta")"
  [[ "$codigo" == 404 ]] || falhar "$caminho respondeu $codigo (esperado 404)"
  if grep -qF -e "Painel do portfólio" -e '"perfil"' "$tmp/resposta"; then
    falhar "$caminho devolveu conteúdo do painel ou da API"
  fi
done

# 5. Nenhum JS publicado com marca do painel (mesmas marcas de verificar-build-vercel.sh).
scripts_js="$(grep -o 'src="/assets/[^"]*\.js"' "$tmp/inicio.html" 2>/dev/null | sed 's/src="//; s/"$//' || true)"
if [[ -z "$scripts_js" ]]; then
  falhar "o index.html publicado não aponta para nenhum JS em /assets (checagem sem dados não é checagem)"
fi
for js in $scripts_js; do
  curl -s --max-time 30 "$url$js" >"$tmp/app.js"
  for marca in "Painel do portfólio" "/api/admin" "X-Portfolio-Admin"; do
    if grep -qF -- "$marca" "$tmp/app.js"; then falhar "$js contém \"$marca\""; fi
  done
done

# 2 e 3. No navegador: conteúdo do repositório, contato ligado e a 404 em /admin.
if ! node scripts/verificar-site-publicado.mjs "$url"; then
  falhar "a checagem no navegador falhou (detalhes acima)"
fi

if ((falhas > 0)); then
  echo "verificar-site-publicado: $falhas falha(s) em $url." >&2
  exit 1
fi
echo "verificar-site-publicado: $url é o site deste repositório, sem o painel."
