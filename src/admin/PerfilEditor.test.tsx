import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import { enviarArquivo, salvarConteudo } from './api';
import PerfilEditor from './PerfilEditor';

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

const renderizar = () => render(<PerfilEditor inicial={conteudoFicticio} />);
const mudar = (rotulo: string, valor: string) => fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } });
const botao = (nome: string) => screen.getByRole('button', { name: nome });
const previa = () => within(screen.getByRole('region', { name: 'Prévia do site' }));

describe('aba Perfil (BL-17)', () => {
  it('tem os campos do perfil com rótulo visível, já preenchidos com o salvo', () => {
    renderizar();
    expect(screen.getByLabelText('Nome')).toHaveValue('Fulana de Tal');
    expect(screen.getByLabelText('Função')).toHaveValue('Engenheira de Testes');
    expect(screen.getByLabelText('Bio')).toBeInTheDocument();
    expect(screen.getByLabelText('Frase de destaque')).toHaveValue(conteudoFicticio.perfil.frase);
    expect(screen.getByLabelText('Cidade')).toHaveValue(conteudoFicticio.perfil.local);
    expect(screen.getByLabelText('Sobre')).toBeInTheDocument();
    expect(screen.getByLabelText('Telefone')).toBeInTheDocument();
    expect(screen.getByLabelText('Link do WhatsApp')).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
    expect(screen.getByLabelText('Usuário do Instagram')).toBeInTheDocument();
    expect(screen.getByLabelText('Link do Instagram')).toBeInTheDocument();
    expect(screen.getByLabelText('Trocar a foto')).toBeInTheDocument();
    expect(screen.getByLabelText('Trocar o CV (PDF)')).toBeInTheDocument();
  });

  it('salvar fica apagado sem alteração', () => {
    renderizar();
    expect(botao('Salvar')).toBeDisabled();
    expect(botao('Descartar')).toBeDisabled();
  });

  it('a prévia do site muda enquanto digita', () => {
    renderizar();
    mudar('Nome', 'Beltrana Prévia');
    expect(previa().getByRole('heading', { level: 1, name: /Beltrana Prévia/ })).toBeInTheDocument();
  });

  it('conta os caracteres da frase até 280', () => {
    renderizar();
    mudar('Bio', 'abc');
    expect(screen.getByText('3/280')).toBeInTheDocument();
  });

  it('nome vazio: erro em texto perto do campo, não salva e o foco vai para o primeiro erro', () => {
    renderizar();
    mudar('Telefone', '(11) 1111-1111');
    mudar('Nome', '');
    fireEvent.click(botao('Salvar'));
    expect(screen.getByLabelText('Nome')).toHaveAccessibleDescription('o nome não pode ficar vazio');
    expect(screen.getByLabelText('Nome')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Nome')).toHaveFocus();
    expect(salvar).not.toHaveBeenCalled();
  });

  it('o foco vai para o primeiro erro na ordem da tela, não para o último mexido', () => {
    renderizar();
    mudar('Link do WhatsApp', 'wa.me/123');
    mudar('Nome', '');
    fireEvent.click(botao('Salvar'));
    expect(screen.getByLabelText('Nome')).toHaveFocus();
    expect(screen.getByLabelText('Link do WhatsApp')).toHaveAccessibleDescription('o link precisa começar com https://');
  });

  it('salvar chama a API com o conteúdo inteiro editado e volta a ficar sem alteração', async () => {
    salvar.mockResolvedValue();
    renderizar();
    mudar('Nome', 'Nome Salvo');
    fireEvent.click(botao('Salvar'));
    await waitFor(() => expect(salvar).toHaveBeenCalledTimes(1));
    const enviado = salvar.mock.calls[0][0];
    expect(enviado.perfil.nome).toBe('Nome Salvo');
    expect(enviado.projetos).toEqual(conteudoFicticio.projetos);
    expect(await screen.findByRole('status')).toHaveTextContent('Salvo');
    expect(botao('Salvar')).toBeDisabled();
  });

  it('erro ao salvar: mostra o motivo e mantém a alteração', async () => {
    salvar.mockRejectedValue(new Error('acesso recusado: falta o cabeçalho'));
    renderizar();
    mudar('Nome', 'Nome Novo');
    fireEvent.click(botao('Salvar'));
    expect(await screen.findByRole('alert')).toHaveTextContent('acesso recusado: falta o cabeçalho');
    expect(screen.getByLabelText('Nome')).toHaveValue('Nome Novo');
    expect(botao('Salvar')).toBeEnabled();
  });

  it('descartar volta ao que está salvo', () => {
    renderizar();
    mudar('Nome', 'Alterado');
    fireEvent.click(botao('Descartar'));
    expect(screen.getByLabelText('Nome')).toHaveValue('Fulana de Tal');
    expect(botao('Salvar')).toBeDisabled();
  });

  it('trocar a foto envia o arquivo e põe o caminho devolvido no conteúdo', async () => {
    enviar.mockResolvedValue('/uploads/perfil/nova-foto.png');
    renderizar();
    const arquivo = new File([new Uint8Array([1])], 'nova foto.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Trocar a foto'), { target: { files: [arquivo] } });
    await waitFor(() => expect(enviar).toHaveBeenCalledWith('perfil', arquivo));
    expect(await screen.findByText('/uploads/perfil/nova-foto.png')).toBeInTheDocument();
    expect(botao('Salvar')).toBeEnabled();
  });

  it('foto recusada pela API mostra o motivo perto do campo', async () => {
    enviar.mockRejectedValue(new Error('envie uma imagem PNG, JPG ou WebP'));
    renderizar();
    fireEvent.change(screen.getByLabelText('Trocar a foto'), { target: { files: [new File(['x'], 'a.gif')] } });
    expect(await screen.findByText('envie uma imagem PNG, JPG ou WebP')).toBeInTheDocument();
    expect(botao('Salvar')).toBeDisabled();
  });

  it('salva só o perfil por cima do que está salvo agora (base), sem desfazer outra aba', async () => {
    salvar.mockResolvedValue();
    const base = structuredClone(conteudoFicticio);
    base.projetos[0].titulo = 'Salvo Pela Aba Projetos';
    render(<PerfilEditor inicial={conteudoFicticio} base={base} />);
    mudar('Nome', 'Nome Novo');
    fireEvent.click(botao('Salvar'));
    await waitFor(() => expect(salvar).toHaveBeenCalledTimes(1));
    expect(salvar.mock.calls[0][0].projetos[0].titulo).toBe('Salvo Pela Aba Projetos');
    expect(salvar.mock.calls[0][0].perfil.nome).toBe('Nome Novo');
    expect(await screen.findByRole('status')).toHaveTextContent('Salvo');
    expect(botao('Salvar')).toBeDisabled();
  });
});
