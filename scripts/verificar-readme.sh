#!/usr/bin/env bash
# verificar-readme.sh (BL-25)
# O README conta o projeto para quem chega: o que é, stack, como rodar o site, como rodar o
# painel no contêiner, como publicar e onde está a documentação. E a decisão sobre quais
# contatos ficam públicos está registrada num ADR.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
python3 - <<'PY'
import re, sys
from pathlib import Path

readme = Path("README.md").read_text(encoding="utf-8")
falhas = []

def secao(titulo):
    m = re.search(rf"^## {re.escape(titulo)}\s*$(.*?)(?=^## |\Z)", readme, flags=re.M | re.S)
    return m.group(1) if m else None

exigido = {
    "O que é": [r"https://portifolio-react-ashen\.vercel\.app", r"painel"],
    "Stack": [r"Vite", r"React", r"TypeScript", r"Tailwind", r"zod", r"Vitest", r"EmailJS", r"Vercel", r"Docker"],
    "Rodar na máquina": [r"npm run dev", r"npm run painel", r"127\.0\.0\.1:5173/admin"],
    "Publicar": [r"git push", r"verificar-site-publicado\.sh", r"\(docs/publicacao\.md\)"],
    "Documentação": [r"\(docs/produto\.md\)", r"\(docs/arquitetura\.md\)", r"\(docs/adr/README\.md\)", r"\(docs/publicacao\.md\)"],
}
for titulo, padroes in exigido.items():
    corpo = secao(titulo)
    if corpo is None:
        falhas.append(f"README sem a seção '## {titulo}'")
        continue
    for padrao in padroes:
        if not re.search(padrao, corpo):
            falhas.append(f"a seção '## {titulo}' do README não cita {padrao.replace(chr(92), '')}")

ordem = [readme.find(f"\n## {t}\n") for t in exigido]
if all(i >= 0 for i in ordem) and ordem != sorted(ordem):
    falhas.append("as seções do README fora da ordem: " + ", ".join(exigido))

adr = Path("docs/adr/007-contatos-publicos.md")
if not adr.exists():
    falhas.append("falta o ADR docs/adr/007-contatos-publicos.md (quais contatos ficam públicos)")
elif "(007-contatos-publicos.md)" not in Path("docs/adr/README.md").read_text(encoding="utf-8"):
    falhas.append("o ADR-007 não está na tabela de docs/adr/README.md")

for f in falhas:
    print(f"FALHA: {f}", file=sys.stderr)
if falhas:
    print(f"verificar-readme: {len(falhas)} falha(s).", file=sys.stderr)
    sys.exit(1)
print("verificar-readme: README conta o projeto e a decisão dos contatos está registrada.")
PY
