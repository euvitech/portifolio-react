import { describe, expect, it } from 'vitest';
import { interpretarComando } from './comandos';

/* Barra de comando do início (BL-11): atalho válido leva à seção; o resto vira ajuda em texto. */

const todas = { sobre: true, projetos: true, contato: true };

describe('interpretarComando', () => {
  it('atalho válido leva à seção', () => {
    expect(interpretarComando('projetos', todas)).toEqual({ tipo: 'ir', destino: 'portfolio' });
    expect(interpretarComando('sobre', todas)).toEqual({ tipo: 'ir', destino: 'about' });
    expect(interpretarComando('contato', todas)).toEqual({ tipo: 'ir', destino: 'contact' });
  });

  it('cv baixa o currículo', () => {
    expect(interpretarComando('cv', todas)).toEqual({ tipo: 'cv' });
  });

  it('aceita maiúsculas, espaços em volta e barra no começo, como num terminal', () => {
    expect(interpretarComando('  /Projetos ', todas)).toEqual({ tipo: 'ir', destino: 'portfolio' });
    expect(interpretarComando('CV', todas)).toEqual({ tipo: 'cv' });
  });

  it('comando desconhecido mostra ajuda com o que foi digitado e os comandos que existem', () => {
    expect(interpretarComando('xyz', todas)).toEqual({
      tipo: 'ajuda',
      mensagem: 'Comando "xyz" não existe. Tente: projetos, sobre, contato, cv.',
    });
  });

  it('vazio mostra como usar', () => {
    for (const texto of ['', '   ', '/']) {
      expect(interpretarComando(texto, todas)).toEqual({
        tipo: 'ajuda',
        mensagem: 'Digite um comando e aperte Enter: projetos, sobre, contato, cv.',
      });
    }
  });

  it('ajuda e help listam os comandos', () => {
    expect(interpretarComando('ajuda', todas)).toEqual({ tipo: 'ajuda', mensagem: 'Comandos: projetos, sobre, contato, cv.' });
    expect(interpretarComando('help', todas)).toEqual({ tipo: 'ajuda', mensagem: 'Comandos: projetos, sobre, contato, cv.' });
  });

  it('seção desligada no conteúdo não é atalho nem aparece na ajuda', () => {
    const semProjetos = { ...todas, projetos: false };
    expect(interpretarComando('projetos', semProjetos)).toEqual({
      tipo: 'ajuda',
      mensagem: 'Comando "projetos" não existe. Tente: sobre, contato, cv.',
    });
  });
});
