import type { CSSProperties } from 'react';
import { ARCOS, CIRCULO } from '../layout/Logo';

/*
 * Logo que se desenha (BL-11): o logo no quadrado maior de um retângulo áureo (161,8 × 100) e a
 * espiral áurea passando pelos quadrados seguintes. Cada traço tem pathLength=1, então o CSS
 * desenha todos com o mesmo stroke-dasharray, um depois do outro (--ordem).
 * Sem animação (conteúdo ou prefers-reduced-motion), o logo já aparece desenhado.
 */

// Um quarto de círculo por quadrado, cada lado 1/φ do anterior.
const ESPIRAL =
  'M0 100A100 100 0 0 1 100 0A61.8 61.8 0 0 1 161.8 61.8A38.2 38.2 0 0 1 123.61 100A23.61 23.61 0 0 1 100 76.39' +
  'A14.59 14.59 0 0 1 114.59 61.8A9.02 9.02 0 0 1 123.61 70.82A5.57 5.57 0 0 1 118.03 76.39';

const ordem = (n: number) => ({ '--ordem': n }) as CSSProperties;

export default function LogoDesenhado({ animado }: { animado: boolean }) {
  return (
    <svg
      data-testid="logo-desenhado"
      data-animado={animado}
      className="logo-desenhado"
      viewBox="-4 -4 169.8 108"
      width="144"
      height="89"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" strokeLinecap="round">
        <circle {...CIRCULO} pathLength={1} className="logo-desenhado__traco" style={ordem(0)} />
        {ARCOS.map((d, i) => (
          <path key={d} d={d} pathLength={1} className="logo-desenhado__traco" style={ordem(i + 1)} />
        ))}
        <path
          d={ESPIRAL}
          pathLength={1}
          className="logo-desenhado__traco logo-desenhado__espiral"
          style={ordem(ARCOS.length + 1)}
        />
      </g>
    </svg>
  );
}
