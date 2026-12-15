import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import type { Conteudo, Projeto } from '../../content/schema';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import Projetos from './Projetos';
import { contarPorCategoria, projetosVisiveis } from './projetos';

const projeto = (id: string, categoria: Projeto['categoria'], ordem: number, visivel = true): Projeto => ({
  id,
  titulo: `Projeto ${id}`,
  categoria,
  link: `https://exemplo.com/${id}`,
  capa: `/uploads/projetos/${id}.jpg`,
  visivel,
  ordem,
});

const renderizar = (projetos: Projeto[] = conteudoFicticio.projetos) => {
  const conteudo: Conteudo = { ...structuredClone(conteudoFicticio), projetos };
  return render(
    <ConteudoProvider conteudo={conteudo}>
      <Projetos />
    </ConteudoProvider>,
  );
};

const titulos = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
const filtro = (nome: RegExp) =>
  within(screen.getByRole('group', { name: 'Filtrar projetos' })).getByRole('button', { name: nome });

describe('regras dos projetos', () => {
  const lista = [projeto('c', 'web', 3), projeto('a', 'design', 1), projeto('oculto', 'web', 0, false), projeto('b', 'web', 2)];

  it('só os visíveis, na ordem do conteúdo', () => {
    expect(projetosVisiveis(lista, 'todos').map((p) => p.id)).toEqual(['a', 'b', 'c']);
    expect(projetosVisiveis(lista, 'web').map((p) => p.id)).toEqual(['b', 'c']);
  });

  it('conta só os visíveis por categoria', () => {
    expect(contarPorCategoria(lista)).toEqual({ todos: 3, web: 2, design: 1 });
  });
});

describe('seção Projetos', () => {
  it('mostra os visíveis em ordem e nunca o oculto', () => {
    renderizar();
    expect(titulos()).toEqual(['Projeto Beta Fictício', 'Projeto Alfa Fictício']);
    expect(screen.queryByText('Projeto Oculto Fictício')).toBeNull();
  });

  it('filtro todos/web/design com aria-pressed e contagem', () => {
    renderizar();
    expect(filtro(/^Todos \(2\)$/)).toHaveAttribute('aria-pressed', 'true');
    expect(filtro(/^Web \(1\)$/)).toHaveAttribute('aria-pressed', 'false');
    expect(filtro(/^Design \(1\)$/)).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(filtro(/^Web/));
    expect(filtro(/^Web/)).toHaveAttribute('aria-pressed', 'true');
    expect(filtro(/^Todos/)).toHaveAttribute('aria-pressed', 'false');
    expect(titulos()).toEqual(['Projeto Alfa Fictício']);
  });

  it('anuncia quantos projetos estão na tela', () => {
    renderizar();
    expect(screen.getByRole('status')).toHaveTextContent('2 projetos');
    fireEvent.click(filtro(/^Design/));
    expect(screen.getByRole('status')).toHaveTextContent('1 projeto de design');
  });

  it('estado vazio com texto e ação para voltar a todos', () => {
    renderizar([projeto('so-web', 'web', 1)]);
    fireEvent.click(filtro(/^Design \(0\)$/));
    expect(titulos()).toEqual([]);
    expect(screen.getByText('Nenhum projeto de design por enquanto.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ver todos os projetos' }));
    expect(filtro(/^Todos/)).toHaveAttribute('aria-pressed', 'true');
    expect(titulos()).toEqual(['Projeto so-web']);
    expect(filtro(/^Todos/)).toHaveFocus();
  });

  it('sem nenhum projeto visível, diz isso sem botão inútil', () => {
    renderizar([projeto('escondido', 'web', 1, false)]);
    expect(screen.getByText('Nenhum projeto publicado ainda.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ver todos os projetos' })).toBeNull();
  });

  it('cartão: capa com alt descritivo, categoria e link que avisa a nova aba', () => {
    renderizar();
    const cartao = screen.getByRole('article', { name: 'Projeto Alfa Fictício' });
    expect(within(cartao).getByRole('img', { name: 'Capa do projeto Projeto Alfa Fictício' })).toHaveAttribute(
      'src',
      '/uploads/projetos/alfa.jpg',
    );
    expect(cartao).toHaveTextContent(/web/i);
    const link = within(cartao).getByRole('link');
    expect(link).toHaveAttribute('href', 'https://exemplo.com/alfa');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAccessibleName('Ver projeto Projeto Alfa Fictício (abre em nova aba)');
  });

  it('a seção tem a âncora da navegação e um título', () => {
    const { container } = renderizar();
    expect(container.querySelector('section#portfolio')).not.toBeNull();
    expect(screen.getByRole('region', { name: 'O que eu construí' })).toBeInTheDocument();
  });
});

describe('capas dos projetos (BL-24)', () => {
  it('têm largura e altura no HTML na proporção áurea, e carregam só perto da tela', () => {
    renderizar();
    for (const capa of screen.getAllByRole('img', { name: /^Capa do projeto/ })) {
      expect(capa).toHaveAttribute('width', '640');
      expect(capa).toHaveAttribute('height', '396');
      expect(capa).toHaveAttribute('loading', 'lazy');
      expect(capa).toHaveAttribute('decoding', 'async');
    }
  });
});
