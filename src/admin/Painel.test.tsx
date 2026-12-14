import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import Painel from './Painel';

/* Casca do painel (BL-16). As abas de edição chegam nas BLs 17 a 20. */

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Painel', () => {
  it('mostra que está carregando e depois a aba Perfil com o conteúdo lido do disco', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify(conteudoFicticio), { status: 200 })),
    );
    render(<Painel />);
    expect(screen.getByRole('heading', { level: 1, name: 'Painel do portfólio' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando o conteúdo…');
    // Carregado, o painel abre a aba Perfil com o conteúdo do disco (BL-17).
    expect(await screen.findByLabelText('Nome')).toHaveValue('Fulana de Tal');
    expect(screen.getByText(/só existe na sua máquina/)).toBeInTheDocument();
  });

  it('mostra o erro em texto quando a API falha', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 404 })));
    render(<Painel />);
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Não foi possível carregar o conteúdo');
    expect(alerta).toHaveTextContent('npm run admin');
  });

  it('tem link de volta para o site', () => {
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(new Promise(() => {})));
    render(<Painel />);
    expect(screen.getByRole('link', { name: 'Ver o site' })).toHaveAttribute('href', '/');
  });
});
