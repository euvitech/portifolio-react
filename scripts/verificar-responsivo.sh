#!/usr/bin/env bash
# verificar-responsivo.sh (BL-15)
# Constrói o site de produção, sobe o preview do Vite e roda scripts/verificar-responsivo.mjs:
# sem rolagem horizontal em 390 px e alvos de toque com pelo menos 44 px, no início e na 404.
set -euo pipefail

raiz="$(git rev-parse --show-toplevel)"
cd "$raiz"

tmp="$(mktemp -d)"
porta="${PORTA_RESPONSIVO:-4179}"
pid=""
limpar() {
  if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; fi
  rm -rf "$tmp"
}
trap limpar EXIT

node_modules/.bin/vite build --outDir "$tmp/dist" --emptyOutDir --logLevel error
# Chama o vite direto (sem npx): assim $! é o próprio servidor e o trap consegue pará-lo.
node_modules/.bin/vite preview --outDir "$tmp/dist" --port "$porta" --strictPort --host 127.0.0.1 >"$tmp/preview.log" 2>&1 &
pid=$!

for _ in $(seq 1 30); do
  if curl -fs -o /dev/null "http://127.0.0.1:$porta/"; then break; fi
  sleep 1
done
if ! curl -fsS -o /dev/null "http://127.0.0.1:$porta/"; then
  cat "$tmp/preview.log" >&2
  echo "FALHA: o preview não respondeu em http://127.0.0.1:$porta/" >&2
  exit 1
fi

node scripts/verificar-responsivo.mjs "http://127.0.0.1:$porta/"
