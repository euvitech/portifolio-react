import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import type { Conteudo, Projeto } from '../../content/schema';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import Projetos, { CarrosselDeProjetos } from './Projetos';
import { projetosVisiveis } from './projetos';

/* Projetos (BL-65): carrossel numerado do design, no lugar da grade com filtro (BL-12). */

const projeto = (id: string, categoria: Projeto['categoria'], ordem: number, visivel = true): Projeto => ({
  id,
  titulo: `Projeto ${id}`,
  descricao: `Descrição do projeto ${id}.`,
  categoria,
  link: `https://exemplo.com/${id}`,
  capa: `/uploads/projetos/${id}.jpg`,
  visivel,
  ordem,
});

const cinco = ['a', 'b', 'c', 'd', 'e'].map((id, i) => projeto(id, i % 2 ? 'design' : 'web', i + 1));

/** Simula a largura da janela para as consultas de mídia do carrossel. */
function largura(px: number) {
  const ouvintes = new Set<() => void>();
  vi.stubGlobal('matchMedia', (consulta: string) => {
    const rem = Number(/min-width:\s*([\d.]+)rem/.exec(consulta)?.[1] ?? 0);
    return {
      matches: !consulta.includes('prefers-reduced-motion') && px >= rem * 16,
      media: consulta,
      addEventListener: (_: string, f: () => void) => ouvintes.add(f),
      removeEventListener: (_: string, f: () => void) => ouvintes.delete(f),
    };
  });
  return ouvintes;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

const comProvider = (filho: ReactNode, projetos: Projeto[] = conteudoFicticio.projetos, agora = false) => {
  const conteudo: Conteudo = { ...structuredClone(conteudoFicticio), projetos };
  conteudo.aparencia.secoes.aprendizado = agora;
  return render(<ConteudoProvider conteudo={conteudo}>{filho}</ConteudoProvider>);
};

const renderizar = (projetos?: Projeto[]) => comProvider(<Projetos />, projetos);

const cards = () => screen.getAllByRole('article', { hidden: true });
const visiveis = () => cards().filter((c) => c.closest('[aria-hidden="true"]') === null);
const titulos = (lista = visiveis()) => lista.map((c) => within(c).getByRole('heading', { level: 3, hidden: true }).textContent);
const anterior = () => screen.getByRole('button', { name: 'Projetos anteriores' });
const proximo = () => screen.getByRole('button', { name: 'Próximos projetos' });
const pontos = () => within(screen.getByRole('group', { name: 'Posição no carrossel' })).getAllByRole('button');

describe('regras dos projetos', () => {
  it('só os visíveis, na ordem do conteúdo', () => {
    const lista = [projeto('c', 'web', 3), projeto('a', 'design', 1), projeto('oculto', 'web', 0, false), projeto('b', 'web', 2)];
    expect(projetosVisiveis(lista).map((p) => p.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('seção Projetos (BL-65)', () => {
  it('rótulo 01 — PROJETOS e título, sem os filtros antigos', () => {
    renderizar();
    expect(screen.getByRole('region', { name: 'O que eu construí' })).toBeInTheDocument();
    expect(screen.getByText('01 — PROJETOS')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Filtrar projetos' })).toBeNull();
  });

  it('cards numerados 01, 02… na ordem, sem o oculto, com descrição, categoria e link', () => {
    renderizar();
    expect(titulos(cards())).toEqual(['Projeto Beta Fictício', 'Projeto Alfa Fictício']);
    expect(screen.queryByText('Projeto Oculto Fictício')).toBeNull();

    const [beta, alfa] = cards();
    expect(within(beta).getByText('01')).toBeInTheDocument();
    expect(within(alfa).getByText('02')).toBeInTheDocument();
    expect(within(alfa).getByText(conteudoFicticio.projetos[0].descricao!)).toBeInTheDocument();
    expect(within(alfa).getByText('web')).toHaveClass('uppercase');
    expect(within(beta).getByText('design')).toHaveClass('uppercase');

    const link = within(alfa).getByRole('link');
    expect(link).toHaveAttribute('href', 'https://exemplo.com/alfa');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAccessibleName('Ver projeto Projeto Alfa Fictício (abre em nova aba)');
  });

  it('projeto sem descrição não deixa parágrafo vazio', () => {
    const semDescricao = projeto('x', 'web', 1);
    delete semDescricao.descricao;
    renderizar([semDescricao]);
    expect(cards()[0].querySelectorAll('p:empty')).toHaveLength(0);
  });

  it('capa na proporção áurea, com tamanho no HTML e carregamento preguiçoso (BL-24)', () => {
    renderizar();
    for (const capa of screen.getAllByRole('img', { name: /^Capa do projeto/ })) {
      expect(capa).toHaveClass('aspect-aurea');
      expect(capa).toHaveAttribute('width', '640');
      expect(capa).toHaveAttribute('height', '396');
      expect(capa).toHaveAttribute('loading', 'lazy');
      expect(capa).toHaveAttribute('decoding', 'async');
    }
  });

  it('computador: 3 à vista, anterior e próximo desabilitados nas pontas', () => {
    largura(1440);
    renderizar(cinco);
    expect(titulos()).toEqual(['Projeto a', 'Projeto b', 'Projeto c']);
    expect(anterior()).toBeDisabled();
    expect(proximo()).toBeEnabled();

    fireEvent.click(proximo());
    expect(titulos()).toEqual(['Projeto b', 'Projeto c', 'Projeto d']);
    expect(anterior()).toBeEnabled();

    fireEvent.click(proximo());
    expect(titulos()).toEqual(['Projeto c', 'Projeto d', 'Projeto e']);
    expect(proximo()).toBeDisabled();

    fireEvent.click(anterior());
    expect(titulos()).toEqual(['Projeto b', 'Projeto c', 'Projeto d']);
  });

  it('tablet mostra 2 e celular 1; os pontos contam as posições', () => {
    largura(800);
    const { unmount } = renderizar(cinco);
    expect(visiveis()).toHaveLength(2);
    expect(pontos()).toHaveLength(4);
    unmount();

    largura(390);
    renderizar(cinco);
    expect(visiveis()).toHaveLength(1);
    expect(pontos()).toHaveLength(5);
  });

  it('acompanha a troca de largura sem recarregar e não passa da última posição', () => {
    const ouvintes = largura(390);
    renderizar(cinco);
    for (let i = 0; i < 4; i++) fireEvent.click(proximo());
    expect(titulos()).toEqual(['Projeto e']);

    const novos = largura(1440);
    act(() => [...ouvintes, ...novos].forEach((f) => f()));
    expect(titulos()).toEqual(['Projeto c', 'Projeto d', 'Projeto e']);
    expect(proximo()).toBeDisabled();
  });

  it('pontos mostram a posição atual e levam até a posição escolhida', () => {
    largura(1440);
    renderizar(cinco);
    expect(pontos().map((p) => p.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
    expect(pontos()[2]).toHaveAccessibleName('Ir para a posição 3 de 3');

    fireEvent.click(pontos()[2]);
    expect(titulos()).toEqual(['Projeto c', 'Projeto d', 'Projeto e']);
    expect(pontos()[2]).toHaveAttribute('aria-pressed', 'true');
  });

  it('teclado: card fora da vista sai da ordem de tabulação (inert) e do leitor de tela', () => {
    largura(1440);
    renderizar(cinco);
    const fora = cards()[3].closest('li')!;
    expect(fora).toHaveAttribute('aria-hidden', 'true');
    expect(fora).toHaveAttribute('inert');
    const dentro = cards()[0].closest('li')!;
    expect(dentro).not.toHaveAttribute('aria-hidden');
    expect(dentro).not.toHaveAttribute('inert');
  });

  it('botões com alvo de 44 px; trilho sem animação com "reduzir movimento"', () => {
    largura(1440);
    renderizar(cinco);
    expect(anterior()).toHaveClass('size-alvo');
    expect(proximo()).toHaveClass('size-alvo');
    for (const p of pontos()) expect(p).toHaveClass('size-alvo');
    expect(cards()[0].closest('ul')).toHaveClass('motion-reduce:transition-none');
  });

  it('só uma posição: setas desabilitadas e sem pontos', () => {
    largura(1440);
    renderizar();
    expect(anterior()).toBeDisabled();
    expect(proximo()).toBeDisabled();
    expect(screen.queryByRole('group', { name: 'Posição no carrossel' })).toBeNull();
  });

  it('sem nenhum projeto visível, diz isso', () => {
    renderizar([projeto('escondido', 'web', 1, false)]);
    expect(screen.getByText('Nenhum projeto publicado ainda.')).toBeInTheDocument();
    expect(screen.queryByRole('article')).toBeNull();
  });

  it('com a seção Agora ligada, o último card é "Próximo projeto" e leva a ela (BL-67)', () => {
    comProvider(<Projetos />, conteudoFicticio.projetos, true);
    const ultimo = cards().at(-1)!;
    expect(within(ultimo).getByRole('heading', { level: 3, hidden: true })).toHaveTextContent('Próximo projeto');
    expect(within(ultimo).getByRole('link', { hidden: true })).toHaveAttribute('href', '#agora');
  });

  it('com a seção Agora desligada, não há card "Próximo projeto"', () => {
    comProvider(<Projetos />, conteudoFicticio.projetos, false);
    expect(screen.queryByText(/Próximo projeto/)).toBeNull();
  });
});

describe('card "Próximo projeto" (BL-65)', () => {
  it('é o último, tracejado, numerado depois dos projetos e leva ao plano', () => {
    largura(1440);
    comProvider(<CarrosselDeProjetos projetos={projetosVisiveis(cinco)} plano="agora" />);
    const ultimo = cards().at(-1)!;
    expect(within(ultimo).getByRole('heading', { level: 3, hidden: true })).toHaveTextContent('Próximo projeto');
    expect(within(ultimo).getByText('06')).toBeInTheDocument();
    expect(ultimo).toHaveClass('border-dashed');
    expect(within(ultimo).getByRole('link', { hidden: true })).toHaveAttribute('href', '#agora');
    expect(pontos()).toHaveLength(4);
  });
});
