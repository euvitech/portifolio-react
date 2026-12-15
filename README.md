# Portfólio @euvitech

## O que é

Portfólio pessoal do @euvitech, no ar em <https://portifolio-react-ashen.vercel.app>. Mostra apresentação, projetos, sobre, habilidades, o que estou estudando, experiência e contato, nos temas claro e escuro.

O conteúdo fica num arquivo só, `src/content/portfolio.json`, e muda por um **painel** que roda apenas na máquina do dono, nunca no site publicado. Publicar é fazer commit, `git push` e PR.

## Stack

| Parte | Ferramenta |
|---|---|
| Site | Vite, React 18 e TypeScript |
| Estilo | Tailwind CSS v4, com os tokens da marca em `src/styles/tokens.css` |
| Conteúdo | `src/content/portfolio.json`, validado por zod |
| Formulário de contato | EmailJS (as chaves ficam só na Vercel) |
| Testes | Vitest e Testing Library; Playwright (Chromium) para o celular de 390 px e o site publicado |
| Painel local | Mesmo Vite em `--mode admin`, em contêiner Docker preso a 127.0.0.1 |
| Hospedagem | Vercel: preview por PR e produção na `main` |
| CI | GitHub Actions (`.github/workflows/`) |

## Rodar na máquina

Precisa de Node 22.12 ou mais novo.

```bash
npm install
cp .env.example .env.local   # preencha as chaves do EmailJS (opcional)
npm run dev
```

### Painel (só na sua máquina)

Com Docker (recomendado: fixa a versão do Node e deixa a porta só em 127.0.0.1):

```bash
npm run painel
```

No Linux, rode com o seu usuário, para o contêiner conseguir gravar nas pastas do repositório:

```bash
PORTFOLIO_UID=$(id -u) PORTFOLIO_GID=$(id -g) npm run painel
```

Sem Docker, direto no Node:

```bash
npm run admin
```

Nos dois casos, abra <http://127.0.0.1:5173/admin>. O painel lê e grava `src/content/portfolio.json` e as imagens em `public/uploads/` por uma API local que só existe nesse modo. Para parar o contêiner, `Ctrl+C` (ou `docker compose down`).

### Comandos (iguais ao CI)

| Para quê | Comando |
|---|---|
| Servidor de desenvolvimento | `npm run dev` |
| Painel em contêiner, em `/admin` | `npm run painel` |
| Painel sem Docker, em `/admin` | `npm run admin` |
| Lint | `npm run lint` |
| Tipos | `npm run typecheck` |
| Testes com piso de cobertura | `npm run test:coverage` |
| Hooks do pre-commit em tudo | `pre-commit run --all-files` |
| Os hooks bloqueiam o que devem | `bash scripts/verificar-pre-commit.sh` |
| Build de produção (`dist/`) | `npm run build` |
| Painel fora do build publicado e 404.html gerada | `bash scripts/verificar-build-vercel.sh` |
| Celular de 390 px: sem rolagem lateral, alvos ≥ 44 px | `bash scripts/verificar-responsivo.sh` |
| Cabeçalhos de segurança (CSP, HSTS…) no preview, e a CSP sem bloquear o site | `bash scripts/verificar-cabecalhos.sh --local` |
| Os mesmos cabeçalhos no site publicado | `bash scripts/verificar-cabecalhos.sh --url https://portifolio-react-ashen.vercel.app` |
| Acessibilidade: axe nos dois temas e tudo pelo teclado (aceita `--url`) | `bash scripts/verificar-acessibilidade.sh` |
| Lighthouse no celular, pelo menos 90 nas 4 categorias (aceita `--url`) | `bash scripts/verificar-desempenho.sh` |
| Gerar os ícones em SVG depois de usar um ícone novo | `npm run icones` |
| Site publicado é o do repositório, sem o painel ([publicação](docs/publicacao.md)) | `bash scripts/verificar-site-publicado.sh https://portifolio-react-ashen.vercel.app` |
| Contêiner do painel só em 127.0.0.1 (precisa de Docker) | `bash scripts/verificar-container.sh` |
| Segredos e build fora do Git | `bash scripts/verificar-gitignore.sh` |
| Documento de produto completo | `bash scripts/verificar-produto.sh` |
| Arquitetura e ADRs completos | `bash scripts/verificar-arquitetura.sh` |
| README completo e ADR dos contatos | `bash scripts/verificar-readme.sh` |
| Links internos, CLAUDE.md, skills e backlog | `bash scripts/verificar-docs.sh` |
| PR que muda código precisa mudar teste | `node scripts/exigir-testes-no-pr.mjs --base origin/main` |

Antes de abrir o PR, rode tudo de uma vez:

```bash
npm run lint && npm run typecheck && npm run test:coverage && npm run build && bash -c 'set -e; for s in scripts/verificar-*.sh; do bash "$s"; done'
```

O piso de cobertura fica em `vite.config.ts` e só sobe. Um PR que muda `src/` sem mudar teste é recusado pelo CI, a menos que tenha o rótulo `sem-teste-justificado`.

## Publicar

Do painel ao site publicado:

1. `npm run painel` e edite em <http://127.0.0.1:5173/admin>.
2. Salve: o arquivo muda no repositório (`src/content/portfolio.json` e `public/uploads/`).
3. `git diff` para revisar, `git checkout -b conteudo-...`, `git commit` e `git push`.
4. Abra o PR: o CI valida o conteúdo e a Vercel gera o preview, com o link no próprio PR.
5. O merge na `main` publica. Depois do deploy, o workflow "Site publicado" roda `scripts/verificar-site-publicado.sh` contra a produção.

Nada do painel vai para o site publicado: `scripts/verificar-build-vercel.sh` confere no build, e `scripts/verificar-site-publicado.sh` no site no ar. A configuração da Vercel e o que fazer quando a verificação falha estão em [publicação](docs/publicacao.md).

## Documentação

- [Produto](docs/produto.md): problema, personas, tarefas, histórias de usuário, glossário e restrições.
- [Arquitetura](docs/arquitetura.md): como painel, conteúdo, GitHub, Vercel e EmailJS se ligam.
- [Publicação](docs/publicacao.md): configuração da Vercel, verificação do site no ar e o que fazer quando ela falha.
- [Decisões (ADRs)](docs/adr/README.md): por que cada escolha foi feita. Decisão nova vira ADR, a partir do [modelo](docs/adr/000-modelo.md).
- [Backlog](docs/backlog.md): as 25 BLs, por fase, com dependências e caminho crítico.
- [Uso de IA](docs/uso-de-ia.md): onde a IA ajudou e como o resultado é conferido.
- [CLAUDE.md](CLAUDE.md): o processo resumido para quem trabalha com o Claude Code, e as skills em `.claude/skills/`.

## Como trabalhamos

O trabalho é organizado em itens de backlog (**BL**). Cada BL é uma issue, e **BL-N é a issue #N**.

- **Uma BL, uma branch, um PR:** branch `bl-NN-descricao` a partir da `main`; PR com `Closes #N` seguindo o modelo do repositório.
- **Teste primeiro:** em código, escreva o teste, veja falhar pelo motivo certo, implemente o mínimo e deixe a suíte verde. Em infraestrutura ou configuração, escreva antes a verificação (`scripts/verificar-*.sh`), veja falhar, configure e veja passar.
- **Commits em Conventional Commits citando a BL:** `test(site): ... (BL-12)` no vermelho, `feat(site): ...`/`fix(...)` no verde.
- **Nunca use `--no-verify`.** Se um hook bloquear, corrija a causa.
- **Hooks antes do commit (uma vez por clone):** `pip install pre-commit && pre-commit install`. Eles barram segredo (gitleaks), chave privada, commit direto na `main` e código de `src/` fora do Prettier ou com erro do ESLint. `npm run format` corrige a formatação.
- **`main` protegida:** só muda por PR.

### Rótulos

| Rótulo | Uso |
|---|---|
| `camada-0: obrigatório` | Sem isso o site não funciona ou não pode publicar |
| `camada-1: essencial` | Importante, mas o site funciona sem |
| `camada-2: se der` | Melhoria se sobrar tempo |
| `tipo: feature`, `tipo: infra`, `tipo: ci/cd`, `tipo: docs`, `tipo: segurança`, `tipo: teste` | Natureza da BL |
| `sem-teste-justificado` | PR que muda código sem mudar comportamento (renomear, mover, comentário); justifique na descrição |

### Regras do repositório

O repositório é **público**. Nunca versione `.env`, chave, token ou senha: os valores ficam só na sua máquina (`.env.local`) e nas variáveis da Vercel. O `.env.example` traz apenas os nomes. Os contatos exibidos no site são públicos por escolha do dono.
