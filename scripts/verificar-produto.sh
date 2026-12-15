#!/usr/bin/env bash
# Confere se docs/produto.md tem o que a BL-05 exige: problema, personas, tarefas,
# histórias ligadas a BLs, glossário e restrições. Falha se faltar qualquer parte.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
python3 - <<'PY'
import re, sys
from pathlib import Path

arquivo = Path("docs/produto.md")
falhas = []

def falha(msg):
    falhas.append(msg)

if not arquivo.exists():
    print("FALHA: docs/produto.md não existe.")
    sys.exit(1)

texto = arquivo.read_text(encoding="utf-8")

def secao(titulo):
    """Texto entre '## titulo' e o próximo '## ' (ou o fim)."""
    m = re.search(rf"^## {re.escape(titulo)}\s*$(.*?)(?=^## |\Z)", texto, flags=re.M | re.S)
    return m.group(1).strip() if m else None

def subsecoes(corpo):
    """Lista de (título, corpo) de cada '### ' dentro de uma seção."""
    partes = re.split(r"^### (.+)$", corpo, flags=re.M)
    return [(partes[i].strip(), partes[i + 1]) for i in range(1, len(partes), 2)]

obrigatorias = ["Problema", "Personas", "Tarefas principais", "Histórias de usuário", "Glossário", "Restrições"]
corpos = {}
for titulo in obrigatorias:
    corpo = secao(titulo)
    if corpo is None:
        falha(f"falta a seção '## {titulo}'")
    elif not corpo:
        falha(f"a seção '## {titulo}' está vazia")
    else:
        corpos[titulo] = corpo

# Problema: uma frase só (um ponto final), sem lista.
if "Problema" in corpos:
    frases = [f for f in re.split(r"(?<=[.!?])\s+", corpos["Problema"].strip()) if f]
    if len(frases) != 1:
        falha(f"o problema deve ser uma frase só (achei {len(frases)})")

# Personas: quem avalia e o dono, cada uma com objetivo, contexto e frustração.
if "Personas" in corpos:
    personas = subsecoes(corpos["Personas"])
    if len(personas) < 2:
        falha("precisa de pelo menos 2 personas ('### ...' dentro de Personas)")
    nomes = " ".join(t.lower() for t, _ in personas)
    if not re.search(r"avalia|rh|recrutador|entrevistador", nomes):
        falha("falta a persona de quem avalia (RH/entrevistador)")
    if "dono" not in nomes:
        falha("falta a persona do dono do portfólio")
    for titulo, corpo in personas:
        for campo in ("Objetivo:", "Contexto:", "Frustração:"):
            if campo not in corpo.replace("**", ""):
                falha(f"persona '{titulo}' sem '{campo}'")

# Tarefas principais: as cinco que o produto precisa atender.
if "Tarefas principais" in corpos:
    t = corpos["Tarefas principais"].lower()
    for termo in ("projetos", "experiência", "cv", "contato", "painel"):
        if termo not in t:
            falha(f"tarefas principais não citam '{termo}'")

# Histórias: formato "Como…, quero…, para…", critério de aceite e BL existente.
historias_ligadas = set()
# As BLs que existem são as listadas no backlog (01–25, 54–58 na fase 5 e 65–69 na fase 6).
caminho_backlog = Path("docs/backlog.md")
bls_do_backlog = (
    {int(n) for n in re.findall(r"^\| \[BL-(\d+)\]", caminho_backlog.read_text(encoding="utf-8"), flags=re.M)}
    if caminho_backlog.exists()
    else set()
)
if "Histórias de usuário" in corpos:
    historias = [(t, c) for t, c in subsecoes(corpos["Histórias de usuário"]) if re.match(r"H\d+\b", t)]
    if len(historias) < 8:
        falha(f"esperava pelo menos 8 histórias '### H<n>. ...' (achei {len(historias)})")
    for titulo, corpo in historias:
        bloco = (titulo + "\n" + corpo).replace("**", "")
        if not re.search(r"\bComo [^,\n]+, quero [^\n]+, para [^\n]+", bloco):
            falha(f"história '{titulo}' fora do formato 'Como…, quero…, para…'")
        if "Aceite:" not in bloco:
            falha(f"história '{titulo}' sem 'Aceite:'")
        bls = re.findall(r"\bBL-(\d{2})\b", bloco)
        if not bls:
            falha(f"história '{titulo}' não cita a BL que a entrega")
        for n in bls:
            if int(n) not in bls_do_backlog:
                falha(f"história '{titulo}' cita BL-{n}, que não está em docs/backlog.md")
            historias_ligadas.add(int(n))

# Glossário: os termos que confundem.
if "Glossário" in corpos:
    g = corpos["Glossário"].lower()
    for termo in ("painel", "conteúdo", "tema", "publicação"):
        if not re.search(rf"^\|\s*{termo}\b|^- {termo}\b|^\*\*{termo}", g, flags=re.M):
            falha(f"glossário não define '{termo}'")

# Restrições: público na Vercel, painel nunca publicado, WCAG 2.2 AA.
if "Restrições" in corpos:
    r = corpos["Restrições"]
    if "Vercel" not in r:
        falha("restrições não citam a Vercel")
    if not re.search(r"painel[^\n]*nunca[^\n]*publicad", r, flags=re.I):
        falha("restrições não dizem que o painel nunca é publicado")
    if "WCAG 2.2 AA" not in r:
        falha("restrições não citam WCAG 2.2 AA")

if falhas:
    print("FALHA: docs/produto.md incompleto:")
    print("\n".join(f"  - {f}" for f in falhas))
    sys.exit(1)
print(f"produto OK ({len(historias_ligadas)} BLs ligadas a histórias).")
PY
