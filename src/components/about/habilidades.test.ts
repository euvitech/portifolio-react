import { describe, expect, it } from 'vitest';
import { agruparPorNivel } from './habilidades';

/* Sobre (BL-56): no design, as habilidades de um grupo aparecem juntas por nível, do mais alto ao mais baixo. */

describe('agruparPorNivel', () => {
  it('junta os nomes do mesmo nível, na ordem avançado → intermediário → básico', () => {
    const linhas = agruparPorNivel([
      { nome: 'PHP', nivel: 'Básico' },
      { nome: 'HTML', nivel: 'Avançado' },
      { nome: 'React', nivel: 'Intermediário' },
      { nome: 'CSS', nivel: 'Avançado' },
      { nome: 'Python', nivel: 'Básico' },
    ]);
    expect(linhas).toEqual([
      { nomes: ['HTML', 'CSS'], nivel: 'avançado' },
      { nomes: ['React'], nivel: 'intermediário' },
      { nomes: ['PHP', 'Python'], nivel: 'básico' },
    ]);
  });

  it('nível escrito de outro jeito (maiúsculas, espaços) cai no mesmo grupo', () => {
    expect(
      agruparPorNivel([
        { nome: 'A', nivel: ' AVANÇADO ' },
        { nome: 'B', nivel: 'avançado' },
      ]),
    ).toEqual([{ nomes: ['A', 'B'], nivel: 'avançado' }]);
  });

  it('nível desconhecido vai para o fim, na ordem em que apareceu', () => {
    expect(
      agruparPorNivel([
        { nome: 'X', nivel: 'Estudando' },
        { nome: 'Y', nivel: 'Básico' },
        { nome: 'Z', nivel: 'Estudando' },
      ]),
    ).toEqual([
      { nomes: ['Y'], nivel: 'básico' },
      { nomes: ['X', 'Z'], nivel: 'estudando' },
    ]);
  });
});
