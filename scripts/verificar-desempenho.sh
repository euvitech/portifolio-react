#!/usr/bin/env bash
# verificar-desempenho.sh (BL-24)
# Constrói o site, sobe o preview e confere:
#   1. o index.html construído pré-carrega as fontes do início (rel="preload" as="font", do próprio site);
#   2. Lighthouse no celular (scripts/verificar-desempenho.mjs): mediana de 3 rodadas com pelo menos 90 em
#      desempenho, acessibilidade, boas práticas e SEO.
# Uso: bash scripts/verificar-desempenho.sh [--url <url>]   (sem --url, usa o preview local)
# O preview local não comprime os arquivos como a Vercel; se passa aqui, passa lá.
set -euo pipefail

raiz="$(git rev-parse --show-toplevel)"
cd "$raiz"
# shellcheck source=scripts/subir-preview.sh
source scripts/subir-preview.sh
trap parar_preview EXIT

if [[ "${1:-}" == --url ]]; then
  url="${2:?uso: bash scripts/verificar-desempenho.sh [--url <url>]}"
  html="$(curl -fsS --max-time 30 "${url%/}/")"
else
  subir_preview
  url="$url_preview"
  html="$(cat "$pasta_preview/dist/index.html")"
fi

falhas=0
precargas="$(grep -oE '<link rel="preload"[^>]*as="font"[^>]*>' <<<"$html" || true)"
if [[ -z "$precargas" ]]; then
  echo "FALHA: o index.html não pré-carrega nenhuma fonte (rel=\"preload\" as=\"font\")" >&2
  falhas=$((falhas + 1))
elif grep -q 'href="http' <<<"$precargas"; then
  echo "FALHA: fonte pré-carregada de outro domínio: $precargas" >&2
  falhas=$((falhas + 1))
fi

node scripts/verificar-desempenho.mjs "${url%/}/" || falhas=$((falhas + 1))

if ((falhas > 0)); then
  echo "verificar-desempenho: $falhas falha(s) em $url." >&2
  exit 1
fi
echo "verificar-desempenho: fontes pré-carregadas e Lighthouse com pelo menos 90 nas 4 categorias."
