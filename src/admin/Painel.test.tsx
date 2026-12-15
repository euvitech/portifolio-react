import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import Painel from './Painel';

/* Casca do painel (BL-16). As abas de edição chegam nas BLs 17 a 20. */

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Painel', () => {
  it('mostra que está carregando e depois a aba Perfil com o conteúdo lido do disco', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(conteudoFicticio), { status: 200 })));
    render(<Painel />);
    expect(screen.getByRole('heading', { level: 1, name: 'Painel do portfólio' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando o conteúdo…');
    // Carregado, o painel abre a aba Perfil com o conteúdo do disco (BL-17).
    // A prévia da aba Aparência tem o formulário de contato (também com "Nome"): procura na aba Perfil.
    const perfil = within(await screen.findByRole('tabpanel', { name: 'Perfil' }));
    expect(perfil.getByLabelText('Nome')).toHaveValue('Fulana de Tal');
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

  it('tem abas Perfil e Projetos; trocar de aba não perde o que foi digitado', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(conteudoFicticio), { status: 200 })));
    render(<Painel />);
    const abaPerfil = await screen.findByRole('tab', { name: 'Perfil' });
    const abaProjetos = screen.getByRole('tab', { name: 'Projetos' });
    expect(abaPerfil).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'Perfil' })).toBeVisible();

    const perfil = within(screen.getByRole('tabpanel', { name: 'Perfil' }));
    fireEvent.change(perfil.getByLabelText('Nome'), { target: { value: 'Digitado Antes' } });
    // Com alteração pendente, trocar de aba pergunta antes (BL-20); aqui a resposta é sim.
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(abaProjetos);
    expect(confirmar).toHaveBeenCalledTimes(1);
    confirmar.mockRestore();
    expect(abaProjetos).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'Projetos' })).toBeVisible();
    expect(screen.getByRole('list', { name: 'Projetos, na ordem do site' })).toBeVisible();

    fireEvent.click(abaPerfil);
    expect(perfil.getByLabelText('Nome')).toHaveValue('Digitado Antes');
  });

  it('as abas andam com as setas do teclado', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(conteudoFicticio), { status: 200 })));
    render(<Painel />);
    const abaPerfil = await screen.findByRole('tab', { name: 'Perfil' });
    expect(abaPerfil).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Projetos' })).toHaveAttribute('tabindex', '-1');
    abaPerfil.focus();
    fireEvent.keyDown(abaPerfil, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Projetos' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Projetos' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Projetos' }), { key: 'ArrowLeft' });
    expect(abaPerfil).toHaveFocus();
    // Da primeira, a seta para a esquerda vai para a última (BL-19: são quatro abas).
    fireEvent.keyDown(abaPerfil, { key: 'ArrowLeft' });
    expect(screen.getByRole('tab', { name: 'Aparência' })).toHaveFocus();
  });

  it('salvar uma aba depois da outra guarda as duas mudanças', async () => {
    const fetch = vi
      .fn()
      .mockImplementation(async (_url: string, init?: RequestInit) =>
        init?.method === 'PUT'
          ? new Response(JSON.stringify({ ok: true }), { status: 200 })
          : new Response(JSON.stringify(conteudoFicticio), { status: 200 }),
      );
    vi.stubGlobal('fetch', fetch);
    render(<Painel />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Projetos' }));
    const projetos = within(screen.getByRole('tabpanel', { name: 'Projetos' }));
    fireEvent.click(projetos.getByRole('checkbox', { name: 'Mostrar Projeto Alfa Fictício no site' }));
    fireEvent.click(projetos.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));

    fireEvent.click(screen.getByRole('tab', { name: 'Perfil' }));
    const perfil = within(screen.getByRole('tabpanel', { name: 'Perfil' }));
    fireEvent.change(perfil.getByLabelText('Nome'), { target: { value: 'Nome Depois' } });
    fireEvent.click(perfil.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));

    const ultimo = JSON.parse(fetch.mock.calls[2][1].body as string);
    expect(ultimo.perfil.nome).toBe('Nome Depois');
    expect(ultimo.projetos.find((p: { id: string }) => p.id === 'projeto-a').visivel).toBe(false);
  });

  it('tem as quatro abas: Perfil, Projetos, Trajetória e Aparência (BL-19)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(conteudoFicticio), { status: 200 })));
    render(<Painel />);
    await screen.findByRole('tab', { name: 'Perfil' });
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Perfil', 'Projetos', 'Trajetória', 'Aparência']);
    fireEvent.click(screen.getByRole('tab', { name: 'Trajetória' }));
    expect(screen.getByRole('tabpanel', { name: 'Trajetória' })).toBeVisible();
    fireEvent.click(screen.getByRole('tab', { name: 'Aparência' }));
    expect(screen.getByRole('radiogroup', { name: 'Tema padrão' })).toBeVisible();
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Aparência' }), { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Perfil' })).toHaveFocus();
  });
});
