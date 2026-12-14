# ADR-003 — Painel privado só local, em contêiner ligado a 127.0.0.1

**Status:** Aceita (implementação nas BLs 16 e 21)
**Data:** 14/12/2026
**BL:** BL-16, BL-21

## Contexto
O dono quer atualizar o site sem mexer em código, mas o site publicado é estático e público. Um painel na internet precisaria de login, servidor, banco de sessões e proteção contra ataque, tudo para uma pessoa que edita poucas vezes por mês. O conteúdo já mora no Git (ADR-002), então editar na própria máquina basta.

## Decisão
O painel só existe no modo admin do Vite (`vite --mode admin`), com um plugin que expõe uma API local de leitura e gravação do conteúdo. Ele roda num **contêiner** com a porta publicada só em **127.0.0.1**. O **build** público nunca contém o painel: o código dele só é carregado quando `import.meta.env.MODE === 'admin'`, e `scripts/verificar-build-vercel.sh` falha se algo do painel aparecer em `dist/`.

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| Painel online com login | Superfície de ataque permanente, servidor e custo para um único usuário. |
| Decap CMS ou similar | Precisa de login pelo GitHub e de um token com escrita no repositório. |
| Editar o JSON à mão | É o que se quer evitar; erros só aparecem no CI. |
| Aplicativo de desktop (Electron) | Pesado e com empacotamento próprio, sem ganho sobre o navegador. |
| Rodar o painel direto com `npm run dev -- --mode admin` | Funciona, mas o contêiner fixa a versão do Node, isola dependências e garante a porta só em 127.0.0.1. |

## Consequências
- Ninguém na internet consegue alterar o site: o painel não existe fora da máquina do dono.
- Uma página aberta no navegador pode tentar chamar `localhost`; a API exige um cabeçalho próprio e `Origin` local e grava só em `src/content/` e `public/uploads/` (BL-16).
- O dono precisa de Docker para o caminho recomendado; o README explica os dois jeitos de subir.
