# Arquitetura

Como as partes do portfólio se ligam. O porquê de cada escolha está nos [ADRs](adr/README.md); para quem o site existe, em [produto](produto.md).

## Caminho de uma alteração
O dono edita no painel, na própria máquina; o arquivo salvo vai para o Git e a Vercel publica o site.

```mermaid
flowchart LR
  P["Painel (modo admin, contêiner em 127.0.0.1)"] -->|salva| J["src/content/portfolio.json"]
  J -->|"commit e git push numa branch"| G["GitHub: PR + CI"]
  G -->|"preview por PR, produção no merge"| V["Vercel (build estático)"]
  V --> S["Site público"]
```

1. **Painel** ([ADR-003](adr/003-painel-local-em-conteiner.md)): `vite --mode admin` num contêiner, com a porta só em 127.0.0.1. A API local lê e grava o conteúdo e recusa o que não passa no schema.
2. **Conteúdo** ([ADR-002](adr/002-conteudo-em-json-com-zod.md)): `src/content/portfolio.json`, validado por `src/content/schema.ts` (zod). É a única fonte do que o site mostra. A validação roda no build (`servidor/conteudo-no-build.ts`) e no painel, não no navegador do visitante: o site importa só o tipo, e o zod fica fora do bundle público (BL-24).
3. **Publicação** ([ADR-004](adr/004-publicacao-por-git-push.md)): o dono revisa o diff, faz o commit e dá `git push` com as próprias credenciais. A `main` só muda por PR, depois do CI verde.
4. **Vercel** ([ADR-005](adr/005-hospedagem-na-vercel.md)): roda `npm run build` (`tsc --noEmit && vite build`) e serve `dist/`. Cada PR ganha um preview; o merge na `main` vai para produção.
5. **Site público**: SPA estática em React ([ADR-001](adr/001-vite-react-typescript.md)), sem servidor e sem o código do painel.

## Quem fala com quem quando alguém visita o site

```mermaid
flowchart LR
  A["Quem avalia (navegador)"] -->|HTML, JS, CSS, imagens, CV| V["Vercel"]
  A -->|"formulário de contato"| E["EmailJS"]
  E -->|e-mail| D["Caixa do dono"]
```

O site não tem servidor próprio. O formulário chama o EmailJS direto do navegador ([ADR-006](adr/006-contato-pelo-emailjs.md)), com os identificadores vindos das variáveis de ambiente da Vercel no momento do build.

## Fronteiras
| Onde | O que existe ali | Quem acessa |
|---|---|---|
| Máquina do dono | Painel, API local, `.env.local`, credenciais do Git | Só o dono (127.0.0.1) |
| Repositório no GitHub (público) | Código, conteúdo, CV, imagens, nomes das variáveis (`.env.example`) | Qualquer pessoa |
| Vercel | Build estático em `dist/` e os valores das variáveis do EmailJS | Qualquer pessoa vê o site; só o dono vê as variáveis |
| EmailJS | Modelo de e-mail e domínios permitidos | Só o dono |

Nada do painel cruza a linha entre a máquina do dono e o build publicado: `scripts/verificar-build-vercel.sh` (BL-16) falha se cruzar.

## Pastas
| Pasta | Conteúdo | Situação |
|---|---|---|
| `src/components/` | Seções do site, que leem o conteúdo por `useConteudo()` | Existe |
| `src/content/` | `portfolio.json`, `schema.ts` e `conteudo.tsx` (`useConteudo()`) | Existe |
| `public/uploads/` | Fotos, capas e CV citados pelo conteúdo | Existe |
| `src/admin/` | Telas do painel e cliente da API, carregados só no modo admin | Casca e cliente (BL-16); abas Perfil (BL-17), Projetos (BL-18), Trajetória e Aparência (BL-19), com a base comum em `aba.tsx`; estados de carregando, salvo, erro e alteração pendente (BL-20). |
| `servidor/` | API local do painel e plugin do Vite (`GET/PUT /api/admin/conteudo`, `POST /api/admin/upload`), só em `--mode admin` | Existe (BL-16) |
| `src/test/` | Configuração dos testes (jsdom, jest-dom) | Existe |
| `scripts/` | Verificações do repositório e regras do CI | Existe |
| `docs/` | Produto, arquitetura e ADRs | Existe |
| `.github/` | CI e modelos de issue e PR | Existe |
| `Dockerfile`, `compose.yaml`, `.dockerignore` | Contêiner do painel (Node 22 Alpine, usuário sem root, sistema de arquivos só leitura, porta só em 127.0.0.1, volumes de `src/content/` e `public/uploads/`) | Existe (BL-21) |

## Estado hoje
O site já roda em Vite + React + TypeScript com testes e CI (BLs 01, 02 e 04), com os tokens da marca no Tailwind v4 (BL-08) e todo o conteúdo em `src/content/portfolio.json`, validado por zod e lido por `useConteudo()` (BL-09). O modo admin existe (BL-16): `npm run admin` abre a casca do painel em `/admin`, com a API local protegida por cabeçalho próprio, `Host` e `Origin` locais, e `scripts/verificar-build-vercel.sh` prova no CI que nada disso entra em `dist/`. O contêiner existe (BL-21): `npm run painel` sobe o painel com a porta só em 127.0.0.1, e `scripts/verificar-container.sh` prova no CI que ele não responde pela rede, que o que ele salva aparece no repositório e que a imagem não tem segredo. O painel tem as abas Perfil, Projetos, Trajetória e Aparência (BLs 17 a 19), cada uma com prévia ao vivo, e não deixa perder alteração: a aba com pendência fica marcada, e trocar de aba, sair pelo "Ver o site" ou fechar a página pedem confirmação (BL-20). A Vercel responde com CSP e os outros cabeçalhos de segurança (BL-23). Os ícones são SVG embutido, gerado por `npm run icones`; o site passa no axe nos dois temas, funciona só pelo teclado e tem pelo menos 90 nas 4 categorias do Lighthouse no celular, conferido no CI e no ar depois de cada deploy (BL-24). Menu e seções seguem o design, com cabeçalho numerado comum, e a seção Serviços saiu ([ADR-008](adr/008-secoes-do-design.md), BL-54). O início tem o card áureo no lugar da foto ([ADR-009](adr/009-inicio-sem-foto.md), BL-55), e o Sobre traz texto e números ([ADR-010](adr/010-sobre-com-habilidades.md), BL-56). Os projetos ficam num carrossel numerado (BL-65), e a Stack é seção própria, com abas por frente, capacidades e o radar de tecnologias ([ADR-011](adr/011-stack-como-secao.md), BL-66). A seção Agora mostra a curva de aprendizado com quatro checkpoints, vindos de `aprendizado` no conteúdo (BL-67). Cada parte desta página que ainda não existe cita a BL que a constrói.
