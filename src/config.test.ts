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

  it('tem favicon do próprio site, o logo (sem 404 no console, BL-55)', () => {
    expect(ler('index.html')).toContain('<link rel="icon" type="image/svg+xml" href="/favicon.svg" />');
    expect(ler('public/favicon.svg')).toContain('r="47.5"');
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

describe('vercel.json (BL-22)', () => {
  const vercel = JSON.parse(ler('vercel.json'));

  it('constrói com o Vite e publica dist/', () => {
    expect(vercel).toMatchObject({ framework: 'vite', buildCommand: 'npm run build', outputDirectory: 'dist' });
  });

  it('não reescreve endereço nenhum para o index.html: o que não existe recebe 404.html com status 404', () => {
    // Um rewrite "/(.*)" -> "/index.html" faria /admin e /api/admin/* responderem 200.
    for (const chave of ['rewrites', 'routes', 'redirects']) expect(vercel, chave).not.toHaveProperty(chave);
  });
});

describe('cabeçalhos de segurança (BL-23)', () => {
  type Regra = { source: string; headers: { key: string; value: string }[] };
  const regras: Regra[] = JSON.parse(ler('vercel.json')).headers ?? [];
  const todas = regras.find((r) => r.source === '/(.*)');
  const valor = (chave: string) => todas?.headers.find((h) => h.key.toLowerCase() === chave.toLowerCase())?.value ?? '';
  const diretivas = () =>
    Object.fromEntries(
      valor('Content-Security-Policy')
        .split(';')
        .map((d) => d.trim().split(/\s+/))
        .filter((d) => d[0])
        .map(([nome, ...fontes]) => [nome, fontes]),
    ) as Record<string, string[]>;

  it('valem para todos os endereços, inclusive a 404', () => {
    expect(todas).toBeDefined();
  });

  it('CSP: só o próprio site roda script; nada de eval, curinga, moldura ou plugin', () => {
    const csp = diretivas();
    expect(csp['default-src']).toEqual(["'self'"]);
    expect(csp['script-src']).toEqual(["'self'"]);
    expect(csp['frame-ancestors']).toEqual(["'none'"]);
    expect(csp['object-src']).toEqual(["'none'"]);
    expect(csp['base-uri']).toEqual(["'self'"]);
    expect(csp['form-action']).toEqual(["'self'"]);
    expect(Object.values(csp).flat()).not.toContain("'unsafe-eval'");
    expect(Object.values(csp).flat()).not.toContain('*');
  });

  it('CSP: libera só o necessário: o EmailJS (os ícones viraram SVG embutido na BL-24)', () => {
    const csp = diretivas();
    expect(csp['connect-src']).toEqual(["'self'", 'https://api.emailjs.com']);
    expect(csp['style-src']).toEqual(["'self'"]);
    // data: porque o Vite embute no CSS as fontes pequenas (subconjuntos da @fontsource).
    expect(csp['font-src']).toEqual(["'self'", 'data:']);
    expect(csp['img-src']).toEqual(["'self'", 'data:']);
  });

  it('HSTS de 2 anos, nosniff, Referrer-Policy, Permissions-Policy e X-Frame-Options', () => {
    expect(valor('Strict-Transport-Security')).toBe('max-age=63072000; includeSubDomains');
    expect(valor('X-Content-Type-Options')).toBe('nosniff');
    expect(valor('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(valor('X-Frame-Options')).toBe('DENY');
    for (const recurso of ['camera', 'microphone', 'geolocation', 'payment', 'usb']) {
      expect(valor('Permissions-Policy')).toContain(`${recurso}=()`);
    }
  });

  it('o index.html não carrega script de outro domínio (o boxicons.js não era usado)', () => {
    expect(ler('index.html')).not.toMatch(/<script[^>]+src="https?:/);
  });

  it('o preview do Vite responde com os mesmos cabeçalhos da Vercel (verificar-cabecalhos.sh --local)', async () => {
    const { default: config } = await import('../vite.config');
    const esperado = Object.fromEntries((todas?.headers ?? []).map((h) => [h.key, h.value]));
    expect(config.preview?.headers).toEqual(esperado);
  });
});

describe('zod sem eval (BL-23)', () => {
  it('o schema liga o modo jitless: sem ele o zod testa Function("") e a CSP (sem unsafe-eval) acusa violação', async () => {
    const { z } = await import('zod');
    await import('./content/schema');
    expect(z.config().jitless).toBe(true);
  });
});

describe('SEO (BL-24)', () => {
  it('o index.html tem a descrição que os buscadores mostram', () => {
    const descricao = ler('index.html').match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
    expect(descricao.length).toBeGreaterThanOrEqual(50);
    expect(descricao.length).toBeLessThanOrEqual(160);
  });

  it('public/robots.txt libera o site para os buscadores', () => {
    expect(existsSync(resolve(raiz, 'public/robots.txt'))).toBe(true);
    const robots = ler('public/robots.txt');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).toMatch(/^Allow: \/$/m);
  });
});
