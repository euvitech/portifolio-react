#!/usr/bin/env bash
# verificar-acessibilidade.sh (BL-24)
# Constrói o site, sobe o preview e roda scripts/verificar-acessibilidade.mjs no Chromium:
#   1. axe (WCAG 2.0, 2.1 e 2.2 A e AA) no início e na 404, nos temas claro e escuro: nenhuma violação séria ou crítica;
#   2. teclado: o primeiro Tab é o "Pular para o conteúdo"; só com Tab se chega do início ao fim do formulário de
#      contato (o botão de enviar, ou o último campo se o envio estiver desligado), e todo elemento focado aparece
#      na tela com indicador de foco visível;
#   3. o diálogo dos serviços abre com Enter, prende o foco, fecha com Esc e devolve o foco; as abas da
#      trajetória trocam com Espaço.
# Uso: bash scripts/verificar-acessibilidade.sh [--url <url>]   (sem --url, usa o preview local)
set -euo pipefail

raiz="$(git rev-parse --show-toplevel)"
cd "$raiz"
# shellcheck source=scripts/subir-preview.sh
source scripts/subir-preview.sh
trap parar_preview EXIT

if [[ "${1:-}" == --url ]]; then
  url="${2:?uso: bash scripts/verificar-acessibilidade.sh [--url <url>]}"
else
  subir_preview
  url="$url_preview"
fi
node scripts/verificar-acessibilidade.mjs "${url%/}/"
