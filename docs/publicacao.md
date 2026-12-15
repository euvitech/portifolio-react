# Publicação na Vercel (BL-22)

O site está em <https://portifolio-react-ashen.vercel.app>. Decisão em [ADR-005](adr/005-hospedagem-na-vercel.md); fluxo de publicação em [ADR-004](adr/004-publicacao-por-git-push.md).

## Como está configurado
| O quê | Onde | Valor |
|---|---|---|
| Framework, build e saída | [`vercel.json`](../vercel.json) | Vite, `npm run build`, `dist/` |
| Endereço inexistente (inclusive `/admin`) | `dist/404.html`, gerado pelo `vite.config.ts` | Status 404 e a página "Página não encontrada" do site (BL-15) |
| Rewrites | nenhum, de propósito | Um rewrite para o `index.html` faria `/admin` e `/api/admin/*` responderem 200. `src/config.test.ts` impede. |
| Formulário de contato | Variáveis do projeto na Vercel (Settings → Environment Variables) | Nomes em [`.env.example`](../.env.example): `REACT_APP_SERVICE_ID`, `REACT_APP_TEMPLATE_ID`, `REACT_APP_MAIL_PUBLIC_KEY`. Os valores nunca vão para o Git. |
| Preview | Integração da Vercel com o GitHub | Um deploy por PR, com o link no próprio PR |
| Produção | Integração da Vercel com o GitHub | Cada merge na `main` |

## Como verificar
```bash
bash scripts/verificar-site-publicado.sh https://portifolio-react-ashen.vercel.app
```

O script confere:
- o título do `index.html`;
- o nome do perfil e os projetos visíveis de `src/content/portfolio.json`, renderizados no Chromium;
- o formulário de contato ligado, ou seja, as variáveis do EmailJS configuradas;
- 404 em `/admin`, `/api/admin/conteudo`, `/api/admin/upload` e num endereço inventado, com a página do site em `/admin`;
- nenhum JS publicado com marca do painel.

O workflow [`site-publicado.yml`](../.github/workflows/site-publicado.yml) roda o mesmo script depois de cada deploy de produção, quando a Vercel avisa o GitHub que terminou. Ele também pode ser disparado à mão pela aba Actions.

## Se o script falhar
- **"formulário de contato indisponível":** faltam as variáveis do EmailJS na Vercel, no ambiente Production. Depois de configurar, faça um redeploy.
- **"/admin respondeu 200":** alguém pôs um rewrite no `vercel.json` ou nas configurações do projeto na Vercel. Tire.
- **"título" ou "projeto visível não aparece":** a produção não é o commit esperado. Veja o último deploy de Production na Vercel.
