import { useEffect, useState } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';

const pede = () => typeof window.matchMedia === 'function' && window.matchMedia(CONSULTA).matches;

/** true quando a pessoa pediu menos movimento no sistema; acompanha a mudança sem recarregar. */
export function useMovimentoReduzido(): boolean {
  const [reduzido, setReduzido] = useState(pede);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const consulta = window.matchMedia(CONSULTA);
    const mudar = () => setReduzido(consulta.matches);
    consulta.addEventListener?.('change', mudar);
    return () => consulta.removeEventListener?.('change', mudar);
  }, []);
  return reduzido;
}
