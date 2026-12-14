#!/usr/bin/env bash
# Confere o que a BL-06 exige: modelo e índice dos ADRs, as seis decisões no formato
# contexto/decisão/alternativas/consequências e o diagrama de docs/arquitetura.md.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
python3 - <<'PY'
import re, sys
from pathlib import Path

adr = Path("docs/adr")
falhas = []
falha = falhas.append

SECOES = ["## Contexto", "## Decisão", "## Alternativas consideradas", "## Consequências"]

def secao(texto, titulo):
    m = re.search(rf"^{re.escape(titulo)}\s*$(.*?)(?=^## |\Z)", texto, flags=re.M | re.S)
    return m.group(1).strip() if m else None

# Modelo
modelo = adr / "000-modelo.md"
if not modelo.exists():
    falha("falta docs/adr/000-modelo.md")
else:
    t = modelo.read_text(encoding="utf-8")
    for s in SECOES + ["**Status:**", "**Data:**", "**BL:**"]:
        if s not in t:
            falha(f"000-modelo.md sem '{s}'")

# As seis decisões pedidas e o que cada uma precisa citar.
exigidos = {
    "001": ["Vite", "React", "TypeScript", "Tailwind v4", "Vitest"],
    "002": ["src/content/portfolio.json", "zod"],
    "003": ["127.0.0.1", "contêiner", "build"],
    "004": ["git push", "token"],
    "005": ["Vercel"],
    "006": ["EmailJS", "variáveis de ambiente"],
}
arquivos = sorted(p for p in adr.glob("[0-9][0-9][0-9]-*.md") if not p.name.startswith("000-")) if adr.exists() else []
por_numero = {p.name[:3]: p for p in arquivos}
for n, termos in exigidos.items():
    if n not in por_numero:
        falha(f"falta o ADR-{n}")
        continue
    texto = por_numero[n].read_text(encoding="utf-8")
    for termo in termos:
        if termo not in texto:
            falha(f"ADR-{n} não cita '{termo}'")

# Formato de cada ADR.
for p in arquivos:
    t = p.read_text(encoding="utf-8")
    n = p.name[:3]
    if not re.match(rf"# ADR-{n} — \S", t):
        falha(f"{p.name}: o título deve começar com '# ADR-{n} — '")
    status = re.search(r"^\*\*Status:\*\*\s*(.+)$", t, flags=re.M)
    if not status or "|" in status.group(1):
        falha(f"{p.name}: '**Status:**' ausente ou ainda com as opções do modelo")
    if not re.search(r"^\*\*Data:\*\*\s*\d{2}/\d{2}/\d{4}\s*$", t, flags=re.M):
        falha(f"{p.name}: '**Data:**' deve ser DD/MM/AAAA")
    if not re.search(r"^\*\*BL:\*\*\s*BL-\d{2}", t, flags=re.M):
        falha(f"{p.name}: '**BL:**' deve citar a BL")
    for s in SECOES:
        corpo = secao(t, s)
        if not corpo:
            falha(f"{p.name}: seção '{s}' ausente ou vazia")
    alt = secao(t, "## Alternativas consideradas") or ""
    linhas = [l for l in alt.splitlines() if l.startswith("|") and not re.match(r"^\|[\s|:-]+\|$", l)]
    if len(linhas) < 2:  # cabeçalho + pelo menos uma alternativa
        falha(f"{p.name}: a tabela de alternativas precisa de pelo menos uma alternativa")

# Índice: todo ADR listado com status, todo link existente.
indice = adr / "README.md"
if not indice.exists():
    falha("falta docs/adr/README.md")
else:
    t = indice.read_text(encoding="utf-8")
    if "| ADR | Decisão | Status |" not in t:
        falha("docs/adr/README.md sem a tabela '| ADR | Decisão | Status |'")
    for alvo in re.findall(r"\]\(([^)#\s]+)\)", t):
        if not re.match(r"https?:", alvo) and not (adr / alvo).exists():
            falha(f"docs/adr/README.md aponta para '{alvo}', que não existe")
    for p in arquivos:
        linha = re.search(rf"^\| \[{p.name[:3]}\]\({re.escape(p.name)}\) \|[^|]+\|\s*\S[^|]*\|$", t, flags=re.M)
        if not linha:
            falha(f"docs/adr/README.md não lista {p.name} com decisão e status")

# Arquitetura: diagrama do caminho painel → portfolio.json → git push → Vercel → site.
arq = Path("docs/arquitetura.md")
if not arq.exists():
    falha("falta docs/arquitetura.md")
else:
    t = arq.read_text(encoding="utf-8")
    blocos = re.findall(r"```mermaid\n(.*?)```", t, flags=re.S)
    if not blocos:
        falha("docs/arquitetura.md sem diagrama ```mermaid")
    else:
        fluxo = blocos[0]
        posicoes = []
        for termo in ("Painel", "portfolio.json", "git push", "Vercel", "Site"):
            i = fluxo.find(termo)
            if i < 0:
                falha(f"o primeiro diagrama de docs/arquitetura.md não tem '{termo}'")
            posicoes.append(i)
        if all(i >= 0 for i in posicoes) and posicoes != sorted(posicoes):
            falha("o primeiro diagrama deve seguir a ordem Painel → portfolio.json → git push → Vercel → Site")
    for alvo in re.findall(r"\]\(([^)#\s]+)\)", t):
        if not re.match(r"https?:", alvo) and not (arq.parent / alvo).exists():
            falha(f"docs/arquitetura.md aponta para '{alvo}', que não existe")

if falhas:
    print("FALHA: arquitetura e ADRs incompletos:")
    print("\n".join(f"  - {f}" for f in falhas))
    sys.exit(1)
print(f"arquitetura OK ({len(arquivos)} ADRs).")
PY
