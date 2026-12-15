#!/usr/bin/env bash
# Prettier e ESLint só nos arquivos do commit (chamado pelo pre-commit, BL-03).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if [[ ! -x node_modules/.bin/prettier || ! -x node_modules/.bin/eslint ]]; then
  echo "Dependências ausentes: rode 'npm ci' antes de commitar."
  exit 1
fi
node_modules/.bin/prettier --check "$@"
lint=()
for f in "$@"; do case "$f" in *.ts | *.tsx) lint+=("$f") ;; esac; done
if ((${#lint[@]} > 0)); then node_modules/.bin/eslint --no-warn-ignored --max-warnings 0 "${lint[@]}"; fi
