# ADR-001 — Vite + React + TypeScript + Tailwind v4 + Vitest

**Status:** Aceita (Vite, React, TypeScript e Vitest desde a BL-01; Tailwind v4 entra na BL-08)
**Data:** 14/12/2026
**BL:** BL-01, BL-08

## Contexto
O site nasceu no Create React App, com `react-scripts` 2: sem manutenção, com dependências vulneráveis e sem testes. O código era JavaScript sem tipos, o conteúdo ficava dentro dos componentes e o estilo vinha de um CSS por componente, com cores e tamanhos repetidos. O redesenho pede dois temas, tokens da marca num lugar só, um painel de edição e testes desde o primeiro PR.

## Decisão
O site é uma SPA estática em **Vite** com **React** 18 e **TypeScript** em modo estrito, testada com **Vitest** e Testing Library em jsdom. O estilo passa para **Tailwind v4**, com os tokens dos dois temas em variáveis CSS (`@theme`).

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| Manter o CRA | Descontinuado pelo time do React, com vulnerabilidades nas dependências e build lento. |
| Next.js | Renderização no servidor e rotas de API não são necessárias para um site estático; o painel ficaria no mesmo app publicado, o que contraria o ADR-003. |
| Astro | Ótimo para páginas estáticas, mas o painel é uma aplicação React interativa e todos os componentes teriam de ser reescritos. |
| React 19 | Migração maior somada à troca de ferramenta; a subida fica para uma BL própria, sem pressa. |
| Jest | Precisaria de outra configuração de transformação; o Vitest reaproveita o `vite.config.ts`. |
| Manter CSS por componente | Cada tela fixaria cor e tamanho por conta própria, e os dois temas ficariam espalhados. |

## Consequências
- Build e servidor de desenvolvimento rápidos; a saída em `dist/` é estática e funciona em qualquer hospedagem.
- Tipos estritos pegam erros de conteúdo e de props antes do teste.
- O TypeScript fica em 6.0 porque o `typescript-eslint` ainda não aceita versões mais novas; subir junto quando ele acompanhar.
- As variáveis `REACT_APP_*` do EmailJS continuam lidas (`envPrefix` no `vite.config.ts`), para não mexer na Vercel durante a migração.
