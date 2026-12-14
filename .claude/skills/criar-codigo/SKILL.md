---
name: criar-codigo
description: Use ao implementar uma BL no site ou no painel depois que o teste vermelho existe. Lista as regras do repositório (conteúdo, tokens, acessibilidade, segredos) que o código novo precisa seguir.
---

# Criar código no portfólio

Antes de começar, confirme que existe um teste vermelho para o que vai fazer (skill `tdd`).

## Regras
- **Conteúdo:** todo texto, link e imagem que o dono pode mudar vem de `useConteudo()` (`src/content/`). Componente não fixa conteúdo nem importa `portfolio.json` direto. Campo novo entra primeiro no schema zod, com teste.
- **Visual:** cor, fonte, tamanho e espaçamento só pelos tokens (`src/styles/`) e utilitários do Tailwind. Sem hexadecimal solto, sem `px` mágico fora da escala (5/8/13/21/34/55/89).
- **Acessibilidade:** rótulo visível em todo campo, erro em texto perto do campo, foco visível, `alt` descritivo, alvo de toque de 44 px no celular, animação desligada com `prefers-reduced-motion`.
- **Painel:** código do painel só é importado quando `import.meta.env.MODE === 'admin'` (import dinâmico). Nada do painel no caminho do build público.
- **Segredos:** variáveis de ambiente por `import.meta.env`; sem valor no código. Sem a variável, a tela avisa em vez de quebrar.
- **TypeScript estrito:** sem `any`; tipos do conteúdo vêm de `z.infer` do schema.
- **Pequeno:** um componente por arquivo em `src/components/<secao>/`; função pura de regra separada do componente, para testar sem renderizar.

## Antes do PR
Rode a linha "Tudo de uma vez" do `CLAUDE.md`, depois a skill `revisar-codigo` no próprio diff.
