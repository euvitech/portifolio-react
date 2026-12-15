import type { CSSProperties } from 'react';
import { ARCOS, CIRCULO } from '../layout/Logo';

/*
 * Logo que se desenha (BL-11, BL-55), dentro do card áureo do início. Cada traço tem pathLength=1,
 * então o CSS desenha todos com o mesmo stroke-dasharray, um depois do outro (--ordem), e o ciclo
 * recomeça a cada 8 s, como no design. As marcas nos cantos lembram a grade de construção.
 * Sem animação (conteúdo ou prefers-reduced-motion), o logo já aparece desenhado.
 */

const MARCAS = 'M-3 0H3M0 -3V3M97 0H103M100 -3V3M-3 100H3M0 97V103M97 100H103M100 97V103';

const ordem = (n: number) => ({ '--ordem': n }) as CSSProperties;

export default function LogoDesenhado({ animado }: { animado: boolean }) {
  return (
    <svg
      data-testid="logo-desenhado"
      data-animado={animado}
      className="logo-desenhado absolute top-[7.4%] left-[12%] h-auto w-[76%]"
      viewBox="-6 -6 112 112"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" strokeLinecap="round">
        <circle {...CIRCULO} transform="rotate(-90 50 50)" pathLength={1} className="logo-desenhado__traco" style={ordem(0)} />
        {ARCOS.map((d, i) => (
          <path key={d} d={d} pathLength={1} className="logo-desenhado__traco" style={ordem(i + 1)} />
        ))}
        <path d={MARCAS} pathLength={1} className="logo-desenhado__traco" style={ordem(ARCOS.length + 1)} />
      </g>
    </svg>
  );
}
