#!/usr/bin/env bash
# verificar-pre-commit.sh (BL-03)
# Prova que o pre-commit bloqueia, ANTES do commit, o que não pode entrar no Git.
# Faz um clone temporário, instala os hooks e tenta commitar cada caso.
# Os "segredos" são gerados na hora e aleatórios: o gitleaks ignora valores de baixa entropia,
# e nenhum segredo literal fica gravado neste arquivo.
set -euo pipefail
raiz="$(git rev-parse --show-toplevel)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

if [[ ! -f "$raiz/.pre-commit-config.yaml" ]]; then
  echo "FALHA: .pre-commit-config.yaml não existe"
  exit 1
fi
command -v pre-commit >/dev/null || { echo "FALHA: instale o pre-commit (pip install pre-commit)"; exit 1; }

git clone -q "$raiz" "$tmp/repo"
cd "$tmp/repo"
git checkout -q -b verificacao-pre-commit
# A configuração do diretório de trabalho pode ainda não estar commitada.
cp "$raiz/.pre-commit-config.yaml" "$raiz/.prettierrc.json" "$raiz/.prettierignore" . 2>/dev/null || true
cp -r "$raiz/scripts/." scripts/
git add -A
git -c user.name=t -c user.email=t@t commit -q --no-verify -m "config" || true
pre-commit install >/dev/null
# O hook do site precisa das dependências: reaproveita as do repositório original.
[[ -d "$raiz/node_modules" ]] && ln -s "$raiz/node_modules" node_modules

aleatorio() { python3 -c 'import random,sys; a=sys.argv[1]; print("".join(random.SystemRandom().choice(a) for _ in range(int(sys.argv[2]))), end="")' "$1" "$2"; }
ALNUM=ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789
# Chave AWS de verdade usa base32 (A–Z, 2–7): com 0, 1, 8 ou 9 o gitleaks não a reconhece.
BASE32=ABCDEFGHIJKLMNOPQRSTUVWXYZ234567
falhou=0
commitar() { git -c user.name=t -c user.email=t@t commit -q -m "$1" >"$tmp/saida.log" 2>&1; }

deve_bloquear() { # nome arquivo
  git add -f "$2"
  if commitar "teste $1"; then
    echo "FALHA: '$1' foi commitado"; falhou=1; git reset -q --hard HEAD~1
  else
    echo "ok: '$1' bloqueado"; git reset -q --hard HEAD; git clean -qfdx -e node_modules
  fi
}

deve_passar() { # nome arquivo
  git add -f "$2"
  if commitar "teste $1"; then
    echo "ok: '$1' passou"
  else
    echo "FALHA: '$1' foi bloqueado:"; sed 's/^/    /' "$tmp/saida.log"; falhou=1; git reset -q --hard HEAD; git clean -qfdx -e node_modules
  fi
}

printf 'export const token = "%s%s";\n' "ghp_" "$(aleatorio "$ALNUM" 36)" > src/token.ts
deve_bloquear "token do GitHub" src/token.ts

printf 'AWS_ACCESS_KEY_ID=%s%s\nAWS_SECRET_ACCESS_KEY=%s\n' "AKIA" "$(aleatorio "$BASE32" 16)" "$(aleatorio "$ALNUM/+" 40)" > aws.txt
deve_bloquear "chave AWS" aws.txt

{ printf -- '-----BEGIN %s PRIVATE KEY-----\n' "RSA"; aleatorio "$ALNUM+/" 64; printf '\n-----END %s PRIVATE KEY-----\n' "RSA"; } > chave.txt
deve_bloquear "chave privada" chave.txt

printf 'export const x  =  1\n' > src/sujo.ts
deve_bloquear "TypeScript fora do Prettier" src/sujo.ts

printf 'export function f() {\n  const naoUsado = 1;\n  return 2;\n}\n' > src/lint.ts
deve_bloquear "TypeScript com erro do ESLint" src/lint.ts

printf '.a{color:red}\n' > src/sujo.css
deve_bloquear "CSS fora do Prettier" src/sujo.css

printf 'export const soma = (a: number, b: number) => a + b;\n' > src/limpo.ts
deve_passar "TypeScript limpo" src/limpo.ts

git checkout -q -B main
printf '# x\n' > NOVO.md
git add NOVO.md
if commitar "direto na main"; then
  echo "FALHA: commit direto na main passou"; falhou=1
else
  echo "ok: commit direto na main bloqueado"
fi

if [[ "$falhou" -ne 0 ]]; then
  echo "verificar-pre-commit: há casos que os hooks não bloqueiam." >&2
  exit 1
fi
echo "verificar-pre-commit: OK."
