# ADR-011 — Stack vira seção própria, e as habilidades saem do Sobre

**Status:** Aceita
**Data:** 15/12/2026
**BL:** BL-66

## Contexto
O design "Marca pessoal Euvitech" ganhou em 15/12/2026 a seção **03 — STACK**, "O que eu domino, do pixel ao código":
- um card com abas por frente de trabalho e a legenda dos níveis;
- quatro cards de capacidade da frente escolhida;
- o radar de tecnologias, com o nível em ícone.

No mesmo design, o Sobre ficou só com o texto e os números. Pelo [ADR-010](010-sobre-com-habilidades.md), as habilidades eram um bloco dentro do Sobre, ligado pela chave `habilidades` da Aparência.

## Decisão
- **A Stack vira seção própria**, depois do Sobre, com item no menu, número e o comando `stack` na barra. Experiência e Contato descem um número.
- **A chave `habilidades` da Aparência passa a ligar a seção Stack.** O painel mostra "Stack" e o conteúdo salvo não muda.
- **As tecnologias continuam em `habilidades`**, uma por item, com o nível em texto, e a aba Trajetória do painel segue igual.
- **O conteúdo novo fica em `stack.frentes`:** cada frente tem nome, grupo e capacidades.
  - O nome vira a aba e pode diferir do grupo, como "Dados e back-end" para o grupo "Back-end".
  - O `grupo` aponta o grupo de `habilidades` cujas tecnologias ficam destacadas no radar.
  - Cada frente tem de 1 a 4 capacidades, com título e uma linha.
- **Grupo que não existe não é erro de validação.** A frente só não destaca nada. Assim o painel pode renomear um grupo sem travar o salvamento antes da BL-68, que traz a Stack para o painel.
- **O nível vira um ícone:** círculo cheio para avançado, meio para intermediário e vazio para básico. Ele vai também em texto para leitor de tela, e o básico tem borda tracejada: cor nunca é o único sinal.
- **A frente escolhida destaca as fichas com o token novo `realce`**, com contraste de texto conferido em `tokens.test.ts`.
- `agruparPorNivel` e o bloco de habilidades do Sobre saem.

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| Chave nova `stack` na Aparência | Obrigaria a migrar o `portfolio.json` salvo e a mudar o painel; `habilidades` já liga exatamente o que a Stack mostra. |
| Capacidades dentro de cada grupo de `habilidades` | Misturaria o que o painel de Trajetória edita com texto de outra seção, e o nome da aba ficaria preso ao do grupo. |
| Recusar frente com grupo inexistente | O painel ainda não edita a Stack (BL-68): renomear um grupo travaria o salvamento sem saída. |

## Consequências
- O ADR-010 vale só para o texto e os números do Sobre.
- As frentes e as capacidades ainda não se editam no painel, só no `portfolio.json`, até a BL-68.
- A ordem das seções passa a ser Projetos, Sobre, Stack, Experiência e Contato. A BL-67 põe a seção Agora depois da Stack.
