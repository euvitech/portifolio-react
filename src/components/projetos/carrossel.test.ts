import { describe, expect, it } from 'vitest';
import { ancoraDoPlano, cardsPorVista, deslocamento, limitarPosicao, totalDePosicoes, visivelNaPosicao } from './carrossel';

/* Carrossel de projetos (BL-65): regras puras de quantos cards cabem, quantas posições há e quem está à vista. */

describe('cards por vista', () => {
  it('3 no computador, 2 no tablet e 1 no celular, nas larguras do Tailwind (sm 640 e lg 1024)', () => {
    expect(cardsPorVista(1440)).toBe(3);
    expect(cardsPorVista(1024)).toBe(3);
    expect(cardsPorVista(1023)).toBe(2);
    expect(cardsPorVista(640)).toBe(2);
    expect(cardsPorVista(639)).toBe(1);
    expect(cardsPorVista(390)).toBe(1);
  });
});

describe('posições', () => {
  it('uma posição a mais por card que não cabe na vista, e pelo menos uma', () => {
    expect(totalDePosicoes(5, 3)).toBe(3);
    expect(totalDePosicoes(5, 1)).toBe(5);
    expect(totalDePosicoes(2, 3)).toBe(1);
    expect(totalDePosicoes(0, 3)).toBe(1);
  });

  it('a posição nunca passa da última nem fica negativa (a vista pode crescer e sobrar posição)', () => {
    expect(limitarPosicao(4, 5, 3)).toBe(2);
    expect(limitarPosicao(-1, 5, 3)).toBe(0);
    expect(limitarPosicao(1, 5, 3)).toBe(1);
  });

  it('só os cards dentro da vista ficam visíveis', () => {
    const visiveis = [0, 1, 2, 3, 4].filter((i) => visivelNaPosicao(i, 1, 3));
    expect(visiveis).toEqual([1, 2, 3]);
  });

  it('desloca o trilho um card e um espaço (21 px) por posição', () => {
    expect(deslocamento(0, 3)).toBe('translateX(calc(0 * (-100% - 21px) / 3))');
    expect(deslocamento(2, 1)).toBe('translateX(calc(2 * (-100% - 21px) / 1))');
  });
});

describe('card "Próximo projeto"', () => {
  it('leva à seção Agora quando ela existe e está ligada', () => {
    expect(
      ancoraDoPlano([
        { ancora: 'sobre', ligada: true },
        { ancora: 'agora', ligada: true },
      ]),
    ).toBe('agora');
  });

  it('some se a seção Agora estiver desligada ou ainda não existir', () => {
    expect(ancoraDoPlano([{ ancora: 'agora', ligada: false }])).toBeNull();
    expect(ancoraDoPlano([{ ancora: 'sobre', ligada: true }])).toBeNull();
  });
});
