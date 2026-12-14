import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import type { Conteudo } from '../../content/schema';
import Qualification from './Qualification';

const comExperiencias = (experiencias: Conteudo['experiencias']): Conteudo => ({ ...conteudoFicticio, experiencias });

const titulosDaAba = (container: HTMLElement, indice: number) =>
  Array.from(container.querySelectorAll('.qualification__content')[indice].querySelectorAll('h3')).map((h) => h.textContent);

describe('Qualification (BL-13)', () => {
  it('mostra a experiência de trabalho da mais recente para a mais antiga, mesmo fora de ordem no conteúdo', () => {
    const conteudo = comExperiencias([
      { tipo: 'trabalho', cargo: 'Cargo Antigo', instituicao: 'Empresa A', periodo: '2018 - 2019', inicio: '2018' },
      { tipo: 'trabalho', cargo: 'Cargo Novo', instituicao: 'Empresa B', periodo: '2023 - Atual', inicio: '2023-02' },
      { tipo: 'trabalho', cargo: 'Cargo Meio', instituicao: 'Empresa C', periodo: '2021 - 2022', inicio: '2021-06' },
      { tipo: 'educacao', cargo: 'Curso', instituicao: 'Escola', periodo: '2019 - 2020', inicio: '2019' },
    ]);
    const { container } = render(
      <ConteudoProvider conteudo={conteudo}>
        <Qualification />
      </ConteudoProvider>,
    );
    // A aba "Experiência" é a segunda (índice 1).
    expect(titulosDaAba(container, 1)).toEqual(['Cargo Novo', 'Cargo Meio', 'Cargo Antigo']);
  });
});
