import type { Projeto } from '../../content/schema';

/** Projetos visíveis, na ordem definida pelo dono. */
export function projetosVisiveis(projetos: Projeto[]): Projeto[] {
  return projetos.filter((p) => p.visivel).sort((a, b) => a.ordem - b.ordem);
}
