# ADR-007 — Contatos do site são públicos por escolha do dono

**Status:** Aceita
**Data:** 14/12/2026
**BL:** BL-25

## Contexto
O repositório e o site são públicos (ADR-005). O conteúdo, em `src/content/portfolio.json` (ADR-002), traz telefone, link do WhatsApp, e-mail e Instagram do dono, e o site os mostra na seção Contato. Quem avalia o portfólio, como recrutadores e clientes, precisa de um jeito direto de falar com ele. A regra do repositório é nunca versionar segredo: `.env`, chave, token, senha ou dado de terceiros.

## Decisão
Telefone, WhatsApp, e-mail, Instagram, LinkedIn e GitHub do dono ficam **públicos no site e no Git**, por decisão dele, tomada no planejamento (contatos "mantidos no código"). Nada além disso entra: nenhum documento, endereço ou dado de outra pessoa. As chaves do EmailJS são segredo e ficam só nas variáveis da Vercel (ADR-006).

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| Só o formulário de contato, sem telefone e e-mail | O dono quer ser achado direto, e o formulário depende do EmailJS estar no ar. |
| Contatos em variáveis de ambiente | Continuariam visíveis no site publicado; só tirariam do Git, sem proteger nada. |
| E-mail ofuscado contra robôs | Dificulta para quem avalia e pouco atrapalha os robôs atuais. |

## Consequências
- Quem avalia encontra o dono em um clique: WhatsApp, e-mail ou redes.
- **Risco:** spam e mensagens indesejadas no telefone e no e-mail. Mitigação: trocar ou tirar um contato é editar o conteúdo pelo painel (aba Perfil) e publicar. O histórico do Git, porém, guarda os valores antigos.
- Os contatos mudam pelo painel, nunca direto no código. O schema valida o formato (link `https://`, e-mail válido).
