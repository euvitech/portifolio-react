import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import conteudo from './portfolio.json';

/*
 * Imagens do conteúdo (BL-24): cada uma existe em public/ e é leve. O Lighthouse no celular
 * acusava 2,2 MB de economia só nas fotos (work1.jpg tinha 4 MB em 6000×4000).
 */

const raiz = resolve(__dirname, '../..');
const LIMITE_KB = 150;
const imagens = [conteudo.perfil.foto, conteudo.perfil.fotoSobre, ...conteudo.projetos.map((p) => p.capa)];

describe('imagens do conteúdo (BL-24)', () => {
  it.each(imagens)('%s existe em public/ e tem no máximo 150 KB', (caminho) => {
    const arquivo = resolve(raiz, 'public', caminho.replace(/^\//, ''));
    expect(existsSync(arquivo)).toBe(true);
    expect(Math.round(statSync(arquivo).size / 1024)).toBeLessThanOrEqual(LIMITE_KB);
  });
});
