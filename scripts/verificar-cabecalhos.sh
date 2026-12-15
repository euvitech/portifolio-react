#!/usr/bin/env bash
# verificar-cabecalhos.sh (BL-23)
# Prova que o site responde com os cabeçalhos de segurança e que a CSP não quebra a página.
# Uso:
#   bash scripts/verificar-cabecalhos.sh --url https://portifolio-react-ashen.vercel.app   (site publicado)
#   bash scripts/verificar-cabecalhos.sh [--local]   (constrói e sobe o preview do Vite com os cabeçalhos do vercel.json)
#
# Confere, em / e numa página 404:
#   1. Content-Security-Policy com default-src 'self', script-src só 'self', frame-ancestors 'none',
#      object-src 'none', base-uri 'self' e o EmailJS em connect-src;
#   2. Strict-Transport-Security (2 anos), X-Content-Type-Options nosniff, Referrer-Policy,
#      Permissions-Policy sem câmera, microfone e localização, X-Frame-Options DENY;
#   3. no navegador (scripts/verificar-cabecalhos.mjs): nenhuma violação da CSP, e o formulário,
#      as fontes e as imagens do site carregam.
set -euo pipefail

raiz="$(git rev-parse --show-toplevel)"
cd "$raiz"

# Sem argumento é --local, para o "tudo de uma vez" do CLAUDE.md rodar todos os verificar-*.sh.
modo="${1:---local}"
url=""
tmp="$(mktemp -d)"
pid_preview=""
limpar() {
  [[ -n "$pid_preview" ]] && kill "$pid_preview" 2>/dev/null || true
  rm -rf "$tmp"
}
trap limpar EXIT

case "$modo" in
  --url)
    url="${2:-}"
    [[ -n "$url" ]] || { echo "uso: bash scripts/verificar-cabecalhos.sh --url <url> | --local" >&2; exit 2; }
    ;;
  --local)
    node_modules/.bin/vite build --outDir "$tmp/dist" --emptyOutDir >"$tmp/build.log" 2>&1 || { cat "$tmp/build.log" >&2; exit 1; }
    porta="$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1])')"
    node_modules/.bin/vite preview --outDir "$tmp/dist" --port "$porta" --strictPort --host 127.0.0.1 >"$tmp/preview.log" 2>&1 &
    pid_preview=$!
    url="http://127.0.0.1:$porta"
    for _ in $(seq 1 60); do curl -s -o /dev/null "$url/" && break; sleep 0.5; done
    ;;
  *)
    echo "uso: bash scripts/verificar-cabecalhos.sh --url <url> | --local" >&2
    exit 2
    ;;
esac
url="${url%/}"

falhas=0
falhar() { echo "FALHA: $*" >&2; falhas=$((falhas + 1)); }

# Valor do cabeçalho (sem diferenciar maiúsculas no nome), ou vazio.
cabecalho() { sed -n "s/^$2: *//Ip" "$1" | tr -d '\r' | tail -1; }

for caminho in / /pagina-que-nao-existe; do
  arquivo="$tmp/cabecalhos$(echo "$caminho" | tr '/' '_')"
  if ! curl -s -o /dev/null -D "$arquivo" --max-time 30 "$url$caminho"; then
    falhar "$url$caminho não respondeu (checagem sem dados não é checagem)"
    continue
  fi
  csp="$(cabecalho "$arquivo" 'Content-Security-Policy')"
  if [[ -z "$csp" ]]; then
    falhar "$caminho: sem Content-Security-Policy"
  else
    diretiva() { tr ';' '\n' <<<"$csp" | sed 's/^ *//' | grep -E "^$1( |$)" || true; }
    [[ "$(diretiva default-src)" == "default-src 'self'" ]] || falhar "$caminho: default-src deve ser só 'self' (veio: $(diretiva default-src))"
    [[ "$(diretiva script-src)" == "script-src 'self'" ]] || falhar "$caminho: script-src deve ser só 'self' (veio: $(diretiva script-src))"
    [[ "$(diretiva frame-ancestors)" == "frame-ancestors 'none'" ]] || falhar "$caminho: falta frame-ancestors 'none'"
    [[ "$(diretiva object-src)" == "object-src 'none'" ]] || falhar "$caminho: falta object-src 'none'"
    [[ "$(diretiva base-uri)" == "base-uri 'self'" ]] || falhar "$caminho: falta base-uri 'self'"
    grep -q 'https://api.emailjs.com' <<<"$(diretiva connect-src)" || falhar "$caminho: connect-src não libera o EmailJS"
    if grep -qE "'unsafe-eval'|(^| )\*( |;|$)" <<<"$csp"; then falhar "$caminho: a CSP tem 'unsafe-eval' ou curinga *"; fi
  fi
  hsts="$(cabecalho "$arquivo" 'Strict-Transport-Security')"
  grep -qE '^max-age=(6307200[0-9]|[7-9][0-9]{7}|[0-9]{9,})' <<<"$hsts" || falhar "$caminho: HSTS ausente ou menor que 2 anos (veio: $hsts)"
  [[ "$(cabecalho "$arquivo" 'X-Content-Type-Options')" == nosniff ]] || falhar "$caminho: falta X-Content-Type-Options: nosniff"
  [[ "$(cabecalho "$arquivo" 'Referrer-Policy')" == strict-origin-when-cross-origin ]] || falhar "$caminho: Referrer-Policy deve ser strict-origin-when-cross-origin"
  [[ "$(cabecalho "$arquivo" 'X-Frame-Options')" == DENY ]] || falhar "$caminho: falta X-Frame-Options: DENY"
  permissoes="$(cabecalho "$arquivo" 'Permissions-Policy')"
  for recurso in camera microphone geolocation; do
    grep -q "$recurso=()" <<<"$permissoes" || falhar "$caminho: Permissions-Policy não bloqueia $recurso"
  done
done

# No navegador: a CSP não pode bloquear nada que o site usa.
if ! node scripts/verificar-cabecalhos.mjs "$url/"; then
  falhar "a checagem no navegador falhou (detalhes acima)"
fi

if ((falhas > 0)); then
  echo "verificar-cabecalhos: $falhas falha(s) em $url." >&2
  exit 1
fi
echo "verificar-cabecalhos: $url responde com os cabeçalhos de segurança, e a CSP não bloqueia nada do site."
