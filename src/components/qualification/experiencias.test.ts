import { describe, expect, it } from 'vitest';
import { ordenarExperiencias } from './experiencias';

const exp = (cargo: string, inicio: string) => ({
  tipo: 'trabalho' as const,
  cargo,
  instituicao: 'Empresa Exemplo',
  periodo: 'período fictício',
  inicio,
});

describe('ordenarExperiencias (BL-13)', () => {
  it('põe a experiência mais recente primeiro', () => {
    const ordenadas = ordenarExperiencias([exp('Antiga', '2019'), exp('Recente', '2023-05'), exp('Meio', '2021-10')]);
    expect(ordenadas.map((e) => e.cargo)).toEqual(['Recente', 'Meio', 'Antiga']);
  });

  it('não muda a lista original', () => {
    const original = [exp('Antiga', '2019'), exp('Recente', '2023-05')];
    ordenarExperiencias(original);
    expect(original.map((e) => e.cargo)).toEqual(['Antiga', 'Recente']);
  });

  it('põe o ano sem mês depois de um mês do mesmo ano', () => {
    // "2022" é 2022 sem mês; "2022-03" já começou. Na lista, o mais recente ainda vem primeiro.
    const ordenadas = ordenarExperiencias([exp('Só ano', '2022'), exp('Com mês', '2022-03')]);
    expect(ordenadas.map((e) => e.cargo)).toEqual(['Com mês', 'Só ano']);
  });

  it('lista vazia continua vazia', () => {
    expect(ordenarExperiencias([])).toEqual([]);
  });
});
