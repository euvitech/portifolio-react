# ADR-002 — Conteúdo em `portfolio.json` validado por zod

**Status:** Aceita (implementada na BL-09)
**Data:** 14/12/2026
**BL:** BL-09

## Contexto
Hoje o texto do site está espalhado em vários componentes (`Data.tsx`, `About.tsx`, `Qualification.tsx` e outros). Para trocar um projeto é preciso achar o arquivo certo e editar JSX. O painel (ADR-003) precisa ler e gravar o conteúdo num formato que não seja código, e o site precisa recusar conteúdo quebrado antes de ir ao ar.

## Decisão
Todo o conteúdo editável fica num arquivo só, `src/content/portfolio.json`, descrito por um schema **zod** em `src/content/schema.ts`. O site lê o conteúdo por um único hook (`useConteudo()`); o painel grava o mesmo arquivo e valida com o mesmo schema antes de salvar. Desde a BL-24, o site não roda o zod no navegador: o build falha se o arquivo for inválido, e o bundle público leva só o tipo.

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| CMS headless (Contentful, Sanity) | Conta e serviço de terceiros, dependência de rede no build e conteúdo fora do Git. |
| Banco de dados (Supabase, Firebase) | Exige servidor ou credenciais para um conteúdo que muda poucas vezes por mês. |
| Um Markdown ou MDX por seção | Fácil de escrever à mão, difícil de editar por formulário e de validar campo a campo. |
| Arquivo `.ts` com os dados | O painel teria de gerar código, e um erro de sintaxe quebraria o build. |

## Consequências
- Uma fonte de verdade: o site, o painel e os testes usam o mesmo schema.
- O conteúdo tem histórico e revisão pelo Git, e o CI valida o JSON em todo PR.
- Mensagem clara quando algo está errado (nome vazio, link sem `https://`).
- O arquivo é público como o resto do repositório: só entra nele o que o dono quer mostrar.
