import { describe, expect, it } from 'vitest';
import { configuracaoEmailjs, validarContato } from './contato';

const vazio = { nome: '', email: '', projeto: '' };

describe('validarContato (BL-14)', () => {
  it('pede os três campos quando estão vazios', () => {
    expect(validarContato(vazio)).toEqual({
      nome: 'Informe seu nome.',
      email: 'Informe seu e-mail.',
      projeto: 'Escreva sua mensagem.',
    });
  });

  it('espaço não conta como preenchido', () => {
    expect(validarContato({ nome: '   ', email: 'ana@exemplo.com', projeto: '\n\t' })).toEqual({
      nome: 'Informe seu nome.',
      projeto: 'Escreva sua mensagem.',
    });
  });

  it('e-mail sem @ diz exatamente o que falta', () => {
    expect(validarContato({ nome: 'Ana', email: 'ana.exemplo.com', projeto: 'Olá' })).toEqual({
      email: 'Falta o @ no e-mail.',
    });
  });

  it('e-mail com @ mas sem domínio pede o formato', () => {
    expect(validarContato({ nome: 'Ana', email: 'ana@', projeto: 'Olá' })).toEqual({
      email: 'Confira o e-mail, como nome@exemplo.com.',
    });
  });

  it('sem erros quando tudo está preenchido', () => {
    expect(validarContato({ nome: ' Ana ', email: 'ana@exemplo.com', projeto: 'Olá' })).toEqual({});
  });
});

describe('configuracaoEmailjs (BL-14)', () => {
  const completo = {
    REACT_APP_SERVICE_ID: 'svc_teste',
    REACT_APP_TEMPLATE_ID: 'tpl_teste',
    REACT_APP_MAIL_PUBLIC_KEY: 'chave_teste',
  };

  it('devolve a configuração quando as três variáveis existem', () => {
    expect(configuracaoEmailjs(completo)).toEqual({
      servico: 'svc_teste',
      modelo: 'tpl_teste',
      chavePublica: 'chave_teste',
    });
  });

  it.each(['REACT_APP_SERVICE_ID', 'REACT_APP_TEMPLATE_ID', 'REACT_APP_MAIL_PUBLIC_KEY'])(
    'devolve null quando falta %s',
    (nome) => {
      expect(configuracaoEmailjs({ ...completo, [nome]: undefined })).toBeNull();
    },
  );

  it('trata variável só com espaços como ausente', () => {
    expect(configuracaoEmailjs({ ...completo, REACT_APP_SERVICE_ID: '   ' })).toBeNull();
  });
});
