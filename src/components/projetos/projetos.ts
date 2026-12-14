import type { Projeto } from '../../content/schema';

export type Filtro = 'todos' | Projeto['categoria'];
export const FILTROS: { id: Filtro; rotulo: string }[] = [
  { id: 'todos', rotulo: 'Todos' },
  { id: 'web', rotulo: 'Web' },
  { id: 'design', rotulo: 'Design' },
];

/** Projetos visíveis, na ordem definida pelo dono, filtrados por categoria. */
export function projetosVisiveis(projetos: Projeto[], filtro: Filtro): Projeto[] {
  return projetos
    .filter((p) => p.visivel && (filtro === 'todos' || p.categoria === filtro))
    .sort((a, b) => a.ordem - b.ordem);
}

/** Quantos projetos visíveis há em cada filtro. */
export function contarPorCategoria(projetos: Projeto[]): Record<Filtro, number> {
  const visiveis = projetos.filter((p) => p.visivel);
  return {
    todos: visiveis.length,
    web: visiveis.filter((p) => p.categoria === 'web').length,
    design: visiveis.filter((p) => p.categoria === 'design').length,
  };
}
