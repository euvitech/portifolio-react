#!/usr/bin/env bash
# verificar-build-vercel.sh (BL-16)
# O painel nunca é publicado (ADR-003): código, textos e API do painel só existem em --mode admin.
# Faz dois builds em pastas temporárias:
#   - admin: as marcas do painel PRECISAM aparecer (senão a busca abaixo não prova nada);
#   - produção (o que a Vercel publica): nenhuma marca do painel pode aparecer.
# Falha também se o build de produção tiver um arquivo com "admin" ou "painel" no nome,
# ou se faltar o 404.html (BL-15).
set -euo pipefail

raiz="$(git rev-parse --show-toplevel)"
cd "$raiz"
falhas=0
falhar() { echo "FALHA: $*" >&2; falhas=$((falhas + 1)); }

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# Textos que só o painel tem. Mudou o texto do painel? Atualize aqui.
marcas=("Painel do portfólio" "/api/admin" "X-Portfolio-Admin")

construir() {
  local modo="$1" saida="$2"
  if ! npx vite build --mode "$modo" --outDir "$saida" --emptyOutDir --logLevel error >"$tmp/build-$modo.log" 2>&1; then
    cat "$tmp/build-$modo.log" >&2
    falhar "o build --mode $modo falhou"
    return 1
  fi
}

# 1. Build admin: as marcas têm de estar lá. Sem isso, a checagem da produção ficaria vazia.
if construir admin "$tmp/admin"; then
  for marca in "${marcas[@]}"; do
    if ! grep -rqF -- "$marca" "$tmp/admin"; then
      falhar "o build admin não contém \"$marca\": o painel não está sendo construído ou a marca mudou"
    fi
  done
fi

# 2. Build de produção: nada do painel.
if construir production "$tmp/producao"; then
  for marca in "${marcas[@]}"; do
    if achados="$(grep -rlF -- "$marca" "$tmp/producao")"; then
      falhar "o build de produção contém \"$marca\" em: ${achados//$tmp\/producao\//}"
    fi
  done
  if nomes="$(find "$tmp/producao" -iname '*admin*' -o -iname '*painel*' | sed "s|$tmp/producao/||")" && [[ -n "$nomes" ]]; then
    falhar "o build de produção tem arquivo do painel: $nomes"
  fi
  if [[ ! -f "$tmp/producao/index.html" ]]; then
    falhar "o build de produção não gerou index.html"
  fi
  # BL-15: a Vercel responde 404 com dist/404.html para endereço que não existe (inclusive /admin).
  # É o mesmo app: ele vê que o caminho não é o início e mostra a página "não encontrada".
  if [[ ! -f "$tmp/producao/404.html" ]]; then
    falhar "o build de produção não gerou 404.html (a Vercel mostraria a 404 genérica dela)"
  elif ! cmp -s "$tmp/producao/index.html" "$tmp/producao/404.html"; then
    falhar "404.html não é igual ao index.html: a página de erro não seria o site"
  fi
fi

if ((falhas > 0)); then
  echo "verificar-build-vercel: $falhas falha(s)." >&2
  exit 1
fi
echo "verificar-build-vercel: o painel está no build admin e fora do build de produção."
