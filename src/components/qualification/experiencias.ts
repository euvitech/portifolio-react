import type { Conteudo } from '../../content/schema';

type Experiencia = Conteudo['experiencias'][number];

/**
 * Mais recente primeiro, pelo início (AAAA ou AAAA-MM). Como o formato é fixo, a comparação
 * de texto já dá a ordem de data. Devolve uma cópia: a lista do conteúdo não muda.
 */
export function ordenarExperiencias(experiencias: readonly Experiencia[]): Experiencia[] {
  return [...experiencias].sort(maisRecentePrimeiro);
}

/** Comparação usada pela lista do site e pela lista do painel (BL-19): uma regra, um lugar. */
export function maisRecentePrimeiro(a: Pick<Experiencia, 'inicio'>, b: Pick<Experiencia, 'inicio'>): number {
  return a.inicio < b.inicio ? 1 : a.inicio > b.inicio ? -1 : 0;
}
