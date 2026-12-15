/*
 * Regras da seção Em treinamento (BL-67), sem React. A curva tem quatro etapas fixas; o conteúdo
 * de cada uma vem de `aprendizado.checkpoints`, na mesma ordem. As coordenadas são do viewBox
 * 610 × 377 (proporção áurea) do design.
 */

export type Etapa = {
  numero: string;
  rotulo: string;
  /** Símbolo ao lado do status: o estado não depende só de cor. */
  simbolo: string;
  rotuloDosItens: string;
  /** Já alcançada: ponto cheio e traço sólido até ela. */
  alcancada: boolean;
  x: number;
  y: number;
};

export const ETAPAS: readonly Etapa[] = [
  { numero: '01', rotulo: 'Base', simbolo: '●', rotuloDosItens: 'Já uso', alcancada: true, x: 90, y: 290 },
  { numero: '02', rotulo: 'Agora', simbolo: '◐', rotuloDosItens: 'Estudando', alcancada: true, x: 250, y: 190 },
  { numero: '03', rotulo: 'Em seguida', simbolo: '○', rotuloDosItens: 'Na fila', alcancada: false, x: 400, y: 120 },
  { numero: '04', rotulo: 'Meta', simbolo: '◇', rotuloDosItens: 'Para chegar lá', alcancada: false, x: 540, y: 78 },
];

/** O checkpoint que abre escolhido: Agora. */
export const INICIAL = 1;

export function linhaDoLog(indice: number, status: string): string {
  return `checkpoint ${ETAPAS[indice].numero}/${String(ETAPAS.length).padStart(2, '0')} · ${status.toLocaleLowerCase('pt-BR')}`;
}
