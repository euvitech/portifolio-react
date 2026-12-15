import { useEffect, useState } from 'react';
import { CONSULTAS, cardsPorVista } from './carrossel';

const atende = (consulta: string) => typeof window.matchMedia === 'function' && window.matchMedia(consulta).matches;

/** Largura equivalente às consultas de mídia; sem matchMedia (testes antigos), conta como computador. */
function medir(): number {
  if (typeof window.matchMedia !== 'function') return 1024;
  if (atende(CONSULTAS.lg)) return 1024;
  if (atende(CONSULTAS.sm)) return 640;
  return 0;
}

/** Quantos cards do carrossel cabem na vista; acompanha a troca de largura sem recarregar. */
export function useCardsPorVista(): number {
  const [porVista, setPorVista] = useState(() => cardsPorVista(medir()));
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const consultas = Object.values(CONSULTAS).map((c) => window.matchMedia(c));
    const mudar = () => setPorVista(cardsPorVista(medir()));
    consultas.forEach((c) => c.addEventListener?.('change', mudar));
    return () => consultas.forEach((c) => c.removeEventListener?.('change', mudar));
  }, []);
  return porVista;
}
