import { describe, expect, it } from 'vitest';
import { iconeDoNivel, radar } from './stack';

/* Stack (BL-66): o nível vira um ícone (cheio, meio, vazio) e o radar junta as tecnologias de todos os grupos. */

describe('iconeDoNivel', () => {
  it('avançado é cheio, intermediário é meio e básico é vazio, com acento, maiúsculas ou espaços', () => {
    expect(iconeDoNivel('Avançado')).toBe('cheio');
    expect(iconeDoNivel(' AVANÇADO ')).toBe('cheio');
    expect(iconeDoNivel('Intermediário')).toBe('meio');
    expect(iconeDoNivel('intermediario')).toBe('meio');
    expect(iconeDoNivel('Básico')).toBe('vazio');
  });

  it('nível desconhecido conta como vazio (o texto do nível continua para o leitor de tela)', () => {
    expect(iconeDoNivel('Estudando')).toBe('vazio');
  });
});

describe('radar', () => {
  const habilidades = [
    {
      grupo: 'Grupo A',
      itens: [
        { nome: 'Um', nivel: 'Avançado' },
        { nome: 'Dois', nivel: 'Básico' },
      ],
    },
    { grupo: 'Grupo B', itens: [{ nome: 'Três', nivel: 'Intermediário' }] },
  ];

  it('uma ficha por tecnologia, na ordem dos grupos, com o nível em texto minúsculo e o ícone', () => {
    expect(radar(habilidades, 'Grupo B')).toEqual([
      { nome: 'Um', nivel: 'avançado', icone: 'cheio', ativa: false },
      { nome: 'Dois', nivel: 'básico', icone: 'vazio', ativa: false },
      { nome: 'Três', nivel: 'intermediário', icone: 'meio', ativa: true },
    ]);
  });

  it('frente ligada a um grupo que não existe não destaca nenhuma', () => {
    expect(radar(habilidades, 'Grupo Z').some((f) => f.ativa)).toBe(false);
    expect(radar(habilidades, undefined).some((f) => f.ativa)).toBe(false);
  });
});
