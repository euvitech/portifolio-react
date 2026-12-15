import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { validarConteudo } from '../src/content/schema';

/**
 * Valida src/content/portfolio.json com o schema no build (BL-24). Assim o site publicado não
 * precisa carregar o zod para validar o conteúdo a cada visita, e conteúdo inválido não é publicado.
 */
export function pluginConteudoValido(
  ler: () => unknown = () => JSON.parse(readFileSync(resolve(import.meta.dirname, '../src/content/portfolio.json'), 'utf8')),
): Plugin {
  return {
    name: 'portfolio:conteudo-valido',
    apply: 'build',
    buildStart() {
      const resultado = validarConteudo(ler());
      if (!resultado.ok) this.error(`src/content/portfolio.json inválido:\n${resultado.erros.join('\n')}`);
    },
  };
}
