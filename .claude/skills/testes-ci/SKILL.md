---
name: testes-ci
description: Use quando o CI do GitHub falhar num PR, antes de abrir um PR para rodar o mesmo que o CI, ou ao mudar o workflow. Explica cada job, como reproduzir localmente e como corrigir sem burlar a verificação.
---

# Testes e CI do portfólio

O workflow `.github/workflows/ci.yml` roda em todo PR e em push na `main`, com três jobs:

| Job | O que roda | Reproduzir local |
|---|---|---|
| Site (lint, tipos, testes, build) | `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test:coverage`, `npm run build` | os mesmos comandos |
| Verificações do repositório | `scripts/verificar-*.sh` | `bash scripts/verificar-<nome>.sh` |
| Exigir teste no PR | `scripts/exigir-testes-no-pr.mjs` com os rótulos do PR | `node scripts/exigir-testes-no-pr.mjs --base origin/main` |

## Quando falhar
1. Leia o passo que falhou e a mensagem inteira; reproduza localmente com o mesmo comando, a partir de `npm ci` (não de um `node_modules` antigo).
2. **Cobertura abaixo do piso:** escreva o teste que falta. O piso em `vite.config.ts` só sobe; nunca baixe para passar.
3. **Exigir teste no PR:** o PR mudou `src/**/*.{ts,tsx}` sem mudar teste. Escreva o teste. Use o rótulo `sem-teste-justificado` só quando não há mudança de comportamento (renomear, mover, comentário), com a justificativa no PR.
4. **Verificação do repositório:** a mensagem diz o que falta; corrija o arquivo, não o script. Se o script estiver errado, mude-o com um caso que prove o erro.
5. **Run "cancelled":** foi substituído por outro mais novo (rótulo novo ou push). Olhe o run mais recente.

## Nunca
- Pular, desligar ou marcar teste como `skip` para ficar verde.
- `--no-verify`, nem commit vazio ou fechar e reabrir o PR para disparar o CI.

## Ao mudar o CI
Todo comando novo do workflow entra na tabela "Comandos (iguais ao CI)" do `CLAUDE.md` e do README; `scripts/verificar-docs.sh` falha se faltar.
