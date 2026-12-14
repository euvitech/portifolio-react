---
name: tdd
description: Use ao começar qualquer mudança de comportamento no site ou no painel (feature ou correção), antes de escrever código. Guia o ciclo vermelho → verde → limpar com Vitest e Testing Library, do jeito que o CI cobra.
---

# TDD no portfólio

1. **Leia a issue da BL** e transforme cada critério de aceite em um ou mais casos de teste. Escreva os nomes dos testes em português, descrevendo o comportamento ("mostra o estado vazio quando nenhum projeto é visível").
2. **Vermelho:** escreva o teste ao lado do código (`Componente.test.tsx`, `modulo.test.ts`) e rode `npx vitest run caminho/do/teste`. Ele precisa falhar **pelo motivo certo** (asserção não satisfeita ou módulo que ainda não existe), não por erro de digitação ou import errado.
3. Commit do vermelho: `test(<escopo>): <o que ainda não funciona> (BL-XX)`. Guarde a saída para o PR.
4. **Verde:** implemente o mínimo que faz o teste passar. Nada de funcionalidade que nenhum teste pede.
5. **Limpar:** com a suíte verde, melhore nomes e duplicações sem mudar comportamento; rode de novo.
6. Commit do verde: `feat(...)`/`fix(...)` citando a BL.

## Como testar aqui
- Consulte a tela como a pessoa usa: `getByRole`, `getByLabelText`, `getByText`. Evite `querySelector` e classes CSS.
- Interação com `@testing-library/user-event` (instale se ainda não estiver) ou `fireEvent` para casos simples.
- Serviços externos (EmailJS) sempre simulados com `vi.mock`; teste sucesso, falha e validação.
- Conteúdo de teste é fictício. Nunca use chave ou e-mail real em fixture.
- Acessibilidade faz parte do comportamento: rótulo visível, `aria-pressed`, foco e movimento reduzido entram nos testes.

## Quando não há teste de unidade possível
Infra, configuração e documentação seguem o mesmo ciclo com `scripts/verificar-*.sh`: escreva a verificação, veja falhar, faça, veja passar, e ligue a verificação no CI.
