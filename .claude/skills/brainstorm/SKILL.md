---
name: brainstorm
description: Use antes de criar uma BL nova, uma seção nova do site ou uma mudança de design, quando a ideia ainda não está clara. Conduz perguntas, opções e a escolha, e termina numa issue BL pronta ou num ADR.
---

# Brainstorm no portfólio

O objetivo é sair com **uma** decisão registrada, não com uma lista de ideias.

1. **Para quem:** qual persona de [`docs/produto.md`](../../../docs/produto.md) ganha com isso (quem avalia ou o dono)? Qual tarefa principal fica mais fácil? Se nenhuma, pare aqui.
2. **Uma pergunta por vez** até entender o que se quer: o problema, o que já existe, o que não pode mudar (repositório público, painel fora do build, WCAG 2.2 AA, custo zero, marca).
3. **Duas ou três opções**, cada uma com o que custa e o que arrisca. Recomende uma e diga por quê.
4. **Registre:**
   - mudança pequena → issue `BL-NN Título` no modelo `.github/ISSUE_TEMPLATE/backlog.md` (camada, dia, depende de, objetivo, critérios testáveis, fluxo TDD) e uma linha em `docs/backlog.md`;
   - decisão de arquitetura → ADR novo a partir de `docs/adr/000-modelo.md` e linha em `docs/adr/README.md`;
   - história nova → `docs/produto.md`, no formato "Como…, quero…, para…" com aceite e BL.
5. Os critérios de aceite precisam virar teste: se não dá para testar, reescreva.
