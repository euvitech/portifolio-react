import { fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import type { Conteudo } from '../../content/schema';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import EmTreinamento from './EmTreinamento';

/* Seção Em treinamento (BL-67): a curva de aprendizado com quatro checkpoints e o card ao lado. */

const renderizar = (mudar: (c: Conteudo) => void = () => {}) => {
  const c = structuredClone(conteudoFicticio);
  mudar(c);
  return render(
    <ConteudoProvider conteudo={c}>
      <EmTreinamento />
    </ConteudoProvider>,
  ).container;
};

const secao = () => screen.getByRole('region', { name: 'Em treinamento' });
const grupo = () => within(secao()).getByRole('group', { name: 'Checkpoints' });
const botao = (nome: RegExp) => within(grupo()).getByRole('button', { name: nome });
const card = (container: HTMLElement) => container.querySelector<HTMLElement>('[aria-live="polite"]')!;
const curva = () => within(secao()).getByRole('img', { name: /Curva de aprendizado/ });
const ponto = (container: HTMLElement, n: number) => container.querySelector(`[data-checkpoint="${n}"]`)!;

describe('seção Em treinamento (BL-67)', () => {
  it('seção #agora com o rótulo 04 — AGORA, o título e a frase de apoio', () => {
    const container = renderizar();
    expect(secao()).toBe(container.querySelector('section#agora'));
    expect(within(secao()).getByText('04 — AGORA')).toBeInTheDocument();
    expect(within(secao()).getByText(/Escolha um checkpoint da curva/)).toBeInTheDocument();
  });

  it('quatro botões de checkpoint, em 2 colunas no celular e 4 no computador; começa no Agora', () => {
    renderizar();
    const botoes = within(grupo()).getAllByRole('button');
    expect(botoes.map((b) => b.textContent)).toEqual(['01Base', '02Agora', '03Em seguida', '04Meta']);
    expect(botoes.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false', 'false']);
    expect(grupo()).toHaveClass('grid-cols-2', 'sm:grid-cols-4');
    for (const b of botoes) expect(b).toHaveClass('min-h-alvo');
  });

  it('o card mostra status, título, texto, os itens e o próximo passo do checkpoint escolhido', () => {
    const container = renderizar();
    const c = within(card(container));
    expect(c.getByText('Status Dois')).toBeInTheDocument();
    expect(c.getByRole('heading', { level: 3 })).toHaveTextContent('Checkpoint Agora Fictício');
    expect(c.getByText('Texto fictício de agora.')).toBeInTheDocument();
    const itens = c.getByRole('list', { name: 'Estudando' });
    expect(
      within(itens)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['Item C']);
    const proximos = c.getByRole('list', { name: 'Próximo passo' });
    expect(
      within(proximos)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['Passo B', 'Passo C']);
  });

  it('escolher outro checkpoint troca o card, o botão pressionado e a linha de log', () => {
    const container = renderizar();
    expect(within(secao()).getByText('checkpoint 02/04 · status dois')).toBeInTheDocument();

    fireEvent.click(botao(/Base/));
    expect(botao(/Base/)).toHaveAttribute('aria-pressed', 'true');
    expect(botao(/Agora/)).toHaveAttribute('aria-pressed', 'false');
    const c = within(card(container));
    expect(c.getByRole('heading', { level: 3 })).toHaveTextContent('Checkpoint Base Fictício');
    expect(within(c.getByRole('list', { name: 'Já uso' })).getAllByRole('listitem')).toHaveLength(2);
    expect(within(secao()).getByText('checkpoint 01/04 · status um')).toBeInTheDocument();

    fireEvent.click(botao(/Meta/));
    expect(within(card(container)).getByRole('list', { name: 'Para chegar lá' })).toBeInTheDocument();
    expect(within(secao()).getByText('checkpoint 04/04 · status quatro')).toBeInTheDocument();
  });

  it('o card avisa a troca ao leitor de tela (aria-live polite)', () => {
    const container = renderizar();
    expect(card(container)).not.toBeNull();
    expect(card(container)).toContainElement(screen.getByRole('heading', { level: 3 }));
  });

  it('a curva é uma imagem com nome que a resume; o desenho dentro dela fica fora do leitor de tela', () => {
    const container = renderizar();
    expect(curva()).toHaveAccessibleName('Curva de aprendizado: base já aplicada, estudo atual, o que vou estudar e a meta');
    expect(within(curva()).queryAllByRole('button')).toHaveLength(0);
    expect(container.querySelector('svg [data-traco="feito"]')).not.toBeNull();
    expect(container.querySelector('svg [data-traco="a-fazer"]')).toHaveAttribute('stroke-dasharray');
  });

  it('o ponto escolhido cresce na curva; os já alcançados são cheios', () => {
    const container = renderizar();
    expect(ponto(container, 2)).toHaveAttribute('data-escolhido', 'true');
    expect(ponto(container, 1)).toHaveAttribute('data-escolhido', 'false');
    expect(ponto(container, 1)).toHaveAttribute('data-alcancado', 'true');
    expect(ponto(container, 3)).toHaveAttribute('data-alcancado', 'false');
    fireEvent.click(botao(/Em seguida/));
    expect(ponto(container, 3)).toHaveAttribute('data-escolhido', 'true');
    expect(ponto(container, 2)).toHaveAttribute('data-escolhido', 'false');
  });

  it('o ponto Agora pulsa, e fica parado com "reduzir movimento"', () => {
    const container = renderizar();
    const pulso = container.querySelector('svg .curva__pulso');
    expect(pulso).not.toBeNull();
    const pasta = dirname(fileURLToPath(import.meta.url));
    const css = readFileSync(join(pasta, 'aprendizado.css'), 'utf8');
    expect(css).toMatch(/\.curva__pulso\s*\{[^}]*animation:/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.curva__pulso\s*\{\s*animation: none;/);
  });

  it('sem os 4 checkpoints (conteúdo antigo), a seção não quebra a página', () => {
    const container = renderizar((c) => (c.aprendizado.checkpoints = []));
    expect(container.querySelector('section#agora')).toBeNull();
  });
});
