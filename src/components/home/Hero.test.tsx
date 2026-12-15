import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import type { Conteudo } from '../../content/schema';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import Home from './Home';

/* Início (BL-11): "hello, world_", nome, função e bio do conteúdo, logo que se desenha e barra de comando. */

const comAparencia = (aparencia: Partial<Conteudo['aparencia']>): Conteudo => ({
  ...conteudoFicticio,
  aparencia: { ...conteudoFicticio.aparencia, ...aparencia },
});

function movimentoReduzido(reduzir: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((consulta: string) => ({
      matches: reduzir && consulta.includes('prefers-reduced-motion'),
      media: consulta,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

const renderizar = (conteudo: Conteudo = conteudoFicticio) =>
  render(
    <ConteudoProvider conteudo={conteudo}>
      <Home />
      <section id="about" />
      <section id="portfolio" />
      <section id="contact" />
    </ConteudoProvider>,
  );

const logo = () => screen.getByTestId('logo-desenhado');

afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = '';
});

describe('início (BL-11)', () => {
  it('mostra "hello, world_", o nome, a função e a bio vindos do conteúdo', () => {
    renderizar();
    expect(screen.getByText('hello, world')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /Fulana de Tal/ })).toBeInTheDocument();
    expect(screen.getByText(conteudoFicticio.perfil.funcao)).toBeInTheDocument();
    expect(screen.getByText(conteudoFicticio.perfil.bio)).toBeInTheDocument();
  });

  it('o logo é um SVG decorativo com cada traço em pathLength=1, para desenhar em sequência', () => {
    renderizar();
    expect(logo()).toHaveAttribute('aria-hidden', 'true');
    const tracos = logo().querySelectorAll('path, circle');
    expect(tracos.length).toBeGreaterThanOrEqual(6);
    for (const t of tracos) expect(t).toHaveAttribute('pathLength', '1');
    const ordens = [...tracos].map((t) => Number((t as SVGElement).style.getPropertyValue('--ordem')));
    expect(ordens).toEqual([...ordens].sort((a, b) => a - b));
    expect(new Set(ordens).size).toBe(tracos.length);
  });

  it('anima quando o conteúdo liga a animação e a pessoa não pediu menos movimento', () => {
    movimentoReduzido(false);
    renderizar();
    expect(logo()).toHaveAttribute('data-animado', 'true');
  });

  it('animação desligada no conteúdo: logo já desenhado', () => {
    movimentoReduzido(false);
    renderizar(comAparencia({ animacaoLogo: false }));
    expect(logo()).toHaveAttribute('data-animado', 'false');
  });

  it('com prefers-reduced-motion: logo já desenhado, sem animação', () => {
    movimentoReduzido(true);
    renderizar();
    expect(logo()).toHaveAttribute('data-animado', 'false');
  });
});

describe('barra de comando (BL-11)', () => {
  const barra = () => within(screen.getByRole('search', { name: 'Barra de comando' }));
  const digitar = (texto: string) => {
    fireEvent.change(barra().getByLabelText('Comando'), { target: { value: texto } });
    fireEvent.submit(barra().getByLabelText('Comando'));
  };

  it('tem rótulo visível e diz os atalhos', () => {
    renderizar();
    expect(barra().getByText('Comando')).toBeVisible();
    expect(barra().getByLabelText('Comando')).toHaveAccessibleDescription(/projetos, sobre, contato, cv/);
  });

  it('comando válido leva à seção e põe o foco nela', () => {
    renderizar();
    digitar('projetos');
    expect(window.location.hash).toBe('#portfolio');
    expect(document.getElementById('portfolio')).toHaveFocus();
  });

  it('comando inválido mostra ajuda em texto e não sai do lugar', () => {
    renderizar();
    digitar('xyz');
    expect(barra().getByRole('status')).toHaveTextContent('Comando "xyz" não existe. Tente: projetos, sobre, contato, cv.');
    expect(window.location.hash).toBe('');
  });

  it('vazio mostra como usar', () => {
    renderizar();
    digitar('');
    expect(barra().getByRole('status')).toHaveTextContent('Digite um comando e aperte Enter');
  });

  it('cv baixa o currículo do conteúdo', () => {
    const clique = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    renderizar();
    digitar('cv');
    expect(clique).toHaveBeenCalledTimes(1);
    const link = clique.mock.contexts[0] as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe(conteudoFicticio.perfil.cv);
    expect(link.getAttribute('download')).toBe('CV - Fulana de Tal.pdf');
    clique.mockRestore();
  });

  it('some quando o conteúdo desliga a barra', () => {
    renderizar(comAparencia({ barraDeComando: false }));
    expect(screen.queryByRole('search', { name: 'Barra de comando' })).not.toBeInTheDocument();
  });
});
