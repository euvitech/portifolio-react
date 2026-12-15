import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import type { Conteudo } from '../../content/schema';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import Stack from './Stack';

/* Seção Stack (BL-66): "O que eu domino", com abas por frente, capacidades e o radar de tecnologias. */

const conteudo = (mudar: (c: Conteudo) => void = () => {}): Conteudo => {
  const c = structuredClone(conteudoFicticio);
  c.habilidades = [
    {
      grupo: 'Grupo Um',
      itens: [
        { nome: 'Ferramenta A', nivel: 'Avançado' },
        { nome: 'Ferramenta B', nivel: 'Básico' },
      ],
    },
    { grupo: 'Grupo Dois', itens: [{ nome: 'Ferramenta C', nivel: 'Intermediário' }] },
  ];
  c.stack = {
    frentes: [
      {
        nome: 'Frente Um',
        grupo: 'Grupo Um',
        capacidades: [
          { titulo: 'Capacidade 1', texto: 'Texto da capacidade 1.' },
          { titulo: 'Capacidade 2', texto: 'Texto da capacidade 2.' },
        ],
      },
      { nome: 'Frente Dois', grupo: 'Grupo Dois', capacidades: [{ titulo: 'Capacidade 3', texto: 'Texto da capacidade 3.' }] },
    ],
  };
  mudar(c);
  return c;
};

const renderizar = (c: Conteudo = conteudo()) =>
  render(
    <ConteudoProvider conteudo={c}>
      <Stack />
    </ConteudoProvider>,
  );

const abas = () => within(screen.getByRole('group', { name: 'Frente de trabalho' })).getAllByRole('button');
const aba = (nome: string) =>
  within(screen.getByRole('group', { name: 'Frente de trabalho' })).getByRole('button', { name: nome });
const fichas = () => within(screen.getByRole('list', { name: 'Tecnologias' })).getAllByRole('listitem');
const ficha = (nome: string) => fichas().find((li) => li.textContent?.startsWith(nome))!;

describe('seção Stack (BL-66)', () => {
  it('seção #stack com o rótulo 03 — STACK, o título e a frase de apoio', () => {
    const { container } = renderizar();
    const secao = screen.getByRole('region', { name: 'O que eu domino, do pixel ao código.' });
    expect(secao).toBe(container.querySelector('section#stack'));
    expect(within(secao).getByText('03 — STACK')).toBeInTheDocument();
    expect(within(secao).getByText(/Escolha uma frente/)).toBeInTheDocument();
  });

  it('a numeração segue as seções ligadas: sem Projetos, a Stack vira 02', () => {
    renderizar(conteudo((c) => (c.aparencia.secoes.projetos = false)));
    expect(screen.getByText('02 — STACK')).toBeInTheDocument();
  });

  it('abas com o nome de cada frente; a primeira começa escolhida (aria-pressed)', () => {
    renderizar();
    expect(abas().map((b) => b.textContent)).toEqual(['Frente Um', 'Frente Dois']);
    expect(aba('Frente Um')).toHaveAttribute('aria-pressed', 'true');
    expect(aba('Frente Dois')).toHaveAttribute('aria-pressed', 'false');
    for (const b of abas()) expect(b).toHaveClass('min-h-alvo');
  });

  it('capacidades da aba escolhida, com título e uma linha; trocar a aba troca a lista', () => {
    renderizar();
    const lista = () => screen.getByRole('list', { name: /^O que eu faço em/ });
    expect(lista()).toHaveAccessibleName('O que eu faço em Frente Um');
    expect(
      within(lista())
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Capacidade 1', 'Capacidade 2']);
    expect(within(lista()).getByText('Texto da capacidade 1.')).toBeInTheDocument();

    fireEvent.click(aba('Frente Dois'));
    expect(aba('Frente Dois')).toHaveAttribute('aria-pressed', 'true');
    expect(lista()).toHaveAccessibleName('O que eu faço em Frente Dois');
    expect(
      within(lista())
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Capacidade 3']);
  });

  it('capacidades em 2 colunas no computador e 1 no celular', () => {
    renderizar();
    const lista = screen.getByRole('list', { name: /^O que eu faço em/ });
    expect(lista).toHaveClass('grid', 'md:grid-cols-2');
    expect(lista).not.toHaveClass('grid-cols-2');
  });

  it('radar: uma ficha por tecnologia, com o nível no ícone e em texto para leitor de tela', () => {
    renderizar();
    expect(fichas().map((li) => li.textContent)).toEqual([
      'Ferramenta A, avançado',
      'Ferramenta B, básico',
      'Ferramenta C, intermediário',
    ]);
    expect(within(ficha('Ferramenta A')).getByText(', avançado')).toHaveClass('sr-only');
    expect(ficha('Ferramenta A').querySelector('svg')).toHaveAttribute('data-nivel', 'cheio');
    expect(ficha('Ferramenta B').querySelector('svg')).toHaveAttribute('data-nivel', 'vazio');
    expect(ficha('Ferramenta C').querySelector('svg')).toHaveAttribute('data-nivel', 'meio');
  });

  it('cor não é o único sinal: básico tem borda tracejada, e a frente escolhida tem fundo e borda de destaque', () => {
    renderizar();
    expect(ficha('Ferramenta B')).toHaveClass('border-dashed');
    expect(ficha('Ferramenta A')).not.toHaveClass('border-dashed');

    expect(ficha('Ferramenta A')).toHaveAttribute('data-ativa', 'true');
    expect(ficha('Ferramenta A')).toHaveClass('bg-realce', 'border-destaque');
    expect(ficha('Ferramenta C')).toHaveAttribute('data-ativa', 'false');
    expect(ficha('Ferramenta C')).not.toHaveClass('bg-realce');

    fireEvent.click(aba('Frente Dois'));
    expect(ficha('Ferramenta C')).toHaveAttribute('data-ativa', 'true');
    expect(ficha('Ferramenta A')).toHaveAttribute('data-ativa', 'false');
  });

  it('legenda dos três níveis, com os mesmos ícones', () => {
    renderizar();
    const legenda = screen.getByRole('list', { name: 'Níveis' });
    const itens = within(legenda).getAllByRole('listitem');
    expect(itens.map((li) => li.textContent)).toEqual(['avançado', 'intermediário', 'básico']);
    expect(itens.map((li) => li.querySelector('svg')?.getAttribute('data-nivel'))).toEqual(['cheio', 'meio', 'vazio']);
  });

  it('frente ligada a um grupo que não existe mostra as capacidades e não destaca ficha', () => {
    renderizar(conteudo((c) => (c.stack.frentes[0].grupo = 'Grupo Inexistente')));
    expect(screen.getByRole('list', { name: 'O que eu faço em Frente Um' })).toBeInTheDocument();
    expect(fichas().filter((li) => li.dataset.ativa === 'true')).toHaveLength(0);
  });

  it('sem frentes: sem abas nem capacidades, só o radar', () => {
    renderizar(conteudo((c) => (c.stack.frentes = [])));
    expect(screen.queryByRole('group', { name: 'Frente de trabalho' })).toBeNull();
    expect(screen.queryByRole('list', { name: /^O que eu faço em/ })).toBeNull();
    expect(fichas()).toHaveLength(3);
  });
});
