import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { conteudoFicticio } from '../src/test/conteudo-ficticio';
import { pluginConteudoValido } from './conteudo-no-build';

/*
 * BL-24: o site publicado não carrega o zod (81 KB do JS); o portfolio.json é validado pelo
 * mesmo schema no build, que falha se ele estiver inválido.
 */

function rodar(conteudo: unknown) {
  const plugin = pluginConteudoValido(() => conteudo);
  const error = vi.fn((mensagem: string) => {
    throw new Error(mensagem);
  });
  const buildStart = plugin.buildStart as unknown as (this: { error: typeof error }) => void;
  return { plugin, chamar: () => buildStart.call({ error }), error };
}

describe('conteúdo validado no build (BL-24)', () => {
  it('só roda no build', () => {
    expect(rodar(conteudoFicticio).plugin.apply).toBe('build');
  });

  it('conteúdo válido: o build segue', () => {
    const { chamar, error } = rodar(conteudoFicticio);
    expect(chamar).not.toThrow();
    expect(error).not.toHaveBeenCalled();
  });

  it('conteúdo inválido: o build para e diz o que está errado', () => {
    const invalido = structuredClone(conteudoFicticio);
    invalido.perfil.nome = '';
    const { chamar } = rodar(invalido);
    expect(chamar).toThrow(/src\/content\/portfolio\.json inválido:\nperfil\.nome: o nome não pode ficar vazio/);
  });

  it('o site lê o conteúdo sem o zod: conteudo.tsx só importa o tipo do schema', () => {
    const fonte = readFileSync(resolve(__dirname, '../src/content/conteudo.tsx'), 'utf8');
    expect(fonte).toMatch(/import type \{ Conteudo \} from '\.\/schema';/);
    expect(fonte).not.toMatch(/import \{[^}]*\} from '\.\/schema'/);
  });
});
