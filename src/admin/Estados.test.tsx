import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import Painel from './Painel';

/* Estados do painel (BL-20): carregando, erro de leitura com tentar de novo, salvo, erro ao salvar e sair sem salvar. */

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const ok = (corpo: unknown) => new Response(JSON.stringify(corpo), { status: 200 });
const falha = (status: number, erro: string) => new Response(JSON.stringify({ erro }), { status });

async function abrir(...respostas: Response[]) {
  const fetch = vi.fn();
  for (const r of respostas) fetch.mockResolvedValueOnce(r);
  vi.stubGlobal('fetch', fetch);
  render(<Painel />);
  return fetch;
}

// O nome da aba ganha ", com alterações não salvas" quando há pendência; o painel leva o nome da aba.
const perfil = () => within(screen.getByRole('tabpanel', { name: /^Perfil/ }));
const nomeCarregado = async () => within(await screen.findByRole('tabpanel', { name: /^Perfil/ })).getByLabelText('Nome');

describe('painel: ler o conteúdo (BL-20)', () => {
  it('erro de leitura tem "Tentar de novo", que lê outra vez e abre o painel', async () => {
    const fetch = await abrir(falha(500, 'o disco não respondeu'), ok(conteudoFicticio));
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('o disco não respondeu');
    fireEvent.click(within(alerta).getByRole('button', { name: 'Tentar de novo' }));
    expect(screen.getByRole('status')).toHaveTextContent('Carregando o conteúdo…');
    expect(await nomeCarregado()).toHaveValue('Fulana de Tal');
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('painel: salvar (BL-20)', () => {
  it('erro ao salvar: diz o motivo e mantém as alterações', async () => {
    await abrir(ok(conteudoFicticio), falha(500, 'disco cheio'));
    fireEvent.change(await nomeCarregado(), { target: { value: 'Nome Novo' } });
    fireEvent.click(perfil().getByRole('button', { name: 'Salvar' }));
    const alerta = await perfil().findByRole('alert');
    expect(alerta).toHaveTextContent('disco cheio');
    expect(alerta).toHaveTextContent('Suas alterações continuam aqui');
    expect(perfil().getByLabelText('Nome')).toHaveValue('Nome Novo');
    expect(perfil().getByRole('button', { name: 'Salvar' })).toBeEnabled();
  });

  it('salvo: avisa que o portfolio.json foi atualizado e que publicar é com git push', async () => {
    await abrir(ok(conteudoFicticio), ok({ ok: true }));
    fireEvent.change(await nomeCarregado(), { target: { value: 'Nome Novo' } });
    fireEvent.click(perfil().getByRole('button', { name: 'Salvar' }));
    const aviso = await perfil().findByText(/^Salvo em src\/content\/portfolio\.json/);
    expect(aviso).toHaveTextContent('git push');
  });
});

describe('painel: alteração pendente (BL-20)', () => {
  it('a aba com alteração não salva fica marcada, e a marca some ao descartar', async () => {
    await abrir(ok(conteudoFicticio));
    fireEvent.change(await nomeCarregado(), { target: { value: 'Nome Novo' } });
    expect(screen.getByRole('tab', { name: 'Perfil, com alterações não salvas' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Projetos' })).toBeInTheDocument();
    fireEvent.click(perfil().getByRole('button', { name: 'Descartar' }));
    expect(screen.getByRole('tab', { name: 'Perfil' })).toBeInTheDocument();
  });

  it('trocar de aba com alteração pendente pergunta antes; cancelar fica na aba', async () => {
    await abrir(ok(conteudoFicticio));
    fireEvent.change(await nomeCarregado(), { target: { value: 'Nome Novo' } });
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    fireEvent.click(screen.getByRole('tab', { name: 'Projetos' }));
    expect(confirmar).toHaveBeenCalledWith(
      'A aba Perfil tem alterações não salvas. Elas continuam guardadas aqui enquanto o painel estiver aberto. Trocar de aba mesmo assim?',
    );
    expect(screen.getByRole('tab', { name: /^Perfil/ })).toHaveAttribute('aria-selected', 'true');
    confirmar.mockReturnValue(true);
    fireEvent.click(screen.getByRole('tab', { name: 'Projetos' }));
    expect(screen.getByRole('tab', { name: 'Projetos' })).toHaveAttribute('aria-selected', 'true');
    // O rascunho não se perde ao trocar de aba.
    fireEvent.click(screen.getByRole('tab', { name: /^Perfil/ }));
    expect(perfil().getByLabelText('Nome')).toHaveValue('Nome Novo');
  });

  it('sem alteração, trocar de aba não pergunta nada', async () => {
    await abrir(ok(conteudoFicticio));
    await nomeCarregado();
    const confirmar = vi.spyOn(window, 'confirm');
    fireEvent.click(screen.getByRole('tab', { name: 'Projetos' }));
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('sair da página (fechar, recarregar) com alteração pendente pede confirmação do navegador', async () => {
    await abrir(ok(conteudoFicticio));
    const nome = await nomeCarregado();
    const semAlteracao = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(semAlteracao);
    expect(semAlteracao.defaultPrevented).toBe(false);

    fireEvent.change(nome, { target: { value: 'Nome Novo' } });
    const comAlteracao = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(comAlteracao);
    expect(comAlteracao.defaultPrevented).toBe(true);
  });

  it('"Ver o site" com alteração pendente pergunta antes; cancelar não sai', async () => {
    await abrir(ok(conteudoFicticio));
    fireEvent.change(await nomeCarregado(), { target: { value: 'Nome Novo' } });
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const link = screen.getByRole('link', { name: 'Ver o site' });
    const clique = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(clique);
    expect(clique.defaultPrevented).toBe(true);
  });

  it('depois de salvar, não há mais pendência', async () => {
    await abrir(ok(conteudoFicticio), ok({ ok: true }));
    fireEvent.change(await nomeCarregado(), { target: { value: 'Nome Novo' } });
    fireEvent.click(perfil().getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(screen.getByRole('tab', { name: 'Perfil' })).toBeInTheDocument());
    const saida = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(saida);
    expect(saida.defaultPrevented).toBe(false);
  });
});
