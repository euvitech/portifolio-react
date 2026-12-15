import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { gerarIcones, iconesUsados } from '../../../scripts/gerar-icones.mjs';
import Icone from './Icone';

/*
 * Ícones em SVG (BL-24). As fontes de ícone (boxicons, 113 KB, e fatias da unicons) entravam no
 * caminho da primeira pintura e derrubavam o Lighthouse; agora cada ícone usado vira um SVG no JS.
 */

const raiz = resolve(__dirname, '../../..');

function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

describe('ícones em SVG (BL-24)', () => {
  it('src/components/icones/svgs.ts está em dia com os ícones usados (senão: node scripts/gerar-icones.mjs)', () => {
    expect(readFileSync(resolve(raiz, 'src/components/icones/svgs.ts'), 'utf8')).toBe(gerarIcones(raiz));
  });

  it('acha os ícones do código, inclusive os de marcas (bxl-) e sólidos (bxs-)', () => {
    expect(iconesUsados(raiz)).toEqual(
      expect.arrayContaining(['uil-calendar-alt', 'bx-badge-check', 'bxl-whatsapp', 'bxs-castle']),
    );
  });

  it('desenha um SVG decorativo do tamanho da letra, na cor do texto', () => {
    const { container } = render(<Icone nome="uil-github-alt" className="extra" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    expect(svg).toHaveAttribute('width', '1em');
    expect(svg).toHaveAttribute('fill', 'currentColor');
    expect(svg).toHaveClass('icone', 'extra');
    expect(svg?.querySelector('path')?.getAttribute('d')).toMatch(/^M/);
  });

  it('nenhum componente usa mais fonte de ícone (<i className="uil ..."> ou "bx ...")', () => {
    const fontes = arquivos(resolve(raiz, 'src')).filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.'));
    for (const f of fontes) expect(readFileSync(f, 'utf8'), f).not.toMatch(/['"`]\s*(uil|bx) (uil|bxl?|bxs)-/);
  });

  it('o CSS do site não tem mais as fontes de ícone', () => {
    expect(readFileSync(resolve(raiz, 'src/index.css'), 'utf8')).not.toMatch(/icones\.css|boxicons|unicons/);
  });
});
