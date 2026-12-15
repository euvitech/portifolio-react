import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import { enviarArquivo, salvarConteudo } from './api';
import ProjetosEditor from './ProjetosEditor';

// A API local é simulada: nenhum teste grava no disco.
vi.mock('./api', async (original) => ({
  ...(await original<typeof import('./api')>()),
  salvarConteudo: vi.fn(),
  enviarArquivo: vi.fn(),
}));
const salvar = vi.mocked(salvarConteudo);
const enviar = vi.mocked(enviarArquivo);

beforeEach(() => {
  salvar.mockReset();
  enviar.mockReset();
});
afterEach(() => vi.clearAllMocks());

const renderizar = (inicial = conteudoFicticio) => render(<ProjetosEditor inicial={inicial} />);
const botao = (nome: string) => screen.getByRole('button', { name: nome });
const lista = () => within(screen.getByRole('list', { name: 'Projetos, na ordem do site' }));
const titulosNaLista = () =>
  lista()
    .getAllByRole('listitem')
    .map((item) => within(item).getByRole('heading').textContent);
const previa = () => within(screen.getByRole('region', { name: 'Prévia do site' }));

async function salvarE() {
  salvar.mockResolvedValue();
  fireEvent.click(botao('Salvar'));
  await waitFor(() => expect(salvar).toHaveBeenCalledTimes(1));
  return salvar.mock.calls[0][0];
}

describe('aba Projetos (BL-18)', () => {
  it('lista os projetos na ordem do site, com subir, descer, visibilidade e Editar', () => {
    renderizar();
    expect(titulosNaLista()).toEqual(['Projeto Beta Fictício', 'Projeto Alfa Fictício', 'Projeto Oculto Fictício']);
    expect(botao('Subir Projeto Alfa Fictício')).toBeEnabled();
    expect(botao('Descer Projeto Alfa Fictício')).toBeEnabled();
    expect(botao('Subir Projeto Beta Fictício')).toBeDisabled();
    expect(botao('Descer Projeto Oculto Fictício')).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'Mostrar Projeto Alfa Fictício no site' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Mostrar Projeto Oculto Fictício no site' })).not.toBeChecked();
    expect(botao('Editar Projeto Alfa Fictício')).toBeInTheDocument();
  });

  it('reordenar: descer muda a lista, a prévia e o que é salvo; o foco fica no projeto movido', async () => {
    renderizar();
    const descer = botao('Descer Projeto Beta Fictício');
    descer.focus();
    fireEvent.click(descer);
    expect(titulosNaLista()).toEqual(['Projeto Alfa Fictício', 'Projeto Beta Fictício', 'Projeto Oculto Fictício']);
    expect(botao('Descer Projeto Beta Fictício')).toHaveFocus();
    const titulosPrevia = previa()
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent);
    // Com a seção Agora ligada, o carrossel termina no card "Próximo projeto" (BL-67).
    expect(titulosPrevia).toEqual(['Projeto Alfa Fictício', 'Projeto Beta Fictício', expect.stringMatching(/^Próximo projeto/)]);
    const enviado = await salvarE();
    expect(enviado.projetos.map((p) => [p.id, p.ordem])).toEqual([
      ['projeto-a', 1],
      ['projeto-b', 2],
      ['projeto-oculto', 3],
    ]);
  });

  it('reordenar pelo teclado: chegando na ponta, o foco passa para o outro botão', () => {
    renderizar();
    const subir = botao('Subir Projeto Alfa Fictício');
    subir.focus();
    fireEvent.click(subir);
    expect(titulosNaLista()[0]).toBe('Projeto Alfa Fictício');
    expect(botao('Subir Projeto Alfa Fictício')).toBeDisabled();
    expect(botao('Descer Projeto Alfa Fictício')).toHaveFocus();
  });

  it('ocultar tira o projeto da prévia e é salvo como oculto', async () => {
    renderizar();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar Projeto Alfa Fictício no site' }));
    expect(previa().queryByText('Projeto Alfa Fictício')).not.toBeInTheDocument();
    const enviado = await salvarE();
    expect(enviado.projetos.find((p) => p.id === 'projeto-a')?.visivel).toBe(false);
  });

  it('avisa quando nenhum projeto está visível', () => {
    renderizar();
    expect(screen.queryByText(/Nenhum projeto visível/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar Projeto Alfa Fictício no site' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar Projeto Beta Fictício no site' }));
    expect(screen.getByText(/Nenhum projeto visível/)).toBeInTheDocument();
  });

  it('Editar abre o editor com título, categoria, link e capa', () => {
    renderizar();
    fireEvent.click(botao('Editar Projeto Alfa Fictício'));
    const editor = within(screen.getByRole('group', { name: 'Editar Projeto Alfa Fictício' }));
    expect(editor.getByLabelText('Título')).toHaveValue('Projeto Alfa Fictício');
    expect(editor.getByLabelText('Categoria')).toHaveValue('web');
    expect(editor.getByLabelText('Link do projeto')).toHaveValue('https://exemplo.com/alfa');
    expect(editor.getByLabelText('Trocar a capa')).toBeInTheDocument();
    expect(editor.getByText('/uploads/projetos/alfa.jpg')).toBeInTheDocument();
  });

  it('editar o título e a categoria muda a lista e o que é salvo', async () => {
    renderizar();
    fireEvent.click(botao('Editar Projeto Alfa Fictício'));
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Alfa Renomeado' } });
    fireEvent.change(screen.getByLabelText('Categoria'), { target: { value: 'design' } });
    expect(titulosNaLista()).toContain('Alfa Renomeado');
    const enviado = await salvarE();
    expect(enviado.projetos.find((p) => p.id === 'projeto-a')).toMatchObject({ titulo: 'Alfa Renomeado', categoria: 'design' });
  });

  it('link sem https://: erro perto do campo, não salva e o foco vai para o link', () => {
    renderizar();
    fireEvent.click(botao('Editar Projeto Alfa Fictício'));
    const link = screen.getByLabelText('Link do projeto');
    fireEvent.change(link, { target: { value: 'http://exemplo.com/alfa' } });
    expect(screen.getByText('o link precisa começar com https://')).toBeInTheDocument();
    expect(link).toHaveAttribute('aria-invalid', 'true');
    fireEvent.click(botao('Salvar'));
    expect(salvar).not.toHaveBeenCalled();
    expect(link).toHaveFocus();
  });

  it('upload de capa recusado mostra o motivo perto do campo e não muda a capa', async () => {
    enviar.mockRejectedValue(new Error('o arquivo tem 9,5 MB; o limite é 8 MB'));
    renderizar();
    fireEvent.click(botao('Editar Projeto Alfa Fictício'));
    const capa = screen.getByLabelText('Trocar a capa');
    fireEvent.change(capa, { target: { files: [new File(['x'], 'grande.png', { type: 'image/png' })] } });
    expect(await screen.findByText('o arquivo tem 9,5 MB; o limite é 8 MB')).toBeInTheDocument();
    expect(capa).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('/uploads/projetos/alfa.jpg')).toBeInTheDocument();
    expect(botao('Salvar')).toBeDisabled();
  });

  it('upload de capa aceito põe o caminho devolvido no projeto', async () => {
    enviar.mockResolvedValue('/uploads/projetos/nova-capa.png');
    renderizar();
    fireEvent.click(botao('Editar Projeto Alfa Fictício'));
    const arquivo = new File([new Uint8Array([1])], 'nova capa.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Trocar a capa'), { target: { files: [arquivo] } });
    await waitFor(() => expect(enviar).toHaveBeenCalledWith('projetos', arquivo));
    expect(await screen.findByText('/uploads/projetos/nova-capa.png')).toBeInTheDocument();
    const enviado = await salvarE();
    expect(enviado.projetos.find((p) => p.id === 'projeto-a')?.capa).toBe('/uploads/projetos/nova-capa.png');
  });

  it('+ Novo projeto cria um rascunho no fim da lista, já aberto no editor com o foco no título', () => {
    renderizar();
    fireEvent.click(botao('+ Novo projeto'));
    expect(titulosNaLista().at(-1)).toBe('Novo projeto');
    const titulo = within(screen.getByRole('group', { name: 'Editar Novo projeto' })).getByLabelText('Título');
    expect(titulo).toHaveValue('Novo projeto');
    expect(titulo).toHaveFocus();
    expect(screen.getByRole('checkbox', { name: 'Mostrar Novo projeto no site' })).not.toBeChecked();
  });

  it('o rascunho novo só salva com link e capa', async () => {
    renderizar();
    fireEvent.click(botao('+ Novo projeto'));
    fireEvent.click(botao('Salvar'));
    expect(salvar).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Link do projeto')).toHaveFocus();
    expect(screen.getByText('o link precisa começar com https://')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Link do projeto'), { target: { value: 'https://exemplo.com/novo' } });
    enviar.mockResolvedValue('/uploads/projetos/novo.png');
    fireEvent.change(screen.getByLabelText('Trocar a capa'), {
      target: { files: [new File(['x'], 'novo.png', { type: 'image/png' })] },
    });
    await screen.findByText('/uploads/projetos/novo.png');
    const enviado = await salvarE();
    expect(enviado.projetos.at(-1)).toMatchObject({ id: 'novo-projeto', link: 'https://exemplo.com/novo', ordem: 4 });
  });

  it('descartar volta ao que está salvo e fecha o rascunho que não existe mais', () => {
    renderizar();
    fireEvent.click(botao('+ Novo projeto'));
    fireEvent.click(botao('Descartar'));
    expect(titulosNaLista()).toHaveLength(3);
    expect(screen.queryByRole('group', { name: /Editar/ })).not.toBeInTheDocument();
    expect(botao('Salvar')).toBeDisabled();
  });

  it('salva só os projetos por cima do que está salvo agora (base)', async () => {
    const base = structuredClone(conteudoFicticio);
    base.perfil.nome = 'Nome Salvo Pela Aba Perfil';
    render(<ProjetosEditor inicial={conteudoFicticio} base={base} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar Projeto Alfa Fictício no site' }));
    const enviado = await salvarE();
    expect(enviado.perfil.nome).toBe('Nome Salvo Pela Aba Perfil');
    expect(await screen.findByText(/^Salvo em src\/content\/portfolio\.json/)).toBeInTheDocument();
    expect(botao('Salvar')).toBeDisabled();
  });

  it('erro ao salvar mostra o motivo e mantém a alteração', async () => {
    salvar.mockRejectedValue(new Error('disco cheio'));
    renderizar();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar Projeto Alfa Fictício no site' }));
    fireEvent.click(botao('Salvar'));
    expect(await screen.findByRole('alert')).toHaveTextContent('disco cheio');
    expect(screen.getByRole('checkbox', { name: 'Mostrar Projeto Alfa Fictício no site' })).not.toBeChecked();
  });
});
