# CLAUDE.md — Portfólio @euvitech

> Leia antes de qualquer tarefa. Este arquivo resume o processo; os detalhes estão nos links de "Onde está cada coisa".

## O que é
Site pessoal de portfólio do Vinicius P. (@euvitech), com dois temas (claro para RH e entrevistadores, escuro como padrão da marca) e, a partir da BL-16, um painel que roda só na máquina do dono para editar o conteúdo sem mexer em código. Ver [`docs/produto.md`](docs/produto.md).

Stack: Vite · React 18 · TypeScript estrito · Tailwind v4 · zod · Vitest + Testing Library · ESLint · Vercel. Decisões: [`docs/adr/`](docs/adr/README.md).

## Regras que não se quebram
1. **O repositório é público.** Nada de `.env`, chave, token, senha ou dado de terceiros no Git. Valores ficam em `.env.local` e nas variáveis da Vercel; o `.env.example` só tem nomes. Os contatos mostrados no site são públicos por escolha do dono. Nada de outros repositórios privados entra aqui.
2. **O painel nunca é publicado** (ADR-003): código, rota e API do painel só existem em `--mode admin` e não podem aparecer em `dist/`.
3. **Uma fonte de verdade para o conteúdo** (ADR-002): o que o site mostra vem de `src/content/portfolio.json` pelo hook `useConteudo()`. Componente não fixa texto de conteúdo nem importa o JSON direto.
4. **Uma fonte de verdade para o visual:** cores, fontes, escala e espaçamento só nos tokens (BL-08). Nenhuma cor hexadecimal fora do arquivo de tokens.
5. **Acessibilidade WCAG 2.2 AA:** contraste de 4,5:1 no texto e 3:1 em bordas de campo nos dois temas, foco visível, rótulo visível em todo campo, nada que dependa só de cor, respeito a `prefers-reduced-motion`.
6. **Publicar é `git push` + PR** (ADR-004): nenhum token do GitHub no contêiner, no painel ou no repositório.
7. **Nunca use `--no-verify`.** Se um hook ou o CI bloquear, corrija a causa.

## Como trabalhar numa BL
1. Leia a issue `BL-XX` inteira (objetivo, critérios, dependências). Se depende de BL aberta, avise e empilhe a branch sobre a dela.
2. `git checkout main && git pull && git checkout -b bl-XX-descricao-curta`.
3. Código: escreva o **teste primeiro**, veja falhar pelo motivo certo, implemente o mínimo, suíte verde. O CI recusa PR que muda `src/**/*.{ts,tsx}` sem mudar teste (exceção: rótulo `sem-teste-justificado`, com justificativa no PR).
   Infra, config ou documentação: escreva antes **como verificar** (`scripts/verificar-*.sh`), veja falhar, faça, veja passar.
4. Commits em Conventional Commits citando a BL: `test(site): ... (BL-12)` no vermelho, `feat(...)`/`fix(...)`/`docs(...)` no verde.
5. Antes do PR, rode o mesmo que o CI (tabela abaixo).
6. PR pelo modelo (`Closes #N`): o que muda, saída do vermelho e do verde, o que **não** foi testado e checklist. Rótulos `camada-*` e `tipo: *` iguais aos da issue.

## Comandos (iguais ao CI)
| Para quê | Comando |
|---|---|
| Lint | `npm run lint` |
| Tipos | `npm run typecheck` |
| Testes com piso de cobertura | `npm run test:coverage` |
| Hooks do pre-commit em tudo (instale com `pip install pre-commit && pre-commit install`) | `pre-commit run --all-files` |
| Os hooks bloqueiam segredo, chave, código fora do padrão e commit na `main` | `bash scripts/verificar-pre-commit.sh` |
| Build de produção (`dist/`) | `npm run build` |
| Painel fora do build publicado e 404.html gerada (precisa do `npm ci`) | `bash scripts/verificar-build-vercel.sh` |
| Celular de 390 px: sem rolagem lateral, alvos ≥ 44 px (Chromium do Playwright) | `bash scripts/verificar-responsivo.sh` |
| Cabeçalhos de segurança do `vercel.json` no preview do Vite, e a CSP sem bloquear nada no Chromium (BL-23; com `--url`, no site publicado, também depois de cada deploy) | `bash scripts/verificar-cabecalhos.sh --local` |
| Acessibilidade no Chromium: axe nos temas claro e escuro e tudo pelo teclado (BL-24; aceita `--url`) | `bash scripts/verificar-acessibilidade.sh` |
| Lighthouse no celular com pelo menos 90 nas 4 categorias, e fonte pré-carregada (BL-24; aceita `--url`) | `bash scripts/verificar-desempenho.sh` |
| Ícones usados no código viram SVG embutido em `src/components/icones/svgs.ts` (rode depois de usar um ícone novo; um teste acusa se esquecer) | `npm run icones` |
| Site publicado é o do repositório, sem o painel (BL-22; também roda depois de cada deploy de produção) | `bash scripts/verificar-site-publicado.sh https://portifolio-react-ashen.vercel.app` |
| Contêiner do painel só em 127.0.0.1 (precisa de Docker) | `bash scripts/verificar-container.sh` |
| Painel local (não roda no CI) | `npm run painel` (Docker) ou `npm run admin`, depois abra `http://127.0.0.1:5173/admin` |
| Segredos e build fora do Git | `bash scripts/verificar-gitignore.sh` |
| Documento de produto completo | `bash scripts/verificar-produto.sh` |
| Arquitetura e ADRs completos | `bash scripts/verificar-arquitetura.sh` |
| Links internos, CLAUDE.md, skills, backlog | `bash scripts/verificar-docs.sh` |
| README completo e ADR dos contatos | `bash scripts/verificar-readme.sh` |
| PR que muda código precisa mudar teste | `node scripts/exigir-testes-no-pr.mjs --base origin/main` |

Tudo de uma vez: `npm run lint && npm run typecheck && npm run test:coverage && npm run build && bash -c 'set -e; for s in scripts/verificar-*.sh; do [ "$s" = scripts/verificar-site-publicado.sh ] || bash "$s"; done'` (o `verificar-container.sh` precisa do Docker rodando; o `verificar-site-publicado.sh` confere o site no ar e recebe a URL)

## Armadilhas conhecidas
Erros que já aconteceram neste repositório. Não repita.
- **A CSP (`vercel.json`) só aceita script, folha e fonte do próprio site.** Recurso externo novo (fonte, folha, API) precisa entrar na diretiva certa, senão some só em produção; `verificar-cabecalhos.sh --local` acusa no CI. O zod roda com `jitless`, senão testa `Function("")` e gera violação (BL-23).
- **Ícone é `<Icone nome="uil-..." />`, nunca `<i className="uil ...">`.** As fontes de ícone da CDN derrubavam o Lighthouse (pedidas antes da primeira pintura) e saíram na BL-24. Ícone novo: use o nome da Unicons (`uil-`) ou da Boxicons (`bx-`, `bxl-`, `bxs-`) e rode `npm run icones`. O `svgs.ts` é gerado e fica fora do Prettier (`.prettierignore`): formatado à mão, deixa de bater com o gerador e o teste falha.
- **O site não importa o zod.** O `portfolio.json` é validado no build (`servidor/conteudo-no-build.ts`) e no painel; importar `schema.ts` no site (fora `import type`) põe ~90 KB de JS de volta no bundle público (BL-24).
- **Lighthouse oscila de uma rodada para outra.** O `verificar-desempenho.sh` usa a mediana de 3. Antes de mudar preload, fonte ou imagem do início, meça as duas versões com ele.
- **Fixture de segredo nunca é literal**, nem a falsa: `verificar-pre-commit.sh` gera os tokens na hora, aleatórios (o gitleaks ignora valores de baixa entropia). E o Prettier usa aspas simples no TS, mas duplas no CSS: os testes de tokens leem `[data-tema="claro"]` (BL-03).
- **TypeScript fica em 6.0.x:** o `typescript-eslint` exige versão abaixo de 6.1. Subir os dois juntos.
- **`var(nome)` sem `--`** (`var(h3-font-size)`) era ignorado pelo navegador, mas derruba o build do Vite (lightningcss). Variável CSS sempre com `--`.
- **Variáveis do EmailJS usam `REACT_APP_`:** o `envPrefix` do `vite.config.ts` aceita `VITE_` e `REACT_APP_` para não mudar o que já está na Vercel. Leia com `import.meta.env`, nunca `process.env`.
- **Dependência sem tipos ou vulnerável:** o Swiper 9 não tinha tipos e tinha falha crítica; saiu junto com os depoimentos. Depois de mexer em dependências: `rm -rf node_modules && npm ci`, `npm audit` e o build.
- **Pôr rótulo no PR dispara o CI de novo** e cancela o run anterior (`concurrency`). Um run "cancelled" seguido de um verde está certo.
- **A proteção da `main` não pode ser configurada por esta automação** (a API de proteção é recusada). Ela é feita à mão em Settings → Branches.
- **PRs empilhados:** quando uma BL depende de outra ainda aberta, a base do PR é a branch dela. Faça o merge na ordem e apague a branch depois de cada um, para o GitHub reapontar o seguinte para a `main`.
- **Tailwind v4 só funciona com o plugin no `vite.config.ts`** (`tailwindcss()`); sem ele o `@theme` vai cru para o CSS e as fontes caem no padrão do navegador, sem erro no build. `tokens.test.ts` confere.
- **Tokens que o CSS antigo usa direto** (`--font-*`, `--text-*`, `--spacing-*`) ficam em `@theme static`: sem `static`, o Tailwind só emite a variável se algum utilitário a usar.
- **CSS antigo fora de camada vence o Tailwind:** regra sem `@layer` ganha de qualquer utilitário, mesmo com seletor mais fraco. O reset e as regras de elemento do `App.css` ficam em `@layer base` (`foco.test.ts` confere); CSS novo usa utilitários. Sem o preflight do Tailwind enquanto houver seções antigas.
- **O `<html>` não reduz a fonte:** o antigo `font-size: 65.5%` saiu na BL-10 e os `rem` do CSS antigo foram multiplicados por 0,655, sem mudar o tamanho na tela. `1rem` agora vale 16 px, como nos tokens.
- **Imagem e CV do conteúdo ficam em `public/uploads/`**, citados como `/uploads/...` no JSON. Import de `src/assets/` não funciona para o que o painel edita; `schema.test.ts` falha se o arquivo citado não existir.
- **Teste de componente usa conteúdo fictício** (`src/test/conteudo-ficticio.ts`) no `ConteudoProvider`. Assim o teste prova que o texto vem do conteúdo, e nada real fica fixo no componente.
- **O CORS padrão do Vite libera qualquer origem local** e roda antes da API do painel. O `pluginAdmin()` desliga (`server.cors: false`); não religue. A API também confere cabeçalho `X-Portfolio-Admin`, `Host` e `Origin` (`servidor/api-admin.ts`).
- **`.container` é também um utilitário do Tailwind v4 (`width: 100%`).** Somado às margens laterais do CSS antigo, fazia a página rolar para o lado no celular; `App.css` força `width: auto`. `verificar-responsivo.sh` pega a volta do problema (BL-15).
- **O painel só pode ser importado atrás de `import.meta.env.MODE === "admin"`** (em `main.tsx`). Import estático de `src/admin/` em qualquer outro lugar leva o painel para `dist/`; `verificar-build-vercel.sh` falha.
- **`servidor/` roda no Node ao carregar o `vite.config.ts`:** import relativo ali precisa da extensão `.ts`, e o código não pode usar nada do navegador.
- **`portfolio.json` fica no formato que o painel grava** (`formatarConteudo`: 2 espaços, chaves na ordem do schema). Editou à mão? Mantenha o formato, senão `schema.test.ts` falha e o próximo salvamento vira um diff do arquivo inteiro.
- **A porta do painel é `127.0.0.1:5173:5173`**, nunca `5173:5173`: sem o IP, o Docker abre o painel para a rede. `verificar-container.sh` testa pelo IP da máquina.
- **A imagem não leva conteúdo nem segredo:** `.dockerignore` tira `.env*`, `.git`, `node_modules`, o `portfolio.json` e `public/uploads/`, que chegam pelos volumes. Arquivo novo que o painel grava precisa de volume no `compose.yaml`.
- **O contêiner é `read_only`:** o Vite escreve só nos `tmpfs` (`node_modules/.vite` e `.vite-temp`). Se o painel passar a gravar em outro lugar, monte esse lugar.
- **No Linux, o contêiner grava com `PORTFOLIO_UID`/`PORTFOLIO_GID`** (padrão 1000). Usuário diferente sem essas variáveis dá 500 ao salvar.
- **A imagem é Alpine (BusyBox):** `grep` sem `--exclude-dir`, `wget` limitado. Comando que roda dentro do contêiner precisa funcionar no BusyBox; erro de comando não pode passar como "não achou".
- **Fixture de segredo nunca é literal**, nem a falsa: gere em tempo de execução, senão o GitGuardian acusa.

## Onde está cada coisa
| Assunto | Onde |
|---|---|
| Problema, personas, histórias, glossário | [`docs/produto.md`](docs/produto.md) |
| Como as partes se ligam | [`docs/arquitetura.md`](docs/arquitetura.md) |
| Decisões (ADRs) | [`docs/adr/README.md`](docs/adr/README.md) |
| Backlog (BL-01 a BL-25, a fase 5, BL-54 a BL-58, fiel ao design, e a fase 6, BL-65 a BL-69, novas seções e conteúdo do CV) e caminho crítico | [`docs/backlog.md`](docs/backlog.md) |
| Uso de IA no projeto | [`docs/uso-de-ia.md`](docs/uso-de-ia.md) |
| Skills do Claude Code | `.claude/skills/` (`tdd`, `criar-codigo`, `revisar-codigo`, `testes-ci`, `brainstorm`) |
| Seções do site | `src/components/` |
| Conteúdo, schema e `useConteudo()` | [`src/content/portfolio.json`](src/content/portfolio.json), [`schema.ts`](src/content/schema.ts), [`conteudo.tsx`](src/content/conteudo.tsx) |
| Fotos, capas e CV | `public/uploads/` (o conteúdo aponta para `/uploads/...`) |
| Tokens da marca (cores dos temas, fontes, escala, espaçamento, grade áurea) | [`src/styles/tokens.css`](src/styles/tokens.css) |
| Painel: API local, plugin do Vite | `servidor/` (`api-admin.ts`, `plugin-admin.ts`) |
| Painel: telas e cliente da API | `src/admin/` |
| Contêiner do painel | `Dockerfile`, `compose.yaml`, `.dockerignore` |
| Verificações e regras do CI | `scripts/`, `.github/workflows/ci.yml` |
| Modelos de issue e PR | `.github/` |
