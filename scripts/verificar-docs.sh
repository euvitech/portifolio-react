#!/usr/bin/env bash
# Documentação do processo (BL-07): links internos dos .md versionados, CLAUDE.md com as
# seções combinadas, as cinco skills do projeto, o backlog completo e o uso de IA.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
python3 - <<'PY'
import re, subprocess, sys
from pathlib import Path

falhas = []
falha = falhas.append

# 1. Links internos de todo .md versionado (ou já adicionado ao índice).
arquivos = subprocess.run(["git", "ls-files", "--cached", "--others", "--exclude-standard", "*.md"],
                          capture_output=True, text=True, check=True).stdout.split()
link = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
for md in arquivos:
    if not Path(md).exists():
        continue
    texto = re.sub(r"```.*?```", "", Path(md).read_text(encoding="utf-8"), flags=re.S)
    for alvo in link.findall(texto):
        if re.match(r"^(https?:|mailto:|tel:|#)", alvo):
            continue
        caminho = alvo.split("#", 1)[0]
        if caminho and not (Path(md).parent / caminho).exists():
            falha(f"link quebrado em {md}: {alvo}")

# 2. CLAUDE.md curto, com as seções que todo agente lê antes de mexer.
claude = Path("CLAUDE.md")
if not claude.exists():
    falha("falta CLAUDE.md")
else:
    t = claude.read_text(encoding="utf-8")
    for s in ["## O que é", "## Regras que não se quebram", "## Como trabalhar numa BL",
              "## Comandos (iguais ao CI)", "## Armadilhas conhecidas", "## Onde está cada coisa"]:
        if not re.search(rf"^{re.escape(s)}\s*$", t, flags=re.M):
            falha(f"CLAUDE.md sem a seção '{s}'")
    if len(t.splitlines()) > 120:
        falha(f"CLAUDE.md passou de 120 linhas ({len(t.splitlines())}); detalhe vai para docs/")
    # Todo comando do CI precisa estar na tabela de comandos.
    ci = Path(".github/workflows/ci.yml").read_text(encoding="utf-8")
    for cmd in re.findall(r"run: (bash scripts/\S+|npm run \S+)", ci):
        if cmd not in t:
            falha(f"CLAUDE.md não lista o comando do CI '{cmd}'")

# 3. Skills do projeto.
for nome in ["revisar-codigo", "criar-codigo", "brainstorm", "testes-ci", "tdd"]:
    p = Path(f".claude/skills/{nome}/SKILL.md")
    if not p.exists():
        falha(f"falta {p}")
        continue
    t = p.read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n(.+)", t, flags=re.S)
    if not m:
        falha(f"{p} sem cabeçalho YAML (--- name/description ---) e corpo")
        continue
    cab = m.group(1)
    if not re.search(rf"^name: {re.escape(nome)}$", cab, flags=re.M):
        falha(f"{p}: 'name' deve ser '{nome}'")
    d = re.search(r"^description: (.+)$", cab, flags=re.M)
    if not d or not re.search(r"\b(Use|Usar) (ao|quando|para|antes)\b", d.group(1)):
        falha(f"{p}: 'description' deve dizer quando usar ('Use ao/quando/para/antes ...')")

# 4. Backlog com BL-01…BL-25, BL-54…BL-58 (fase 5, fiel ao design), BL-65…BL-69 (fase 6) e caminho crítico.
backlog = Path("docs/backlog.md")
if not backlog.exists():
    falha("falta docs/backlog.md")
else:
    t = backlog.read_text(encoding="utf-8")
    for n in [*range(1, 26), *range(54, 59), *range(65, 70)]:
        if not re.search(rf"^\| \[BL-{n:02d}\]\(https://github\.com/euvitech/portifolio-react/issues/{n}\) \|", t, flags=re.M):
            falha(f"docs/backlog.md não lista BL-{n:02d} com link para a issue #{n}")
    if not re.search(r"^## Caminho crítico\s*$", t, flags=re.M):
        falha("docs/backlog.md sem '## Caminho crítico'")

# 5. Transparência sobre IA.
ia = Path("docs/uso-de-ia.md")
if not ia.exists():
    falha("falta docs/uso-de-ia.md")
else:
    t = ia.read_text(encoding="utf-8")
    for termo in ["Claude Code", "revis"]:
        if termo not in t:
            falha(f"docs/uso-de-ia.md não cita '{termo}'")

if falhas:
    print("FALHA: documentação incompleta:")
    print("\n".join(f"  - {f}" for f in falhas))
    sys.exit(1)
print(f"docs OK ({len(arquivos)} arquivos .md, links internos válidos).")
PY
