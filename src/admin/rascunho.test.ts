import { describe, expect, it } from 'vitest';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import { alterado, errosPorCaminho } from './rascunho';

describe('errosPorCaminho (BL-17)', () => {
  it('sem erro quando o conteúdo é válido', () => {
    expect(errosPorCaminho(conteudoFicticio)).toEqual({});
  });

  it('liga cada mensagem do schema ao caminho do campo', () => {
    const c = structuredClone(conteudoFicticio);
    c.perfil.nome = '';
    c.perfil.contatos.whatsapp = 'wa.me/123';
    expect(errosPorCaminho(c)).toEqual({
      'perfil.nome': 'o nome não pode ficar vazio',
      'perfil.contatos.whatsapp': 'o link precisa começar com https://',
    });
  });
});

describe('alterado (BL-17)', () => {
  it('igual ao salvo não está alterado', () => {
    expect(alterado(conteudoFicticio, structuredClone(conteudoFicticio))).toBe(false);
  });

  it('qualquer campo diferente conta como alteração', () => {
    const c = structuredClone(conteudoFicticio);
    c.perfil.funcao = 'Outra função';
    expect(alterado(conteudoFicticio, c)).toBe(true);
  });
});
