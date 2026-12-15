# ADR-009 — O início segue o design: card áureo no lugar da foto

**Status:** Aceita
**Data:** 15/12/2026
**BL:** BL-55

## Contexto
O design aprovado abre a página com texto à esquerda e, à direita, um card em retângulo áureo (1 : 1,618) onde o logo se desenha sobre a grade φ. O site herdou do modelo antigo uma foto recortada, redes sociais na vertical, a mão acenando e "Scroll Down". A foto era o maior elemento da primeira tela, e o `vite.config.ts` a pré-carregava para o LCP (BL-24). O design também traz uma frase de destaque, separada da bio, e a cidade com o @ do dono, coisas que o conteúdo não tinha.

## Decisão
- O início segue o design. A foto, as redes na vertical (já ficam no rodapé), a mão e o "Scroll Down" saem. O card áureo é a imagem da primeira tela e tem nome para o leitor de tela.
- **A foto sai da página inicial.** `perfil.foto` continua no conteúdo e no painel ("Trocar a foto"), para não quebrar arquivos salvos e para uma seção futura poder usá-la. Hoje o site não a mostra.
- `perfil.funcao` também continua no conteúdo, sem aparecer no início; a frase de destaque faz esse papel.
- Entram `perfil.frase` (até 120 caracteres) e `perfil.local` (até 40), editáveis na aba Perfil como "Frase de destaque" e "Cidade". A bio passa a se chamar "Bio" no painel. O texto inicial da frase e da bio é o do design; o dono pode trocá-lo no painel.
- O preload passa da foto para as fontes da primeira tela: JetBrains Mono 300 (o nome) e Inter 400 (o texto).

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| Foto dentro do card áureo | O card é a marca se gerando; a foto disputaria com o logo e com o terminal. |
| Foto no Sobre | O Sobre do design (BL-56) tem texto, números e habilidades, sem foto. |
| Apagar `perfil.foto` do schema | Um conteúdo salvo perderia o campo sem aviso, e voltar atrás exigiria migração. |

## Consequências
- Primeira tela mais leve: sem a foto de ~20 KB, o LCP passa a ser texto. Lighthouse no celular, local: 93 de desempenho e 100 de acessibilidade, boas práticas e SEO, com o favicon do logo.
- Em movimento reduzido ou com a animação desligada no conteúdo, o card fica parado e sem a varredura.
- Ficam campos no conteúdo sem uso no site (`foto`, `funcao`). Se continuarem sem uso depois das BLs 56 a 58, um ADR novo decide se saem.
