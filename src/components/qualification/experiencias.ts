import type { Conteudo } from '../../content/schema';

type Experiencia = Conteudo['experiencias'][number];

/**
 * Mais recente primeiro, pelo início (AAAA ou AAAA-MM). Como o formato é fixo, a comparação
 * de texto já dá a ordem de data. Devolve uma cópia: a lista do conteúdo não muda.
 */
export function ordenarExperiencias(experiencias: readonly Experiencia[]): Experiencia[] {
  return [...experiencias].sort((a, b) => (a.inicio < b.inicio ? 1 : a.inicio > b.inicio ? -1 : 0));
}
