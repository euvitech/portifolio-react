# ADR-008 — Seções e menu seguem o design "Marca pessoal Euvitech"

**Status:** Aceita
**Data:** 15/12/2026
**BL:** BL-54

## Contexto
O design aprovado tem quatro itens no menu (Projetos, Sobre, Experiência, Contato) e as seções nessa ordem, cada uma com um cabeçalho numerado (`01 — PROJETOS`). O site herdou do modelo antigo seis itens, com Habilidades e Serviços como seções próprias. Assim, o menu quebrava em duas linhas no celular e a ordem não batia com o design. Os serviços (três cartões com diálogo) não aparecem no design e não eram editáveis no painel: só direto no `portfolio.json`.

## Decisão
O menu e a página seguem o design: Início → 01 Projetos → 02 Sobre → 03 Experiência → 04 Contato, com as âncoras `#projetos`, `#sobre`, `#experiencia` e `#contato`. Um componente comum (`src/components/layout/Secao.tsx`) desenha o cabeçalho de toda seção. O número segue as seções ligadas na Aparência: se Projetos estiver desligada, Sobre vira 01.

**Serviços sai do site, do schema e do `portfolio.json`.** O texto continua no histórico do Git. Um `portfolio.json` antigo com `servicos` ainda valida, e o campo é descartado ao salvar.

**Habilidades deixa de ser item do menu.** Continua como chave na Aparência e, até a BL-56, como bloco depois do Sobre; na BL-56, entra no Sobre, agrupada por área.

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| Manter Serviços como quinta seção, fora do menu | Não está no design, alonga a página e seguiria sem edição no painel. |
| Levar os serviços para o Sobre | O Sobre do design já tem texto, números e habilidades; os cartões disputariam espaço com eles. |
| Numeração fixa (Sobre sempre 02) | Com uma seção desligada, a página pularia de 01 para 03. |

## Consequências
- O menu cabe numa linha no celular (390 px), e `scripts/verificar-responsivo.sh` confere isso.
- As âncoras antigas (`#portfolio`, `#about`, `#contact`, `#services`) deixam de existir. Links externos para elas caem no topo da página.
- Para voltar com os serviços, é preciso um novo ADR, o schema e uma aba no painel.
