import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const raiz = resolve(__dirname, '..');
const ler = (arquivo: string) => readFileSync(resolve(raiz, arquivo), 'utf8');

describe('configuração do Vite (BL-01)', () => {
  it('index.html fica na raiz e carrega /src/main.tsx', () => {
    expect(existsSync(resolve(raiz, 'index.html'))).toBe(true);
    const html = ler('index.html');
    expect(html).toMatch(/<script type="module" src="\/src\/main\.tsx"><\/script>/);
    expect(html).not.toContain('../src/index.js');
  });

  it('não sobra nada do Create React App', () => {
    const pacote = JSON.parse(ler('package.json'));
    const deps = { ...pacote.dependencies, ...pacote.devDependencies };
    expect(deps).not.toHaveProperty('react-scripts');
    expect(existsSync(resolve(raiz, 'public/index.html'))).toBe(false);
    expect(existsSync(resolve(raiz, 'src/index.js'))).toBe(false);
  });

  it('vite.config.ts aceita as variáveis REACT_APP_ do EmailJS', () => {
    expect(ler('vite.config.ts')).toMatch(/envPrefix:\s*\[[^\]]*["']REACT_APP_["']/);
  });

  it('build gera dist/ (saída que a Vercel publica)', () => {
    expect(JSON.parse(ler('vercel.json'))).toMatchObject({ framework: 'vite', outputDirectory: 'dist' });
  });
});
