import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Raiz, { ehRotaDoSite } from './Raiz';
import { ConteudoProvider } from './content/conteudo';
import { conteudoFicticio } from './test/conteudo-ficticio';

/* O site tem uma página só; qualquer outro endereço mostra a 404 com caminho de volta (BL-15). */

const renderizar = (caminho: string) =>
  render(
    <ConteudoProvider conteudo={conteudoFicticio}>
      <Raiz caminho={caminho} />
    </ConteudoProvider>,
  );

describe('ehRotaDoSite', () => {
  it('aceita só o início', () => {
    for (const caminho of ['/', '', '/index.html']) expect(ehRotaDoSite(caminho), caminho).toBe(true);
  });

  it('recusa qualquer outro endereço, inclusive os do painel', () => {
    for (const caminho of ['/admin', '/admin/', '/api/admin/conteudo', '/projetos', '/index.htm', '//']) {
      expect(ehRotaDoSite(caminho), caminho).toBe(false);
    }
  });
});

describe('Raiz', () => {
  it('no início mostra o site', () => {
    renderizar('/');
    expect(screen.getByRole('heading', { level: 1, name: /Fulana de Tal/ })).toBeInTheDocument();
    expect(screen.queryByText('Página não encontrada')).not.toBeInTheDocument();
  });

  it('rota inexistente mostra a 404 com o endereço e o caminho de volta ao início', () => {
    renderizar('/nao-existe');
    expect(screen.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument();
    expect(screen.getByText('/nao-existe')).toBeInTheDocument();
    const voltar = screen.getByRole('link', { name: 'Voltar ao início' });
    expect(voltar).toHaveAttribute('href', '/');
    expect(document.title).toBe('Página não encontrada · Fulana de Tal');
  });

  it('/admin no site publicado é a 404, sem nada do painel', () => {
    renderizar('/admin');
    expect(screen.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument();
    expect(screen.queryByText(/Painel/)).not.toBeInTheDocument();
  });
});
