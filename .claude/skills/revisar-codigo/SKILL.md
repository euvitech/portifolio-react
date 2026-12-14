---
name: revisar-codigo
description: Use antes de abrir um PR ou quando pedirem revisão de um diff ou PR do portfólio. Checa correção, testes, regras do repositório, acessibilidade e segredos, e devolve achados por gravidade.
---

# Revisar código no portfólio

Leia o diff inteiro (`git diff origin/main...HEAD`) e a issue da BL. Para cada achado, diga arquivo e linha, o problema, um cenário concreto em que ele quebra e a correção sugerida. Classifique: **crítico** (quebra o site, vaza segredo, publica o painel), **alto** (critério de aceite não atendido, acessibilidade AA violada), **médio**, **baixo**.

## Checklist
- **Critérios da BL:** cada critério de aceite tem código **e** teste. Diga qual falta.
- **Testes:** o teste falharia sem a mudança? Testa comportamento (o que a pessoa vê), não detalhe de implementação? Casos de erro, vazio e limite cobertos?
- **Segredos e dados:** nenhum `.env`, chave, token ou valor de variável no diff; fixtures fictícias.
- **Painel fora do build:** nenhum import estático de código do painel a partir do site; nenhuma rota `/admin` ou `/api/admin` no build público.
- **Conteúdo e tokens:** texto de conteúdo fixo em componente? Cor ou tamanho fora dos tokens?
- **Acessibilidade:** rótulo, foco, contraste nos dois temas, `alt`, alvo de toque, movimento reduzido.
- **Tipos:** `any`, `as` desnecessário, `!` que esconde `null` possível.
- **Processo:** branch `bl-XX-...`, commits `test` → `feat/fix` citando a BL, PR com `Closes #N` e "O que NÃO foi testado" preenchido.

Termine com o veredito: pronto para merge, ou a lista do que precisa mudar antes.
