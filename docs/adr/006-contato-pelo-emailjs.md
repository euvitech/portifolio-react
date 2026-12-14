# ADR-006 — Formulário de contato pelo EmailJS, chaves só em variáveis de ambiente

**Status:** Aceita
**Data:** 14/12/2026
**BL:** BL-14

## Contexto
O site é estático e não tem servidor para enviar e-mail. O formulário atual já usa o **EmailJS** (`@emailjs/browser`) com três valores: `REACT_APP_SERVICE_ID`, `REACT_APP_TEMPLATE_ID` e `REACT_APP_MAIL_PUBLIC_KEY`. O repositório é público, então nenhum desses valores pode estar no Git.

## Decisão
O contato continua pelo EmailJS. Os três valores ficam só em **variáveis de ambiente**: `.env.local` na máquina do dono e as variáveis do projeto na Vercel. O `.env.example` traz apenas os nomes. Sem as variáveis, o formulário mostra um aviso em vez de quebrar (BL-14).

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| Função serverless na Vercel com um serviço de e-mail | Exige código de servidor e uma chave secreta de verdade; fica como evolução se o EmailJS limitar. |
| Link `mailto:` | Depende do programa de e-mail de quem avalia e não confirma o envio. |
| Formspree ou similar | Mesmo modelo do EmailJS; trocar não traz ganho. |
| Valores fixos no código | Ficariam no histórico público e não daria para trocar sem novo commit. |

## Consequências
- Nenhum servidor para manter, e os valores ficam fora do Git (`scripts/verificar-gitignore.sh`).
- A chave pública do EmailJS vai no JavaScript publicado: ela é feita para isso, mas qualquer um pode lê-la. A proteção contra abuso fica no painel do EmailJS, limitando os domínios permitidos ao do site e o número de envios.
- O prefixo `REACT_APP_` é mantido para não mudar as variáveis já cadastradas na Vercel (ADR-001).
