# Uso de inteligência artificial no projeto

O portfólio é desenvolvido com apoio de IA. Este documento diz qual ferramenta foi usada, para quê e como o resultado é conferido.

> **Responsabilidade:** todo conteúdo, código e decisão que entra no site passa pela revisão do dono. A IA propõe; o dono revisa o PR, decide e faz o merge.

## Ferramentas
| Ferramenta | Empresa | Para quê |
|---|---|---|
| **Claude** (Claude Code) | Anthropic | Planejamento do backlog, código, testes, CI, documentação e revisão |
| **Claude** (artefatos de design) | Anthropic | Canvas da marca pessoal (cores, tipografia, logo) e protótipo do site e do painel |

## O que a IA fez
- **Marca e protótipo:** paleta dos dois temas, escolha das fontes, logo em linha, telas do site, do painel e dos estados (vazio, carregando, erro). O dono escolheu a direção e aprovou antes de virar código.
- **Planejamento:** as 25 BLs no GitHub, no ClickUp e na agenda, no mesmo processo de BL, TDD e PR usado em outros projetos do dono.
- **Código:** migração de CRA para Vite + TypeScript, governança do repositório, CI e as BLs seguintes, sempre com o teste ou a verificação escritos antes.
- **Documentação:** produto, arquitetura, ADRs, backlog, este arquivo e o `CLAUDE.md`.
- **Conteúdo do site (BL-69):** os textos do início, do Sobre, da Stack, do Em treinamento e da trajetória foram reescritos a partir do CV do LinkedIn que o dono enviou na conversa. O PDF não entra no repositório, e o que o CV não confirma virou pergunta no PR, não texto.

## Como o resultado é conferido
- **Teste antes do código:** cada BL tem um commit vermelho e um verde; a saída dos dois está no PR.
- **CI em todo PR:** lint, tipos, testes com piso de cobertura, build e as verificações de `scripts/`. O CI recusa PR que muda código sem mudar teste.
- **Revisão do dono:** nenhum PR é mesclado pela IA. O dono lê o diff, abre o preview da Vercel e faz o merge.
- **O que não foi testado** fica escrito em cada PR, para não parecer verificado o que não foi.

## Limites combinados
- A IA não recebe senha, token nem o valor das chaves do EmailJS; os valores ficam só na máquina do dono e na Vercel.
- Nada de outros repositórios privados do dono entra aqui; deles vem só o formato do processo.
- Commits feitos com IA levam a linha `Co-Authored-By` no fim da mensagem.
- As skills em `.claude/skills/` são as instruções que o Claude Code segue neste repositório; elas estão versionadas para qualquer pessoa ver.
