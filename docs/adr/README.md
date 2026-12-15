# Decisões de arquitetura (ADRs)

Cada decisão relevante tem um arquivo com contexto, decisão, alternativas e consequências. Para registrar uma nova, copie o [modelo](000-modelo.md), use o próximo número e acrescente uma linha na tabela.

| ADR | Decisão | Status |
|---|---|---|
| [001](001-vite-react-typescript.md) | Vite + React + TypeScript + Tailwind v4 + Vitest | Aceita |
| [002](002-conteudo-em-json-com-zod.md) | Conteúdo em `src/content/portfolio.json` validado por zod | Aceita |
| [003](003-painel-local-em-conteiner.md) | Painel privado só local, em contêiner ligado a 127.0.0.1 | Aceita (BLs 16 e 21) |
| [004](004-publicacao-por-git-push.md) | Publicação por `git push` manual, sem token no contêiner | Aceita |
| [005](005-hospedagem-na-vercel.md) | Hospedagem na Vercel | Aceita |
| [006](006-contato-pelo-emailjs.md) | Contato pelo EmailJS, chaves só em variáveis de ambiente | Aceita |
| [007](007-contatos-publicos.md) | Contatos do site públicos por escolha do dono; segredos só na Vercel | Aceita |
| [008](008-secoes-do-design.md) | Menu e seções seguem o design; Serviços sai do site | Aceita (BL-54) |
| [009](009-inicio-sem-foto.md) | Início segue o design: card áureo no lugar da foto | Aceita (BL-55) |
| [010](010-sobre-com-habilidades.md) | Sobre segue o design, com as habilidades dentro | Substituída em parte pelo 011 |
| [011](011-stack-como-secao.md) | Stack vira seção própria, e as habilidades saem do Sobre | Aceita (BL-66) |
