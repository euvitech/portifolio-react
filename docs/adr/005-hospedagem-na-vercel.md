# ADR-005 — Hospedagem na Vercel

**Status:** Aceita
**Data:** 14/12/2026
**BL:** BL-22

## Contexto
O site já está publicado na Vercel, ligado a este repositório. O build do Vite gera arquivos estáticos em `dist/`. O site precisa de preview por PR, para revisar conteúdo antes do merge (ADR-004), e de cabeçalhos HTTP configuráveis para a política de segurança (BL-23). O custo precisa ser zero.

## Decisão
O site continua na **Vercel**, no plano gratuito: produção a partir da `main` e um preview por PR. A configuração fica em `vercel.json` (framework Vite, saída `dist/`, cabeçalhos de segurança a partir da BL-23), e as chaves do EmailJS ficam nas variáveis de ambiente do projeto.

## Alternativas consideradas
| Alternativa | Por que não |
|---|---|
| GitHub Pages | Sem preview por PR nativo e sem cabeçalhos HTTP configuráveis, o que impede a CSP da BL-23. |
| Netlify | Equivalente em recursos; mudar exigiria reconfigurar domínio e variáveis sem ganho. |
| Cloudflare Pages | Equivalente em recursos; mesma razão do Netlify. |
| Servidor próprio (VPS) | Custo e manutenção de sistema para um site estático. |

## Consequências
- Preview por PR já funciona desde a BL-01, sem configuração extra.
- `vercel.json` concentra build, rotas e cabeçalhos num arquivo versionado. Sem rewrites: endereço inexistente, inclusive `/admin`, recebe `dist/404.html` com status 404 (BL-15, BL-22). Configuração e verificação em [publicação](../publicacao.md).
- O plano gratuito é para uso pessoal e não comercial, o que serve a um portfólio. Se mudar, `dist/` é estático e vai para qualquer uma das alternativas.
