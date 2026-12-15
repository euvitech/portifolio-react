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
      <section id="sobre" />
      <section id="projetos" />
      <section id="experiencia" />
      <section id="contato" />
    </ConteudoProvider>,
  );

const logo = () => screen.getByTestId('logo-desenhado');
const inicio = () => within(document.getElementById('inicio') as HTMLElement);

afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = '';
});

describe('início (BL-11, BL-55)', () => {
  it('mostra "hello, world_" em Pixelify, o nome em mono 300 maiúsculo, a frase e a bio do conteúdo', () => {
    renderizar();
    const ola = screen.getByText('hello, world');
    expect(ola.closest('p')).toHaveClass('font-destaque');
    const nome = screen.getByRole('heading', { level: 1, name: 'Fulana de Tal' });
    expect(nome).toHaveClass('font-titulo', 'font-light', 'uppercase', 'text-texto');
    expect(screen.getByText(conteudoFicticio.perfil.frase)).toBeInTheDocument();
    expect(screen.getByText(conteudoFicticio.perfil.bio)).toBeInTheDocument();
  });

  it('botões em pílula: "Ver projetos" leva a #projetos e "Falar comigo" a #contato', () => {
    renderizar();
    const ver = inicio().getByRole('link', { name: 'Ver projetos' });
    expect(ver).toHaveAttribute('href', '#projetos');
    expect(ver).toHaveClass('rounded-full', 'bg-destaque');
    const falar = inicio().getByRole('link', { name: 'Falar comigo' });
    expect(falar).toHaveAttribute('href', '#contato');
    expect(falar).toHaveClass('rounded-full', 'border');
  });

  it('com Projetos e Contato desligadas, os botões não apontam para seção que não existe', () => {
    renderizar(comAparencia({ secoes: { ...conteudoFicticio.aparencia.secoes, projetos: false, contato: false } }));
    expect(inicio().queryByRole('link', { name: 'Ver projetos' })).not.toBeInTheDocument();
    expect(inicio().getByRole('link', { name: 'Falar comigo' })).toHaveAttribute(
      'href',
      conteudoFicticio.perfil.contatos.whatsapp,
    );
  });

  it('mostra a cidade e o @ do conteúdo, em maiúsculas', () => {
    renderizar();
    const local = screen.getByText(`${conteudoFicticio.perfil.local} — ${conteudoFicticio.perfil.contatos.instagram.usuario}`);
    expect(local).toHaveClass('uppercase');
  });

  it('sem os restos do modelo antigo: foto, mão, redes na vertical e "Scroll Down"', () => {
    renderizar();
    expect(screen.queryByRole('img', { name: /foto de perfil/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/scroll down/i)).not.toBeInTheDocument();
    expect(document.querySelector('.home__hand, .home__social, .home__img')).toBeNull();
    const destinos = inicio()
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(destinos.every((h) => h?.startsWith('#'))).toBe(true);
  });

  it('card áureo: uma imagem com nome, o logo, a grade φ e as linhas do terminal', () => {
    renderizar();
    const card = screen.getByRole('img', { name: /logo da euvitech se desenhando/i });
    expect(card).toHaveClass('aspect-aureo');
    expect(card).toContainElement(logo());
    expect(card).toHaveTextContent('φ 1,618');
    for (const linha of ['› gerando identidade', 'círculos 5 · raio 0,475', 'grade φ 1,618', 'pronto'])
      expect(card).toHaveTextContent(linha);
  });

  it('o logo tem cada traço em pathLength=1, desenhado um depois do outro', () => {
    renderizar();
    const tracos = logo().querySelectorAll('path, circle');
    expect(tracos.length).toBeGreaterThanOrEqual(6);
    for (const t of tracos) expect(t).toHaveAttribute('pathLength', '1');
    const ordens = [...tracos].map((t) => Number((t as SVGElement).style.getPropertyValue('--ordem')));
    expect(ordens).toEqual([...ordens].sort((a, b) => a - b));
    expect(new Set(ordens).size).toBe(tracos.length);
  });

  it('anima (logo e varredura) quando o conteúdo liga a animação e a pessoa não pediu menos movimento', () => {
    movimentoReduzido(false);
    renderizar();
    expect(logo()).toHaveAttribute('data-animado', 'true');
    expect(screen.getByTestId('varredura')).toBeInTheDocument();
  });

  it('animação desligada no conteúdo: logo já desenhado e sem varredura', () => {
    movimentoReduzido(false);
    renderizar(comAparencia({ animacaoLogo: false }));
    expect(logo()).toHaveAttribute('data-animado', 'false');
    expect(screen.queryByTestId('varredura')).not.toBeInTheDocument();
  });

  it('com prefers-reduced-motion: estático, sem varredura', () => {
    movimentoReduzido(true);
    renderizar();
    expect(logo()).toHaveAttribute('data-animado', 'false');
    expect(screen.queryByTestId('varredura')).not.toBeInTheDocument();
  });
});

describe('barra de comando (BL-11)', () => {
  const barra = () => within(screen.getByRole('search', { name: 'Barra de comando' }));
  const campo = () => barra().getByRole('textbox', { name: 'Pergunte ou navegue pelo portfólio' });
  const digitar = (texto: string) => {
    fireEvent.change(campo(), { target: { value: texto } });
    fireEvent.submit(campo());
  };

  it('campo com nome, dica dos atalhos e o desenho do design (› e "pergunte ou navegue…")', () => {
    renderizar();
    expect(campo()).toHaveAttribute('placeholder', 'pergunte ou navegue…');
    expect(campo()).toHaveAccessibleDescription(/projetos, sobre, stack, agora, experiência, contato, cv/);
  });

  it('atalhos em fichas como no design: projetos, stack, agora e contato, com alvo de 44 px (BL-67)', () => {
    renderizar();
    const fichas = barra().getAllByRole('link');
    expect(fichas.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['projetos', '#projetos'],
      ['stack', '#stack'],
      ['agora', '#agora'],
      ['contato', '#contato'],
    ]);
    for (const a of fichas) expect(a).toHaveClass('min-h-alvo');
  });

  it('"experiência" leva à trajetória', () => {
    renderizar();
    digitar('experiência');
    expect(window.location.hash).toBe('#experiencia');
  });

  it('comando válido leva à seção e põe o foco nela', () => {
    renderizar();
    digitar('projetos');
    expect(window.location.hash).toBe('#projetos');
    expect(document.getElementById('projetos')).toHaveFocus();
  });

  it('comando inválido mostra ajuda em texto e não sai do lugar', () => {
    renderizar();
    digitar('xyz');
    expect(barra().getByRole('status')).toHaveTextContent(
      'Comando "xyz" não existe. Tente: projetos, sobre, stack, agora, experiência, contato, cv.',
    );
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
