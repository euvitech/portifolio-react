import { describe, expect, it } from 'vitest';
import type { Projeto } from '../content/schema';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import { alternarVisivel, emOrdem, mover, novoProjeto } from './projetos-painel';

/* Regras da lista de projetos do painel (BL-18). Nenhuma muda o array recebido. */

const projetos = conteudoFicticio.projetos;
const ids = (lista: Projeto[]) => lista.map((p) => p.id);

describe('emOrdem', () => {
  it('lista pela ordem definida pelo dono, não pela posição no arquivo', () => {
    expect(ids(emOrdem(projetos))).toEqual(['projeto-b', 'projeto-a', 'projeto-oculto']);
  });
});

describe('mover', () => {
  it('descer troca de lugar com o seguinte e renumera a ordem a partir de 1', () => {
    const movido = mover(projetos, 'projeto-b', 1);
    expect(ids(movido)).toEqual(['projeto-a', 'projeto-b', 'projeto-oculto']);
    expect(movido.map((p) => p.ordem)).toEqual([1, 2, 3]);
  });

  it('subir troca de lugar com o anterior', () => {
    expect(ids(mover(projetos, 'projeto-oculto', -1))).toEqual(['projeto-b', 'projeto-oculto', 'projeto-a']);
  });

  it('nas pontas não faz nada', () => {
    expect(mover(projetos, 'projeto-b', -1)).toBe(projetos);
    expect(mover(projetos, 'projeto-oculto', 1)).toBe(projetos);
  });

  it('não altera a lista recebida', () => {
    const copia = structuredClone(projetos);
    mover(projetos, 'projeto-b', 1);
    expect(projetos).toEqual(copia);
  });
});

describe('alternarVisivel', () => {
  it('oculta o visível e mostra o oculto', () => {
    const lista = alternarVisivel(alternarVisivel(projetos, 'projeto-a'), 'projeto-oculto');
    expect(lista.find((p) => p.id === 'projeto-a')?.visivel).toBe(false);
    expect(lista.find((p) => p.id === 'projeto-oculto')?.visivel).toBe(true);
    expect(projetos.find((p) => p.id === 'projeto-a')?.visivel).toBe(true);
  });
});

describe('novoProjeto', () => {
  it('cria um rascunho oculto, no fim da lista, com id que não repete', () => {
    const novo = novoProjeto(projetos);
    expect(novo).toMatchObject({ id: 'novo-projeto', titulo: 'Novo projeto', categoria: 'web', visivel: false, ordem: 4 });
    expect(novoProjeto([...projetos, novo]).id).toBe('novo-projeto-2');
  });

  it('nasce sem link e sem capa: o schema obriga a preencher antes de salvar', () => {
    expect(novoProjeto([])).toMatchObject({ link: '', capa: '', ordem: 1 });
  });
});
