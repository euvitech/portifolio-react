// @vitest-environment node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from '@tailwindcss/node';
import { describe, expect, it } from 'vitest';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ler = (caminho: string) => readFileSync(join(raiz, caminho), 'utf8');
const ARQUIVO_TOKENS = 'src/styles/tokens.css';

/** Variáveis `--nome: valor;` de um bloco cujo seletor contém `seletor`. */
function variaveisDoBloco(css: string, seletor: string): Record<string, string> {
  const bloco = new RegExp(`[^{}]*${seletor.replace(/[[\]"=]/g, (c) => `\\${c}`)}[^{}]*\\{([^}]*)\\}`).exec(css);
  if (!bloco) throw new Error(`bloco ${seletor} não encontrado em ${ARQUIVO_TOKENS}`);
  return Object.fromEntries([...bloco[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

/** Contraste WCAG 2.x entre duas cores #rrggbb. */
function contraste(a: string, b: string): number {
  const luminancia = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl);
  };
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

const css = (() => {
  try {
    return ler(ARQUIVO_TOKENS);
  } catch {
    return '';
  }
})();

describe('tokens da marca', () => {
  it(`existem em ${ARQUIVO_TOKENS}`, () => {
    expect(css, `${ARQUIVO_TOKENS} não existe ou está vazio`).not.toBe('');
  });

  describe.each(['claro', 'escuro'])('tema %s', (tema) => {
    const v = () => variaveisDoBloco(css, `[data-tema="${tema}"]`);
    const cor = (nome: string) => {
      const valor = v()[`--tema-${nome}`];
      expect(valor, `--tema-${nome} no tema ${tema}`).toMatch(/^#[0-9a-fA-F]{6}$/);
      return valor;
    };

    it.each([
      ['texto', 'fundo'],
      ['texto', 'superficie'],
      ['apoio', 'fundo'],
      ['apoio', 'superficie'],
      ['destaque', 'fundo'],
      ['destaque', 'superficie'],
      ['sobre-destaque', 'destaque'],
      ['erro', 'fundo'],
      ['erro', 'superficie'],
      ['alerta', 'fundo'],
      ['alerta', 'superficie'],
      ['texto', 'realce'],
      ['apoio', 'realce'],
    ])('%s sobre %s tem contraste de texto ≥ 4,5:1', (frente, fundo) => {
      expect(contraste(cor(frente), cor(fundo))).toBeGreaterThanOrEqual(4.5);
    });

    it.each(['fundo', 'superficie'])('borda de campo sobre %s tem contraste ≥ 3:1', (fundo) => {
      expect(contraste(cor('borda-campo'), cor(fundo))).toBeGreaterThanOrEqual(3);
    });
  });

  it('os dois temas definem as mesmas variáveis', () => {
    const claro = Object.keys(variaveisDoBloco(css, '[data-tema="claro"]')).sort();
    const escuro = Object.keys(variaveisDoBloco(css, '[data-tema="escuro"]')).sort();
    expect(escuro).toEqual(claro);
  });

  it('o Vite processa o CSS com o plugin do Tailwind', () => {
    const config = ler('vite.config.ts');
    expect(config).toMatch(/import tailwindcss from ["']@tailwindcss\/vite["']/);
    expect(config).toMatch(/plugins:\s*\[[^\]]*tailwindcss\(\)/);
  });

  it('o tema claro é o padrão do <html>', () => {
    expect(ler('index.html')).toMatch(/<html[^>]*\bdata-tema="claro"/);
  });
});

describe('escala, espaçamento, fontes e grade no Tailwind', () => {
  const gerar = async (classes: string[]) => {
    const compilador = await compile(ler('src/index.css'), {
      base: join(raiz, 'src'),
      onDependency: () => {},
    });
    return compilador.build(classes);
  };
  const emPx = (valor: string) => parseFloat(valor) * (valor.endsWith('rem') ? 16 : 1);
  const declaracao = (saida: string, classe: string, propriedade: string) => {
    const bloco = new RegExp(`\\.${classe.replace(/[.]/g, '\\.')}\\s*\\{([^}]*)\\}`).exec(saida);
    expect(bloco, `utilitário .${classe} não foi gerado`).not.toBeNull();
    const m = new RegExp(`${propriedade}\\s*:\\s*([^;]+);`).exec(bloco![1]);
    expect(m, `.${classe} sem ${propriedade}`).not.toBeNull();
    return m![1].trim();
  };

  it('cores dos utilitários seguem o tema (bg-fundo usa a variável do tema)', async () => {
    const saida = await gerar(['bg-fundo', 'text-texto', 'border-borda-campo', 'text-destaque']);
    expect(declaracao(saida, 'bg-fundo', 'background-color')).toBe('var(--tema-fundo)');
    expect(declaracao(saida, 'text-destaque', 'color')).toBe('var(--tema-destaque)');
  });

  it('não sobra a paleta padrão do Tailwind', async () => {
    const saida = await gerar(['bg-red-500', 'text-blue-600']);
    expect(saida).not.toMatch(/\.bg-red-500|\.text-blue-600/);
  });

  it('escala tipográfica áurea 10/16/26/42/68/110', async () => {
    const nomes = ['nota', 'corpo', 'subtitulo', 'titulo', 'display', 'heroi'];
    const saida = await gerar(nomes.map((n) => `text-${n}`));
    const valores = nomes.map((n) => {
      const valor = declaracao(saida, `text-${n}`, 'font-size');
      const variavel = /var\((--[\w-]+)\)/.exec(valor)?.[1];
      const definido = variavel ? new RegExp(`${variavel}\\s*:\\s*([^;]+);`).exec(saida)?.[1] : valor;
      return emPx(definido ?? '');
    });
    expect(valores).toEqual([10, 16, 26, 42, 68, 110]);
  });

  it('espaçamento Fibonacci 5/8/13/21/34/55/89 e nada fora dele', async () => {
    const passos = [5, 8, 13, 21, 34, 55, 89];
    const saida = await gerar([...passos.map((n) => `p-${n}`), 'p-4', 'p-12']);
    const valores = passos.map((n) => {
      const valor = declaracao(saida, `p-${n}`, 'padding');
      const variavel = /var\((--[\w-]+)\)/.exec(valor)?.[1];
      const definido = variavel ? new RegExp(`${variavel}\\s*:\\s*([^;]+);`).exec(saida)?.[1] : valor;
      return emPx(definido ?? '');
    });
    expect(valores).toEqual(passos);
    expect(saida).not.toMatch(/\.p-4\s*\{|\.p-12\s*\{/);
  });

  it('fontes da marca: JetBrains Mono, Inter e Pixelify Sans', async () => {
    const saida = await gerar(['font-titulo', 'font-texto', 'font-destaque']);
    const familia = (c: string) => {
      const valor = declaracao(saida, c, 'font-family');
      const variavel = /var\((--[\w-]+)\)/.exec(valor)?.[1];
      return (variavel ? new RegExp(`${variavel}\\s*:\\s*([^;]+);`).exec(saida)?.[1] : valor) ?? '';
    };
    expect(familia('font-titulo')).toMatch(/^"JetBrains Mono"/);
    expect(familia('font-texto')).toMatch(/^"Inter"/);
    expect(familia('font-destaque')).toMatch(/^"Pixelify Sans"/);
  });

  it('as fontes são carregadas do próprio site com font-display: swap', () => {
    const entrada = ler('src/index.css');
    const exigir = createRequire(join(raiz, 'package.json'));
    const importados = [...entrada.matchAll(/@import\s+["'](@fontsource\/[^"']+)["']/g)].map((m) => m[1]);
    for (const pacote of ['@fontsource/jetbrains-mono', '@fontsource/inter', '@fontsource/pixelify-sans']) {
      const deste = importados.filter((i) => i.startsWith(pacote));
      expect(deste, `${pacote} não é importado em src/index.css`).not.toHaveLength(0);
      for (const arquivo of deste) {
        expect(readFileSync(exigir.resolve(arquivo), 'utf8')).toContain('font-display: swap');
      }
    }
    expect(ler('index.html')).not.toMatch(/fonts\.googleapis\.com/);
  });

  it('grade áurea 61,8/38,2 como utilitário', async () => {
    const saida = await gerar(['grade-aurea']);
    expect(declaracao(saida, 'grade-aurea', 'grid-template-columns')).toMatch(/61\.8fr.*38\.2fr/);
  });
});

describe('cores só no arquivo de tokens', () => {
  const arquivos = (pasta: string): string[] =>
    readdirSync(join(raiz, pasta)).flatMap((nome) => {
      const caminho = join(pasta, nome);
      return statSync(join(raiz, caminho)).isDirectory() ? arquivos(caminho) : [caminho];
    });

  it('nenhum .css, .ts ou .tsx de src/ tem cor hexadecimal, rgb() ou hsl() fora dos tokens', () => {
    const cor = /(?<![&\w])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\b(?:rgba?|hsla?)\(/g;
    const achados = arquivos('src')
      .filter((a) => /\.(css|tsx?)$/.test(a) && !/\.test\.tsx?$/.test(a) && a !== ARQUIVO_TOKENS)
      .flatMap((a) =>
        ler(a)
          .split('\n')
          .flatMap((linha, i) => (linha.match(cor) ? [`${a}:${i + 1}: ${linha.trim().slice(0, 80)}`] : [])),
      );
    expect(achados).toEqual([]);
  });
});

describe('movimento reduzido (BL-15)', () => {
  it('quem pede menos movimento não vê animação, transição nem rolagem suave em nenhuma parte do site', () => {
    const css = ler(ARQUIVO_TOKENS);
    const bloco = /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n {2}\}/.exec(css);
    expect(bloco, 'falta @media (prefers-reduced-motion: reduce) em tokens.css').not.toBeNull();
    const regras = bloco![1];
    expect(regras).toMatch(/\*,\s*::before,\s*::after/);
    expect(regras).toMatch(/animation-duration:\s*0\.01ms\s*!important/);
    expect(regras).toMatch(/animation-iteration-count:\s*1\s*!important/);
    expect(regras).toMatch(/transition-duration:\s*0\.01ms\s*!important/);
    expect(regras).toMatch(/scroll-behavior:\s*auto\s*!important/);
  });
});
