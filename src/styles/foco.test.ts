// @vitest-environment node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ler = (c: string) => readFileSync(join(raiz, c), 'utf8');
const css = (pasta: string): string[] =>
  readdirSync(join(raiz, pasta)).flatMap((n) => {
    const c = join(pasta, n);
    return statSync(join(raiz, c)).isDirectory() ? css(c) : c.endsWith('.css') ? [c] : [];
  });

describe('foco sempre visível', () => {
  it('nenhum CSS de src/ apaga o contorno de foco', () => {
    const achados = css('src').flatMap((a) =>
      ler(a)
        .split('\n')
        .flatMap((l, i) => (/outline\s*:\s*(none|0)\b/.test(l) ? [`${a}:${i + 1}: ${l.trim()}`] : [])),
    );
    expect(achados).toEqual([]);
  });

  it('há um contorno de foco global com a cor de destaque do tema', () => {
    expect(ler('src/styles/tokens.css')).toMatch(/:focus-visible\s*\{[^}]*outline:[^;]*var\(--tema-destaque\)/);
  });
});

describe('tamanho de fonte da raiz', () => {
  it('o <html> não reduz a fonte do navegador (a escala em rem dos tokens vale 1:1)', () => {
    const htmls = css('src').flatMap((a) => [...ler(a).matchAll(/(^|\})\s*html\s*\{([^}]*)\}/g)].map((m) => m[2]));
    for (const corpo of htmls) expect(corpo).not.toMatch(/font-size/);
  });
});

describe('cascata com o CSS antigo', () => {
  it('o reset e as regras de elemento do App.css ficam em @layer base, abaixo dos utilitários', () => {
    const app = ler('src/App.css');
    const inicio = app.indexOf('@layer base {');
    expect(inicio, 'App.css sem @layer base').toBeGreaterThanOrEqual(0);
    // fecha o bloco contando chaves
    let nivel = 0;
    let fim = -1;
    for (let i = app.indexOf('{', inicio); i < app.length; i++) {
      if (app[i] === '{') nivel++;
      if (app[i] === '}' && --nivel === 0) {
        fim = i;
        break;
      }
    }
    const dentro = app.slice(inicio, fim);
    const fora = app.slice(0, inicio) + app.slice(fim + 1);
    for (const seletor of ['*', 'html', 'body', 'button', 'a', 'ul', 'img']) {
      const regra = new RegExp(`(^|[},])\\s*${seletor.replace('*', '\\*')}\\s*\\{`, 'm');
      expect(regra.test(dentro), `"${seletor} {" deveria estar em @layer base`).toBe(true);
      expect(regra.test(fora), `"${seletor} {" fora de @layer base vence os utilitários do Tailwind`).toBe(false);
    }
  });
});
