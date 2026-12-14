#!/usr/bin/env bash
# verificar-gitignore.sh (BL-02)
# O repositório é público: segredo (.env, chave, token) e saída de build nunca entram no Git.
# Cria arquivos falsos num diretório temporário dentro do repositório, exige que o Git
# ignore todos, exige que .env.example seja versionável e sem valores, e falha se algum
# arquivo sensível já estiver versionado. Os arquivos falsos são gerados aqui, nunca commitados.
set -euo pipefail

raiz="$(git rev-parse --show-toplevel)"
cd "$raiz"
falhas=0
falhar() { echo "FALHA: $*" >&2; falhas=$((falhas + 1)); }

tmp="$(mktemp -d "$raiz/.verificar-gitignore.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT
rel="${tmp#"$raiz"/}"

# 1. Arquivos que precisam ser ignorados (na raiz e em subpastas).
deve_ignorar=(
  ".env" ".env.local" ".env.production" ".env.development.local"
  "chave.pem" "servidor.key" "id_rsa" "id_ed25519"
  "dist/index.js" "coverage/index.html" ".vercel/project.json"
  "node_modules/pacote/index.js" "npm-debug.log"
)
for caminho in "${deve_ignorar[@]}"; do
  for base in "$rel" "$rel/sub"; do
    alvo="$base/$caminho"
    mkdir -p "$(dirname "$alvo")"
    printf 'x\n' > "$alvo"
    if ! git check-ignore -q --no-index "$alvo"; then
      falhar "o Git não ignora $caminho (testado em $alvo)"
    fi
  done
done

# 2. .env.example: versionável e só com nomes (NOME=), sem valores.
if [[ ! -f .env.example ]]; then
  falhar ".env.example não existe"
else
  if git check-ignore -q --no-index .env.example; then
    falhar ".env.example está sendo ignorado (precisa ser versionado)"
  fi
  if grep -vE '^\s*(#.*)?$' .env.example | grep -vqE '^[A-Z][A-Z0-9_]*=$'; then
    falhar ".env.example tem valor preenchido; deixe só NOME="
  fi
fi

# 3. Nada sensível já versionado.
versionados="$(git ls-files | grep -E '(^|/)(\.env(\..+)?|id_rsa[^/]*|id_ed25519[^/]*|[^/]+\.(pem|key|p12|pfx))$' | grep -vE '(^|/)\.env\.example$' || true)"
if [[ -n "$versionados" ]]; then
  falhar "arquivo sensível versionado:"$'\n'"$versionados"
fi

if (( falhas > 0 )); then
  echo "verificar-gitignore: $falhas falha(s)." >&2
  exit 1
fi
echo "verificar-gitignore: ok (segredos e build fora do Git; .env.example sem valores)."
