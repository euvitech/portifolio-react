import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import { salvarConteudo } from './api';
import AparenciaEditor from './AparenciaEditor';

// A API local é simulada: nenhum teste grava no disco.
vi.mock('./api', async (original) => ({ ...(await original<typeof import('./api')>()), salvarConteudo: vi.fn() }));
const salvar = vi.mocked(salvarConteudo);

beforeEach(() => salvar.mockReset());
afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

function aparelhoEscuro(escuro: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((consulta: string) => ({
      matches: escuro && consulta.includes('prefers-color-scheme: dark'),
      media: consulta,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

const renderizar = () => render(<AparenciaEditor inicial={conteudoFicticio} />);
const botao = (nome: string) => screen.getByRole('button', { name: nome });
const previa = () => screen.getByRole('region', { name: 'Prévia do site' });
const temaDaPrevia = () => previa().querySelector('[data-tema]')?.getAttribute('data-tema');

async function salvarE() {
  salvar.mockResolvedValue();
  fireEvent.click(botao('Salvar'));
  await waitFor(() => expect(salvar).toHaveBeenCalledTimes(1));
  return salvar.mock.calls[0][0];
}

describe('aba Aparência: tema padrão (BL-19)', () => {
  it('mostra o tema salvo e as três opções', () => {
    renderizar();
    const tema = within(screen.getByRole('radiogroup', { name: 'Tema padrão' }));
    expect(tema.getByRole('radio', { name: 'Claro' })).toBeChecked();
    expect(tema.getByRole('radio', { name: 'Escuro' })).not.toBeChecked();
    expect(tema.getByRole('radio', { name: 'Seguir o aparelho' })).not.toBeChecked();
  });

  it('escuro: a prévia fica escura e o escuro é salvo', async () => {
    renderizar();
    fireEvent.click(screen.getByRole('radio', { name: 'Escuro' }));
    expect(temaDaPrevia()).toBe('escuro');
    expect((await salvarE()).aparencia.temaPadrao).toBe('escuro');
  });

  it('seguir o aparelho: a prévia usa o tema do aparelho e salva "sistema"', async () => {
    aparelhoEscuro(true);
    renderizar();
    fireEvent.click(screen.getByRole('radio', { name: 'Seguir o aparelho' }));
    expect(temaDaPrevia()).toBe('escuro');
    expect((await salvarE()).aparencia.temaPadrao).toBe('sistema');
  });

  it('claro de novo: volta a não ter alteração', () => {
    renderizar();
    fireEvent.click(screen.getByRole('radio', { name: 'Escuro' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Claro' }));
    expect(temaDaPrevia()).toBe('claro');
    expect(botao('Salvar')).toBeDisabled();
  });
});

describe('aba Aparência: seções (BL-19)', () => {
  const SECOES = [
    ['Sobre', 'sobre', 'about'],
    ['Habilidades', 'habilidades', 'skills'],
    ['Serviços', 'servicos', 'services'],
    ['Trajetória', 'trajetoria', 'qualification'],
    ['Projetos', 'projetos', 'portfolio'],
    ['Contato', 'contato', 'contact'],
  ] as const;

  for (const [rotulo, chave, ancora] of SECOES) {
    it(`desligar "${rotulo}" tira a seção da prévia e salva ${chave}: false`, async () => {
      renderizar();
      const chaveDaSecao = screen.getByRole('checkbox', { name: `Mostrar a seção ${rotulo}` });
      expect(chaveDaSecao).toBeChecked();
      expect(previa().querySelector(`#${ancora}`)).not.toBeNull();
      fireEvent.click(chaveDaSecao);
      expect(previa().querySelector(`#${ancora}`)).toBeNull();
      expect((await salvarE()).aparencia.secoes[chave]).toBe(false);
    });
  }
});

describe('aba Aparência: início (BL-19)', () => {
  it('desligar a animação do logo: a prévia mostra o logo já desenhado e salva false', async () => {
    renderizar();
    const logo = () => previa().querySelector('[data-testid="logo-desenhado"]');
    expect(logo()).toHaveAttribute('data-animado', 'true');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Animação do logo' }));
    expect(logo()).toHaveAttribute('data-animado', 'false');
    expect((await salvarE()).aparencia.animacaoLogo).toBe(false);
  });

  it('desligar a barra de comando: some da prévia e salva false', async () => {
    renderizar();
    expect(within(previa()).getByRole('search', { name: 'Barra de comando' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Barra de comando' }));
    expect(within(previa()).queryByRole('search', { name: 'Barra de comando' })).not.toBeInTheDocument();
    expect((await salvarE()).aparencia.barraDeComando).toBe(false);
  });

  it('salva só a aparência por cima do que está salvo agora (base)', async () => {
    const base = structuredClone(conteudoFicticio);
    base.perfil.nome = 'Nome Salvo Por Outra Aba';
    render(<AparenciaEditor inicial={conteudoFicticio} base={base} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Escuro' }));
    const enviado = await salvarE();
    expect(enviado.perfil.nome).toBe('Nome Salvo Por Outra Aba');
    expect(enviado.aparencia.temaPadrao).toBe('escuro');
  });
});
