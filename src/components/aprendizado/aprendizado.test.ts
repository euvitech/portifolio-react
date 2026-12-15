import { describe, expect, it } from 'vitest';
import { ETAPAS, INICIAL, linhaDoLog } from './aprendizado';

/* Regras da seção Em treinamento (BL-67), sem React. */

describe('etapas da curva', () => {
  it('são quatro, na ordem do design: Base, Agora, Em seguida e Meta', () => {
    expect(ETAPAS.map((e) => [e.numero, e.rotulo])).toEqual([
      ['01', 'Base'],
      ['02', 'Agora'],
      ['03', 'Em seguida'],
      ['04', 'Meta'],
    ]);
  });

  it('Base e Agora já foram alcançadas; Em seguida e Meta ainda não', () => {
    expect(ETAPAS.map((e) => e.alcancada)).toEqual([true, true, false, false]);
  });

  it('cada etapa tem um símbolo e o nome da lista de itens, para não depender só de cor', () => {
    expect(ETAPAS.map((e) => e.simbolo)).toEqual(['●', '◐', '○', '◇']);
    expect(ETAPAS.map((e) => e.rotuloDosItens)).toEqual(['Já uso', 'Estudando', 'Na fila', 'Para chegar lá']);
  });

  it('a curva sobe: cada ponto fica à direita e acima do anterior', () => {
    for (let i = 1; i < ETAPAS.length; i++) {
      expect(ETAPAS[i].x).toBeGreaterThan(ETAPAS[i - 1].x);
      expect(ETAPAS[i].y).toBeLessThan(ETAPAS[i - 1].y);
    }
  });

  it('começa escolhido o checkpoint Agora', () => {
    expect(ETAPAS[INICIAL].rotulo).toBe('Agora');
  });
});

describe('linha de log', () => {
  it('diz o número do checkpoint e o status em minúsculas', () => {
    expect(linhaDoLog(1, 'Estudando agora')).toBe('checkpoint 02/04 · estudando agora');
    expect(linhaDoLog(3, 'Meta')).toBe('checkpoint 04/04 · meta');
  });
});
