/*
 * Regras do carrossel de projetos (BL-65), sem React: quantos cards cabem na vista, quantas
 * posições há, quem está à vista e quanto o trilho anda. As larguras são as do Tailwind
 * (sm = 640 px, lg = 1024 px), as mesmas das classes dos cards.
 */

/** Espaço entre os cards, em px (gap-21). */
export const ESPACO = 21;

export const CONSULTAS = { lg: '(min-width: 64rem)', sm: '(min-width: 40rem)' } as const;

export function cardsPorVista(largura: number): number {
  if (largura >= 1024) return 3;
  if (largura >= 640) return 2;
  return 1;
}

export function totalDePosicoes(cards: number, porVista: number): number {
  return Math.max(1, cards - porVista + 1);
}

export function limitarPosicao(posicao: number, cards: number, porVista: number): number {
  return Math.min(Math.max(0, posicao), totalDePosicoes(cards, porVista) - 1);
}

export function visivelNaPosicao(indice: number, posicao: number, porVista: number): boolean {
  return indice >= posicao && indice < posicao + porVista;
}

/** Cada posição anda um card e um espaço: (100% do trilho + espaço) / cards por vista. */
export function deslocamento(posicao: number, porVista: number): string {
  return `translateX(calc(${posicao} * (-100% - ${ESPACO}px) / ${porVista}))`;
}

/** Âncora da seção Agora, se ela existir e estiver ligada; senão o card "Próximo projeto" some. */
export function ancoraDoPlano(secoes: { ancora: string; ligada: boolean }[]): string | null {
  return secoes.some((s) => s.ancora === 'agora' && s.ligada) ? 'agora' : null;
}
