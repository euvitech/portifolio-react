# ADR-004 — Publicação por `git push` manual

**Status:** Aceita
**Data:** 14/12/2026
**BL:** BL-02, BL-22

## Contexto
O painel (ADR-003) grava o `portfolio.json` na cópia local do repositório. Para o site mudar, esse arquivo precisa chegar à `main`, que é protegida e só muda por PR (BL-02). Automatizar o commit e o push de dentro do contêiner exigiria guardar nele um token do GitHub com permissão de escrita.

## Decisão
O painel só salva o arquivo. Quem publica é o dono, da própria máquina e com as credenciais que já usa: revisa o `git diff`, faz o commit numa branch, dá `git push` e abre o PR. O CI valida o conteúdo, a Vercel gera o preview, e o merge na `main` publica. Nenhum token fica no contêiner nem no repositório.

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| Painel faz commit e push sozinho | Exige um token do GitHub dentro do contêiner; se vazar, dá escrita no repositório. |
| Botão que dispara um GitHub Action | Precisa de credencial no painel e não evita a revisão do diff. |
| Publicar direto pela CLI da Vercel | O site no ar deixaria de ser o que está no Git, e o CI não rodaria. |
| Push direto na `main` | A `main` é protegida; o PR é o que garante CI e preview antes de publicar. |

## Consequências
- Todo conteúdo publicado tem commit, PR e CI verde; voltar atrás é reverter um commit.
- O preview da Vercel mostra o resultado antes do merge.
- Publicar custa alguns comandos a mais; o painel mostra o lembrete depois de salvar (BL-20).
