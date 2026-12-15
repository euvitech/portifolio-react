import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { ConteudoProvider } from '../../content/conteudo';
import type { Conteudo } from '../../content/schema';
import { conteudoFicticio } from '../../test/conteudo-ficticio';

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.tema;
});

const renderizar = (alterar: (c: Conteudo) => void = () => {}) => {
  const conteudo = structuredClone(conteudoFicticio);
  alterar(conteudo);
  return render(
    <ConteudoProvider conteudo={conteudo}>
      <App />
    </ConteudoProvider>,
  );
};

const nav = () => screen.getByRole('navigation', { name: 'Principal' });

describe('navegação fixa', () => {
  it('tem um link para cada seção ligada e o botão Baixar CV', () => {
    renderizar();
    const links = within(nav())
      .getAllByRole('link')
      .map((a) => [a.textContent?.trim(), a.getAttribute('href')]);
    expect(links).toEqual(
      expect.arrayContaining([
        ['Sobre', '#about'],
        ['Habilidades', '#skills'],
        ['Serviços', '#services'],
        ['Trajetória', '#qualification'],
        ['Projetos', '#portfolio'],
        ['Contato', '#contact'],
      ]),
    );
    const cv = within(nav()).getByRole('link', { name: 'Baixar CV' });
    expect(cv).toHaveAttribute('href', '/uploads/cv/cv-ficticio.pdf');
    expect(cv).toHaveAttribute('download');
  });

  it('seção desligada no conteúdo não aparece na nav nem na página', () => {
    const { container } = renderizar((c) => {
      c.aparencia.secoes.projetos = false;
      c.aparencia.secoes.servicos = false;
    });
    expect(within(nav()).queryByRole('link', { name: 'Projetos' })).toBeNull();
    expect(within(nav()).queryByRole('link', { name: 'Serviços' })).toBeNull();
    expect(container.querySelector('#portfolio')).toBeNull();
    expect(container.querySelector('#services')).toBeNull();
    expect(container.querySelector('#about')).not.toBeNull();
  });

  it('o logo leva ao início', () => {
    renderizar();
    expect(within(nav()).getByRole('link', { name: /início/i })).toHaveAttribute('href', '#home');
  });

  it('o menu antigo (abrir e fechar no celular) saiu', () => {
    const { container } = renderizar();
    expect(container.querySelector('.nav__toggle, .nav__close')).toBeNull();
  });
});

describe('tema claro e escuro', () => {
  const botao = () => screen.getByRole('button', { name: 'Tema escuro' });

  it('começa no padrão do conteúdo e alterna pelo botão, guardando a escolha', () => {
    renderizar();
    expect(document.documentElement.dataset.tema).toBe('claro');
    expect(botao()).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(botao());
    expect(document.documentElement.dataset.tema).toBe('escuro');
    expect(botao()).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('tema')).toBe('escuro');

    fireEvent.click(botao());
    expect(document.documentElement.dataset.tema).toBe('claro');
    expect(localStorage.getItem('tema')).toBe('claro');
  });

  it('a escolha guardada vence o padrão do conteúdo', () => {
    localStorage.setItem('tema', 'escuro');
    renderizar();
    expect(document.documentElement.dataset.tema).toBe('escuro');
    expect(botao()).toHaveAttribute('aria-pressed', 'true');
  });

  it('padrão escuro no conteúdo', () => {
    renderizar((c) => (c.aparencia.temaPadrao = 'escuro'));
    expect(document.documentElement.dataset.tema).toBe('escuro');
  });
});

describe('pular para o conteúdo', () => {
  it('é o primeiro link da página e leva ao <main id="conteudo">', () => {
    const { container } = renderizar();
    const primeiro = container.querySelector('a');
    expect(primeiro).toHaveTextContent('Pular para o conteúdo');
    expect(primeiro).toHaveAttribute('href', '#conteudo');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'conteudo');
  });

  it('fica escondido até receber foco (sr-only + focus:not-sr-only)', () => {
    renderizar();
    const link = screen.getByRole('link', { name: 'Pular para o conteúdo' });
    expect(link.className).toMatch(/\bsr-only\b/);
    expect(link.className).toMatch(/\bfocus:not-sr-only\b/);
  });
});

describe('rodapé', () => {
  it('tem as redes do conteúdo, sem href vazio, o ano e voltar ao topo', () => {
    renderizar();
    const rodape = screen.getByRole('contentinfo');
    const hrefs = within(rodape)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(
      expect.arrayContaining(['https://github.com/fulana-ficticia', 'https://linkedin.com/in/fulana-ficticia', '#home']),
    );
    expect(hrefs.every((h) => h && h.trim() !== '')).toBe(true);
    expect(rodape).toHaveTextContent(String(new Date().getFullYear()));
    expect(rodape).toHaveTextContent('Fulana de Tal');
    expect(within(rodape).getByRole('link', { name: /voltar ao topo/i })).toBeInTheDocument();
  });

  it('links externos avisam que abrem em nova aba', () => {
    renderizar();
    const github = within(screen.getByRole('contentinfo')).getByRole('link', { name: /GitHub/ });
    expect(github).toHaveAttribute('target', '_blank');
    expect(github).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(github).toHaveAccessibleName(/abre em nova aba/);
  });
});
