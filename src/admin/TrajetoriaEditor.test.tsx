import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import { salvarConteudo } from './api';
import TrajetoriaEditor from './TrajetoriaEditor';

// A API local é simulada: nenhum teste grava no disco.
vi.mock('./api', async (original) => ({ ...(await original<typeof import('./api')>()), salvarConteudo: vi.fn() }));
const salvar = vi.mocked(salvarConteudo);

beforeEach(() => salvar.mockReset());
afterEach(() => vi.clearAllMocks());

const renderizar = () => render(<TrajetoriaEditor inicial={conteudoFicticio} />);
const botao = (nome: string) => screen.getByRole('button', { name: nome });
const experiencias = () => within(screen.getByRole('list', { name: 'Experiências, da mais recente para a mais antiga' }));
const cargosNaLista = () =>
  experiencias()
    .getAllByRole('listitem')
    .map((item) => within(item).getByRole('heading').textContent);
const previa = () => within(screen.getByRole('region', { name: 'Prévia do site' }));
const editor = () => within(screen.getByRole('group', { name: /^Editar experiência/ }));

async function salvarE() {
  salvar.mockResolvedValue();
  fireEvent.click(botao('Salvar'));
  await waitFor(() => expect(salvar).toHaveBeenCalledTimes(1));
  return salvar.mock.calls[0][0];
}

describe('aba Trajetória: experiências (BL-19)', () => {
  it('lista na ordem do site (pelo início, a mais recente primeiro), com Editar e Remover', () => {
    renderizar();
    expect(cargosNaLista()).toEqual(['Cargo Fictício', 'Curso Fictício']);
    expect(botao('Editar Cargo Fictício')).toBeInTheDocument();
    expect(botao('Remover Curso Fictício')).toBeInTheDocument();
  });

  it('editar o cargo muda a lista, a prévia e o que é salvo', async () => {
    renderizar();
    fireEvent.click(botao('Editar Cargo Fictício'));
    fireEvent.change(editor().getByLabelText('Cargo ou curso'), { target: { value: 'Cargo Novo' } });
    expect(cargosNaLista()).toContain('Cargo Novo');
    expect(previa().getByText('Cargo Novo')).toBeInTheDocument();
    const enviado = await salvarE();
    expect(enviado.experiencias.find((e) => e.instituicao === 'Empresa Exemplo')?.cargo).toBe('Cargo Novo');
  });

  it('ordenar: mudar o início reposiciona a experiência na lista e na prévia', () => {
    renderizar();
    fireEvent.click(botao('Editar Curso Fictício'));
    fireEvent.change(editor().getByLabelText('Início (AAAA ou AAAA-MM)'), { target: { value: '2023-02' } });
    expect(cargosNaLista()).toEqual(['Curso Fictício', 'Cargo Fictício']);
  });

  it('início inválido: erro em texto perto do campo e não salva', () => {
    renderizar();
    fireEvent.click(botao('Editar Cargo Fictício'));
    const inicio = editor().getByLabelText('Início (AAAA ou AAAA-MM)');
    fireEvent.change(inicio, { target: { value: '10/2021' } });
    expect(screen.getByText('o início deve ser AAAA ou AAAA-MM, como 2021-10')).toBeInTheDocument();
    fireEvent.click(botao('Salvar'));
    expect(salvar).not.toHaveBeenCalled();
    expect(inicio).toHaveFocus();
  });

  it('+ Nova experiência cria um rascunho aberto no editor, com o foco no cargo', () => {
    renderizar();
    fireEvent.click(botao('+ Nova experiência'));
    const cargo = editor().getByLabelText('Cargo ou curso');
    expect(cargo).toHaveFocus();
    expect(editor().getByLabelText('Tipo')).toHaveValue('trabalho');
    expect(cargosNaLista()).toHaveLength(3);
  });

  it('a experiência nova só salva preenchida', async () => {
    renderizar();
    fireEvent.click(botao('+ Nova experiência'));
    fireEvent.click(botao('Salvar'));
    expect(salvar).not.toHaveBeenCalled();
    expect(editor().getByLabelText('Cargo ou curso')).toHaveFocus();
    fireEvent.change(editor().getByLabelText('Cargo ou curso'), { target: { value: 'Estágio Fictício' } });
    fireEvent.change(editor().getByLabelText('Empresa ou instituição'), { target: { value: 'Lugar Exemplo' } });
    fireEvent.change(editor().getByLabelText('Período (como aparece no site)'), { target: { value: '2024 - Atual' } });
    fireEvent.change(editor().getByLabelText('Início (AAAA ou AAAA-MM)'), { target: { value: '2024' } });
    fireEvent.change(editor().getByLabelText('Tipo'), { target: { value: 'educacao' } });
    const enviado = await salvarE();
    expect(enviado.experiencias).toContainEqual({
      tipo: 'educacao',
      cargo: 'Estágio Fictício',
      instituicao: 'Lugar Exemplo',
      periodo: '2024 - Atual',
      inicio: '2024',
    });
  });

  it('remover tira da lista, da prévia e do que é salvo', async () => {
    renderizar();
    fireEvent.click(botao('Remover Curso Fictício'));
    expect(cargosNaLista()).toEqual(['Cargo Fictício']);
    expect(previa().queryByText('Curso Fictício')).not.toBeInTheDocument();
    const enviado = await salvarE();
    expect(enviado.experiencias.map((e) => e.cargo)).toEqual(['Cargo Fictício']);
  });

  it('descartar volta ao que está salvo', () => {
    renderizar();
    fireEvent.click(botao('Remover Curso Fictício'));
    fireEvent.click(botao('Descartar'));
    expect(cargosNaLista()).toEqual(['Cargo Fictício', 'Curso Fictício']);
    expect(botao('Salvar')).toBeDisabled();
  });
});

describe('aba Trajetória: habilidades (BL-19)', () => {
  const grupo = () => within(screen.getByRole('group', { name: 'Grupo Grupo Fictício' }));

  it('edita o nome e o nível de uma habilidade, e a prévia acompanha', async () => {
    renderizar();
    fireEvent.change(grupo().getByLabelText('Habilidade 1'), { target: { value: 'Ferramenta Y' } });
    fireEvent.change(grupo().getByLabelText('Nível da habilidade 1'), { target: { value: 'Básico' } });
    expect(previa().getByText('Ferramenta Y')).toBeInTheDocument();
    const enviado = await salvarE();
    expect(enviado.habilidades[0].itens[0]).toEqual({ nome: 'Ferramenta Y', nivel: 'Básico' });
  });

  it('adiciona e remove habilidade no grupo', async () => {
    renderizar();
    fireEvent.click(grupo().getByRole('button', { name: '+ Habilidade em Grupo Fictício' }));
    expect(grupo().getByLabelText('Habilidade 2')).toHaveFocus();
    fireEvent.change(grupo().getByLabelText('Habilidade 2'), { target: { value: 'Ferramenta Z' } });
    fireEvent.click(grupo().getByRole('button', { name: 'Remover Ferramenta X' }));
    const enviado = await salvarE();
    expect(enviado.habilidades[0].itens).toEqual([{ nome: 'Ferramenta Z', nivel: 'Básico' }]);
  });

  it('habilidade sem nome: erro em texto e não salva', () => {
    renderizar();
    fireEvent.change(grupo().getByLabelText('Habilidade 1'), { target: { value: '' } });
    fireEvent.click(botao('Salvar'));
    expect(salvar).not.toHaveBeenCalled();
    expect(grupo().getByText('o nome não pode ficar vazio')).toBeInTheDocument();
    expect(grupo().getByLabelText('Habilidade 1')).toHaveFocus();
  });
});

describe('aba Trajetória: salvar (BL-19)', () => {
  it('salva só experiências e habilidades por cima do que está salvo agora (base)', async () => {
    const base = structuredClone(conteudoFicticio);
    base.perfil.nome = 'Nome Salvo Por Outra Aba';
    render(<TrajetoriaEditor inicial={conteudoFicticio} base={base} />);
    fireEvent.click(botao('Remover Curso Fictício'));
    const enviado = await salvarE();
    expect(enviado.perfil.nome).toBe('Nome Salvo Por Outra Aba');
    expect(await screen.findByText(/^Salvo em src\/content\/portfolio\.json/)).toBeInTheDocument();
    expect(botao('Salvar')).toBeDisabled();
  });
});
