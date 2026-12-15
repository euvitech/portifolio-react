import { describe, expect, it } from 'vitest';
import { configuracaoEmailjs, listaDeContatos, validarContato } from './contato';
import { conteudoFicticio } from '../../test/conteudo-ficticio';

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

describe('listaDeContatos (BL-58)', () => {
  it('e-mail, WhatsApp, as redes do conteúdo e o Instagram por último, com o valor legível', () => {
    const { perfil, links } = conteudoFicticio;
    expect(listaDeContatos(perfil, links)).toEqual([
      { rotulo: 'E-mail', valor: 'fulana@exemplo.com', href: 'mailto:fulana@exemplo.com' },
      { rotulo: 'WhatsApp', valor: '(00) 00000-0000', href: 'https://wa.me/0000000000000' },
      { rotulo: 'GitHub', valor: 'github.com/fulana-ficticia', href: 'https://github.com/fulana-ficticia' },
      { rotulo: 'LinkedIn', valor: 'linkedin.com/in/fulana-ficticia', href: 'https://linkedin.com/in/fulana-ficticia' },
      { rotulo: 'Instagram', valor: '@fulana.ficticia', href: 'https://instagram.com/fulana.ficticia' },
    ]);
  });

  it('o Instagram dos links não aparece duas vezes; www e barra final saem do valor', () => {
    const { perfil } = conteudoFicticio;
    const lista = listaDeContatos(perfil, [
      { rede: 'instagram', url: 'https://www.instagram.com/outra/' },
      { rede: 'site', url: 'https://www.exemplo.com/' },
    ]);
    expect(lista.filter((c) => c.rotulo === 'Instagram')).toHaveLength(1);
    expect(lista.find((c) => c.rotulo === 'Site')).toEqual({
      rotulo: 'Site',
      valor: 'exemplo.com',
      href: 'https://www.exemplo.com/',
    });
  });
});
