# ADR-010 — Sobre segue o design, com as habilidades dentro

**Status:** Substituída em parte pelo [ADR-011](011-stack-como-secao.md): as habilidades saíram do Sobre na BL-66
**Data:** 15/12/2026
**BL:** BL-56

## Contexto
No design aprovado, o Sobre tem duas colunas. À esquerda (1,618) ficam o texto em dois parágrafos e três números grandes em mono 300 ("3 anos de trabalho", "+5 projetos", "3 concluídos"). À direita (1) ficam as habilidades em três grupos (FRONT-END, BACK-END, DESIGN), com uma linha por nível ("HTML · CSS · JavaScript — avançado"). O site herdou do modelo antigo uma ilustração (`perfil.fotoSobre`), cartões com ícone, o botão "Download CV" e uma seção Habilidades separada, com cartões de duas colunas. Os números do conteúdo misturavam valor e rótulo ("3 Anos de trabalho").

## Decisão
- O Sobre segue o design. Saem a ilustração, os cartões com ícone e o "Download CV", que continua no topo do site. A seção Habilidades separada também sai.
- **As habilidades viram um bloco dentro do Sobre.** A chave "Habilidades" da Aparência liga e desliga só esse bloco; desligar o Sobre tira os dois.
- O agrupamento por nível é calculado (`agruparPorNivel`), não escrito no conteúdo. O conteúdo continua com uma habilidade por item, e a aba Trajetória do painel segue igual.
- `numeros` passa a ter o valor curto (até 6 caracteres) e o rótulo (até 24), para caber nas caixas.
- Uma linha em branco no texto do Sobre separa os parágrafos.
- `perfil.fotoSobre` fica no conteúdo e no painel, sem uso no site, como `perfil.foto` (ADR-009).

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| Manter Habilidades como seção própria, fora do menu | O design a põe no Sobre; uma seção sem item no menu e sem número quebraria o ritmo 01–04. |
| Gravar as linhas por nível no conteúdo | Duplicaria o nível de cada habilidade e obrigaria a mudar a aba Trajetória do painel. |
| Um campo por parágrafo do Sobre | Mudaria o schema e o painel por pouco; a linha em branco basta. |

## Consequências
- Os números ainda não se editam no painel, só no `portfolio.json`, como antes.
- Nível escrito de outro jeito ("AVANÇADO") cai na mesma linha. Um nível desconhecido aparece depois de "básico".
