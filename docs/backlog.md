# Backlog

Cada item é uma issue: **BL-N é a issue #N**. O status (aberta, em PR, fechada) fica na issue; aqui ficam o escopo, a ordem e as dependências. Os blocos de trabalho são de segunda a sexta, das 8h às 11h.

Camadas: **0** obrigatório (sem isso o site não funciona ou não pode publicar), **1** essencial, **2** se der.

## Fase 1 – Fundação

| BL | Título | Camada | Tipo | Depende de | Dia |
|---|---|---|---|---|---|
| [BL-01](https://github.com/euvitech/portifolio-react/issues/1) | Migrar de CRA para Vite + React + TypeScript, mantendo os assets | 0 | infra | — | 14/12/2026 |
| [BL-02](https://github.com/euvitech/portifolio-react/issues/2) | Governança do repositório (nada pessoal no Git, proteção da main, modelos de issue e PR) | 0 | segurança | BL-01 | 15/12/2026 |
| [BL-03](https://github.com/euvitech/portifolio-react/issues/3) | Pre-commit com gitleaks, ESLint e Prettier | 1 | segurança | BL-02 | 16/12/2026 |
| [BL-04](https://github.com/euvitech/portifolio-react/issues/4) | CI: lint, tipos, testes com piso de cobertura, build e exigir teste no PR | 0 | ci/cd | BL-01 | 17/12/2026 |
| [BL-05](https://github.com/euvitech/portifolio-react/issues/5) | Documentar produto: problema, personas, tarefas e histórias | 0 | docs | — | 18/12/2026 |
| [BL-06](https://github.com/euvitech/portifolio-react/issues/6) | Arquitetura e ADRs | 0 | docs | BL-05 | 21/12/2026 |
| [BL-07](https://github.com/euvitech/portifolio-react/issues/7) | CLAUDE.md, skills do Claude Code e uso de IA | 0 | docs | BL-06 | 22/12/2026 |

## Fase 2 – Site público

| BL | Título | Camada | Tipo | Depende de | Dia |
|---|---|---|---|---|---|
| [BL-08](https://github.com/euvitech/portifolio-react/issues/8) | Tokens da marca no Tailwind v4 | 0 | feature | BL-01, BL-04 | 23/12/2026 |
| [BL-09](https://github.com/euvitech/portifolio-react/issues/9) | Conteúdo em portfolio.json validado por zod; remover depoimentos | 0 | feature | BL-08 | 28/12/2026 |
| [BL-10](https://github.com/euvitech/portifolio-react/issues/10) | Layout base: nav fixa, tema claro/escuro, rodapé e pular para o conteúdo | 0 | feature | BL-09 | 29/12/2026 |
| [BL-11](https://github.com/euvitech/portifolio-react/issues/11) | Hero: logo que se desenha, espiral áurea e barra de comando | 1 | feature | BL-10 | 30/12/2026 |
| [BL-12](https://github.com/euvitech/portifolio-react/issues/12) | Projetos com filtro e estado vazio | 0 | feature | BL-10 | 04/01/2027 |
| [BL-13](https://github.com/euvitech/portifolio-react/issues/13) | Sobre, habilidades e experiência | 0 | feature | BL-10 | 05/01/2027 |
| [BL-14](https://github.com/euvitech/portifolio-react/issues/14) | Contato com EmailJS: validação e estados | 0 | feature | BL-10 | 06/01/2027 |
| [BL-15](https://github.com/euvitech/portifolio-react/issues/15) | Baixar CV, página 404, movimento reduzido e responsivo em 390 px | 1 | feature | BL-10 | 07/01/2027 |

## Fase 3 – Painel privado

| BL | Título | Camada | Tipo | Depende de | Dia |
|---|---|---|---|---|---|
| [BL-16](https://github.com/euvitech/portifolio-react/issues/16) | Modo admin e API local fora do build público | 0 | segurança | BL-09 | 08/01/2027 |
| [BL-17](https://github.com/euvitech/portifolio-react/issues/17) | Painel: aba Perfil com prévia ao vivo e validações | 0 | feature | BL-16 | 11/01/2027 |
| [BL-18](https://github.com/euvitech/portifolio-react/issues/18) | Painel: aba Projetos (lista, reordenar, visibilidade, editor, upload) | 0 | feature | BL-16 | 12/01/2027 e 13/01/2027 |
| [BL-19](https://github.com/euvitech/portifolio-react/issues/19) | Painel: abas Trajetória e Aparência | 1 | feature | BL-16 | 14/01/2027 |
| [BL-20](https://github.com/euvitech/portifolio-react/issues/20) | Painel: estados de carregando, salvo, erro ao salvar e sair sem salvar | 1 | feature | BL-17 | 15/01/2027 |
| [BL-21](https://github.com/euvitech/portifolio-react/issues/21) | Contêiner do painel: Dockerfile e compose em 127.0.0.1 | 0 | infra | BL-16 | 18/01/2027 |

## Fase 4 – Publicação

| BL | Título | Camada | Tipo | Depende de | Dia |
|---|---|---|---|---|---|
| [BL-22](https://github.com/euvitech/portifolio-react/issues/22) | Deploy na Vercel | 0 | infra | BL-15, BL-16 | 19/01/2027 |
| [BL-23](https://github.com/euvitech/portifolio-react/issues/23) | Cabeçalhos de segurança | 1 | segurança | BL-22 | 20/01/2027 |
| [BL-24](https://github.com/euvitech/portifolio-react/issues/24) | Acessibilidade (axe) e desempenho (Lighthouse) | 1 | teste | BL-22 | 21/01/2027 |
| [BL-25](https://github.com/euvitech/portifolio-react/issues/25) | Conteúdo real pelo painel e README | 0 | docs | BL-21, BL-22 | 22/01/2027 |

## Fase 5 – Fiel ao design

O site no ar seguiu as cores, as fontes, o cabeçalho e a seção Projetos do design "Marca pessoal Euvitech", mas o início, o Sobre, a Trajetória e o Contato ficaram com o layout do template antigo. Estas BLs alinham a página ao design. Os números seguem o das issues (BL-N é a issue #N).

| BL | Título | Camada | Tipo | Depende de | Dia |
|---|---|---|---|---|---|
| [BL-54](https://github.com/euvitech/portifolio-react/issues/54) | Menu, ordem e cabeçalho das seções como no design | 1 | feature | — | 25/01/2027 |
| [BL-55](https://github.com/euvitech/portifolio-react/issues/55) | Início como no design: card áureo com o logo se desenhando | 1 | feature | BL-54 | 26/01/2027 |
| [BL-56](https://github.com/euvitech/portifolio-react/issues/56) | Sobre como no design: texto, números e habilidades em lista | 1 | feature | BL-54 | 27/01/2027 |
| [BL-57](https://github.com/euvitech/portifolio-react/issues/57) | Trajetória como no design: lista única | 1 | feature | BL-54 | 28/01/2027 |
| [BL-58](https://github.com/euvitech/portifolio-react/issues/58) | Contato como no design: lista de contatos e formulário em card | 1 | feature | BL-54 | 29/01/2027 |

A BL-54 vem primeiro porque cria o cabeçalho de seção e a ordem que as outras usam; depois dela, as BLs 55 a 58 podem andar em paralelo.

## Fase 6 – Novas seções e conteúdo do CV

O design "Marca pessoal Euvitech" ganhou, em 15/12/2026, os projetos em carrossel, a seção Stack ("O que eu domino") e a seção Agora ("Em treinamento"). Estas BLs levam as três ao site e ao painel. A última reescreve o conteúdo a partir do CV do LinkedIn, com o foco em back-end e a formação que o currículo mostra. O PDF do CV não entra no repositório.

| BL | Título | Camada | Tipo | Depende de | Dia |
|---|---|---|---|---|---|
| [BL-65](https://github.com/euvitech/portifolio-react/issues/65) | Projetos como no design: carrossel numerado | 1 | feature | — | 01/02/2027 |
| [BL-66](https://github.com/euvitech/portifolio-react/issues/66) | Stack: o que eu domino, com abas, capacidades e radar | 1 | feature | — | 02/02/2027 |
| [BL-67](https://github.com/euvitech/portifolio-react/issues/67) | Em treinamento: curva de aprendizado com checkpoints | 1 | feature | BL-66 | 03/02/2027 |
| [BL-68](https://github.com/euvitech/portifolio-react/issues/68) | Painel: editar descrição dos projetos, Stack e Em treinamento | 1 | feature | BL-65, BL-66, BL-67 | 04/02/2027 |
| [BL-69](https://github.com/euvitech/portifolio-react/issues/69) | Conteúdo do site a partir do CV do LinkedIn | 1 | feature | BL-65, BL-66, BL-67 | 05/02/2027 |

BL-65 e BL-66 podem andar em paralelo. A BL-67 vem depois da BL-66 porque a seção Agora entra no menu logo após a Stack. A BL-68 e a BL-69 esperam as três seções existirem no schema. A BL-69 é feita pelo Claude Code e revisada pelo dono antes do merge.

## Caminho crítico

A sequência mais longa de dependências decide quando o site novo pode ir ao ar. Atrasar qualquer BL dela atrasa a publicação; as outras têm folga.

```
BL-01 → BL-04 → BL-08 → BL-09 → BL-10 → BL-15 → BL-22 → BL-23
                          └──→ BL-16 → BL-21 → BL-25
                                  └──→ BL-22
```

- **BL-09** (conteúdo em `portfolio.json`) libera os dois ramos: o site público (BL-10 em diante) e o painel (BL-16 em diante).
- **BL-22** (deploy) espera o site completo (BL-15) e a prova de que o painel fica fora do build (BL-16).
- Fora do caminho: BL-02 → BL-03 (governança e pre-commit) e BL-05 → BL-06 → BL-07 (documentação), que podem andar em paralelo.
