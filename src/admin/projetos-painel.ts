import type { Projeto } from '../content/schema';

/*
 * Regras da lista de projetos do painel (BL-18). Funções puras: recebem a lista e devolvem
 * outra, sem mexer na recebida. A validação continua sendo a do schema.
 */

/** Na ordem do site (campo ordem), não na posição do arquivo. */
export function emOrdem(projetos: Projeto[]): Projeto[] {
  return [...projetos].sort((a, b) => a.ordem - b.ordem);
}

/** Troca o projeto de lugar com o vizinho e renumera a ordem a partir de 1. Nas pontas, devolve a mesma lista. */
export function mover(projetos: Projeto[], id: string, passo: -1 | 1): Projeto[] {
  const lista = emOrdem(projetos);
  const de = lista.findIndex((p) => p.id === id);
  const para = de + passo;
  if (de < 0 || para < 0 || para >= lista.length) return projetos;
  [lista[de], lista[para]] = [lista[para], lista[de]];
  return lista.map((p, i) => ({ ...p, ordem: i + 1 }));
}

export function alternarVisivel(projetos: Projeto[], id: string): Projeto[] {
  return projetos.map((p) => (p.id === id ? { ...p, visivel: !p.visivel } : p));
}

/**
 * Rascunho de projeto: oculto até o dono decidir mostrar, no fim da lista. Link e capa vazios
 * de propósito: o schema não deixa salvar sem eles.
 */
export function novoProjeto(projetos: Projeto[]): Projeto {
  const usados = new Set(projetos.map((p) => p.id));
  let id = 'novo-projeto';
  for (let n = 2; usados.has(id); n++) id = `novo-projeto-${n}`;
  return {
    id,
    titulo: 'Novo projeto',
    categoria: 'web',
    link: '',
    capa: '',
    visivel: false,
    ordem: Math.max(0, ...projetos.map((p) => p.ordem)) + 1,
  };
}
