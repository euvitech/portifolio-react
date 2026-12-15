import { describe, expect, it } from 'vitest';
import { interpretarComando } from './comandos';

/* Barra de comando do início (BL-11): atalho válido leva à seção; o resto vira ajuda em texto. */

const todas = { sobre: true, projetos: true, habilidades: true, aprendizado: true, trajetoria: true, contato: true };

describe('interpretarComando', () => {
  it('atalho válido leva à seção', () => {
    expect(interpretarComando('projetos', todas)).toEqual({ tipo: 'ir', destino: 'projetos' });
    expect(interpretarComando('sobre', todas)).toEqual({ tipo: 'ir', destino: 'sobre' });
    expect(interpretarComando('contato', todas)).toEqual({ tipo: 'ir', destino: 'contato' });
  });

  it('experiência, com ou sem acento, leva à trajetória (BL-55)', () => {
    expect(interpretarComando('experiência', todas)).toEqual({ tipo: 'ir', destino: 'experiencia' });
    expect(interpretarComando('experiencia', todas)).toEqual({ tipo: 'ir', destino: 'experiencia' });
    expect(interpretarComando('experiencia', { ...todas, trajetoria: false })).toMatchObject({ tipo: 'ajuda' });
  });

  it('agora (ou treinamento, ou estudos) leva à seção Em treinamento, se ligada (BL-67)', () => {
    for (const texto of ['agora', 'treinamento', 'estudos']) {
      expect(interpretarComando(texto, todas)).toEqual({ tipo: 'ir', destino: 'agora' });
    }
    expect(interpretarComando('agora', { ...todas, aprendizado: false })).toMatchObject({ tipo: 'ajuda' });
  });

  it('stack (ou habilidades, ou tecnologias) leva à seção Stack, se ligada (BL-66)', () => {
    for (const texto of ['stack', 'habilidades', 'tecnologias']) {
      expect(interpretarComando(texto, todas)).toEqual({ tipo: 'ir', destino: 'stack' });
    }
    expect(interpretarComando('stack', { ...todas, habilidades: false })).toMatchObject({ tipo: 'ajuda' });
  });

  it('cv baixa o currículo', () => {
    expect(interpretarComando('cv', todas)).toEqual({ tipo: 'cv' });
  });

  it('aceita maiúsculas, espaços em volta e barra no começo, como num terminal', () => {
    expect(interpretarComando('  /Projetos ', todas)).toEqual({ tipo: 'ir', destino: 'projetos' });
    expect(interpretarComando('CV', todas)).toEqual({ tipo: 'cv' });
  });

  it('comando desconhecido mostra ajuda com o que foi digitado e os comandos que existem', () => {
    expect(interpretarComando('xyz', todas)).toEqual({
      tipo: 'ajuda',
      mensagem: 'Comando "xyz" não existe. Tente: projetos, sobre, stack, agora, experiência, contato, cv.',
    });
  });

  it('vazio mostra como usar', () => {
    for (const texto of ['', '   ', '/']) {
      expect(interpretarComando(texto, todas)).toEqual({
        tipo: 'ajuda',
        mensagem: 'Digite um comando e aperte Enter: projetos, sobre, stack, agora, experiência, contato, cv.',
      });
    }
  });

  it('ajuda e help listam os comandos', () => {
    expect(interpretarComando('ajuda', todas)).toEqual({
      tipo: 'ajuda',
      mensagem: 'Comandos: projetos, sobre, stack, agora, experiência, contato, cv.',
    });
    expect(interpretarComando('help', todas)).toEqual({
      tipo: 'ajuda',
      mensagem: 'Comandos: projetos, sobre, stack, agora, experiência, contato, cv.',
    });
  });

  it('seção desligada no conteúdo não é atalho nem aparece na ajuda', () => {
    const semProjetos = { ...todas, projetos: false };
    expect(interpretarComando('projetos', semProjetos)).toEqual({
      tipo: 'ajuda',
      mensagem: 'Comando "projetos" não existe. Tente: sobre, stack, agora, experiência, contato, cv.',
    });
  });
});
