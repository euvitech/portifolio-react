import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import emailjs from '@emailjs/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import Contact from './Contact';

// O EmailJS é simulado: nenhum teste envia e-mail de verdade.
vi.mock('@emailjs/browser', () => ({ default: { send: vi.fn() } }));
const enviar = vi.mocked(emailjs.send);

const chaves = {
  REACT_APP_SERVICE_ID: 'svc_teste',
  REACT_APP_TEMPLATE_ID: 'tpl_teste',
  REACT_APP_MAIL_PUBLIC_KEY: 'chave_teste',
};

const renderizar = () =>
  render(
    <ConteudoProvider conteudo={conteudoFicticio}>
      <Contact />
    </ConteudoProvider>,
  );

const preencher = (nome: string, email: string, projeto: string) => {
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: nome } });
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Mensagem'), { target: { value: projeto } });
};

const enviarFormulario = () => fireEvent.click(screen.getByRole('button', { name: /Enviar mensagem|Enviando/ }));

beforeEach(() => {
  for (const [nome, valor] of Object.entries(chaves)) vi.stubEnv(nome, valor);
  enviar.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('formulário de contato (BL-14)', () => {
  it('tem rótulos visíveis em português para os três campos', () => {
    renderizar();
    expect(screen.getByLabelText('Nome')).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
    expect(screen.getByLabelText('Mensagem')).toBeInTheDocument();
  });

  it('sem as chaves do EmailJS, avisa e não deixa enviar, em vez de quebrar', () => {
    for (const nome of Object.keys(chaves)) vi.stubEnv(nome, '');
    renderizar();
    expect(screen.getByRole('status')).toHaveTextContent(/indisponível/);
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toBeDisabled();
  });

  it('campos vazios: erro em texto perto de cada campo, sem enviar', () => {
    renderizar();
    enviarFormulario();
    const erroNome = screen.getByText('Informe seu nome.');
    expect(screen.getByLabelText('Nome')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Nome')).toHaveAccessibleDescription('Informe seu nome.');
    expect(erroNome).toBeInTheDocument();
    expect(screen.getByText('Informe seu e-mail.')).toBeInTheDocument();
    expect(screen.getByText('Escreva sua mensagem.')).toBeInTheDocument();
    expect(enviar).not.toHaveBeenCalled();
  });

  it('e-mail sem @ mostra o erro no campo de e-mail', () => {
    renderizar();
    preencher('Ana', 'ana.exemplo.com', 'Olá');
    enviarFormulario();
    expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription('Falta o @ no e-mail.');
    expect(enviar).not.toHaveBeenCalled();
  });

  it('envia com as chaves do ambiente e os nomes que o modelo de e-mail usa', async () => {
    enviar.mockResolvedValue({ status: 200, text: 'OK' });
    renderizar();
    preencher('Ana', 'ana@exemplo.com', 'Quero um site');
    enviarFormulario();
    await waitFor(() =>
      expect(enviar).toHaveBeenCalledWith(
        'svc_teste',
        'tpl_teste',
        { name: 'Ana', email: 'ana@exemplo.com', project: 'Quero um site' },
        'chave_teste',
      ),
    );
  });

  it('enquanto envia: botão desligado, texto "Enviando…" e campos preservados', async () => {
    enviar.mockReturnValue(new Promise(() => {}));
    renderizar();
    preencher('Ana', 'ana@exemplo.com', 'Olá');
    enviarFormulario();
    const botao = await screen.findByRole('button', { name: 'Enviando…' });
    expect(botao).toBeDisabled();
    expect(screen.getByLabelText('Nome')).toHaveValue('Ana');
    expect(screen.getByLabelText('Mensagem')).toHaveValue('Olá');
  });

  it('sucesso: confirma e só então limpa os campos', async () => {
    enviar.mockResolvedValue({ status: 200, text: 'OK' });
    renderizar();
    preencher('Ana', 'ana@exemplo.com', 'Olá');
    enviarFormulario();
    expect(await screen.findByRole('status')).toHaveTextContent('Mensagem enviada');
    expect(screen.getByLabelText('Nome')).toHaveValue('');
    expect(screen.getByLabelText('E-mail')).toHaveValue('');
    expect(screen.getByLabelText('Mensagem')).toHaveValue('');
  });

  it('falha: alerta com "tentar de novo", campos mantidos e botão de volta', async () => {
    enviar.mockRejectedValue(new Error('rede caiu'));
    renderizar();
    preencher('Ana', 'ana@exemplo.com', 'Meu projeto');
    enviarFormulario();
    expect(await screen.findByRole('alert')).toHaveTextContent(/Não foi possível enviar/);
    expect(screen.getByRole('alert')).toHaveTextContent(/tente de novo/i);
    expect(screen.getByLabelText('Nome')).toHaveValue('Ana');
    expect(screen.getByLabelText('Mensagem')).toHaveValue('Meu projeto');
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toBeEnabled();
  });
});

describe('Contato como no design (BL-58)', () => {
  it('frase de apoio e a lista de contatos: rótulo mono à esquerda, valor à direita, alvo de 44 px', () => {
    renderizar();
    expect(screen.getByText('Escreva sobre a vaga ou o projeto. Respondo por e-mail ou WhatsApp.')).toBeInTheDocument();
    const lista = screen.getByRole('list', { name: 'Contatos' });
    const links = within(lista).getAllByRole('link');
    expect(links.map((a) => a.firstElementChild?.textContent)).toEqual(['E-mail', 'WhatsApp', 'GitHub', 'LinkedIn', 'Instagram']);
    for (const a of links) {
      expect(a).toHaveClass('min-h-alvo', 'justify-between', 'border-b');
      expect(a.firstElementChild).toHaveClass('font-titulo', 'uppercase');
    }
    expect(within(lista).getByRole('link', { name: /E-mail.*fulana@exemplo\.com/ })).toHaveAttribute(
      'href',
      'mailto:fulana@exemplo.com',
    );
  });

  it('formulário num card, com rótulos mono em caixa-alta acima dos campos de 48 px e botão em pílula', () => {
    const { container } = renderizar();
    const form = container.querySelector('form')!;
    expect(form).toHaveClass('rounded-[21px]', 'border', 'bg-superficie');
    for (const rotulo of ['Nome', 'E-mail']) {
      const campo = screen.getByLabelText(rotulo);
      expect(campo).toHaveClass('min-h-[3rem]');
      const label = form.querySelector(`label[for="${campo.id}"]`)!;
      expect(label).toHaveClass('font-titulo', 'uppercase');
      expect(label.compareDocumentPosition(campo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(screen.getByRole('button', { name: 'Enviar mensagem' })).toHaveClass('rounded-full', 'uppercase');
  });

  it('sem os cartões "Fale comigo" nem rótulo flutuante', () => {
    const { container } = renderizar();
    expect(screen.queryByText('Fale comigo')).not.toBeInTheDocument();
    expect(screen.queryByText(/Escreva-me/)).not.toBeInTheDocument();
    expect(container.querySelector('.contact__card, .contact__form-tag')).toBeNull();
  });
});
