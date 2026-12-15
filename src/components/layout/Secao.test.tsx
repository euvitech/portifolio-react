import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import { ConteudoProvider } from '../../content/conteudo';
import type { Conteudo } from '../../content/schema';
import { conteudoFicticio } from '../../test/conteudo-ficticio';

/* Cabeçalho das seções como no design (BL-54): rótulo numerado "0N — NOME" e título à esquerda. */

const renderizar = (secoes: Partial<Conteudo['aparencia']['secoes']> = {}) => {
  const conteudo = structuredClone(conteudoFicticio);
  conteudo.aparencia.secoes = { ...conteudo.aparencia.secoes, ...secoes };
  return render(
    <ConteudoProvider conteudo={conteudo}>
      <App />
    </ConteudoProvider>,
  ).container;
};

const cabecalho = (container: HTMLElement, id: string) => {
  const secao = container.querySelector(`section#${id}`);
  const titulo = secao?.querySelector('h2');
  return {
    rotulo: titulo?.previousElementSibling?.textContent,
    titulo: titulo?.textContent,
    nomeDaSecao: secao?.getAttribute('aria-labelledby') === titulo?.id,
  };
};

describe('cabeçalho das seções (BL-54)', () => {
  it('cada seção tem o rótulo numerado e o título do design, e é nomeada pelo título', () => {
    const container = renderizar();
    expect(cabecalho(container, 'projetos')).toEqual({ rotulo: '01 — PROJETOS', titulo: 'O que eu construí', nomeDaSecao: true });
    expect(cabecalho(container, 'sobre')).toEqual({
      rotulo: '02 — SOBRE',
      titulo: 'Código com olho de designer',
      nomeDaSecao: true,
    });
    expect(cabecalho(container, 'stack')).toEqual({
      rotulo: '03 — STACK',
      titulo: 'O que eu domino, do pixel ao código.',
      nomeDaSecao: true,
    });
    expect(cabecalho(container, 'agora')).toEqual({ rotulo: '04 — AGORA', titulo: 'Em treinamento', nomeDaSecao: true });
    expect(cabecalho(container, 'experiencia')).toEqual({ rotulo: '05 — EXPERIÊNCIA', titulo: 'Trajetória', nomeDaSecao: true });
    expect(cabecalho(container, 'contato')).toEqual({ rotulo: '06 — CONTATO', titulo: 'Vamos conversar?', nomeDaSecao: true });
  });

  it('a numeração segue as seções ligadas: sem Projetos, o Sobre vira 01', () => {
    const container = renderizar({ projetos: false });
    expect(cabecalho(container, 'sobre').rotulo).toBe('01 — SOBRE');
    expect(cabecalho(container, 'contato').rotulo).toBe('05 — CONTATO');
  });

  it('os títulos das seções são h2 e ficam na ordem da página', () => {
    renderizar();
    const titulos = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titulos).toEqual(
      expect.arrayContaining(['O que eu construí', 'Código com olho de designer', 'Trajetória', 'Vamos conversar?']),
    );
    const ordem = ['O que eu construí', 'Código com olho de designer', 'Trajetória', 'Vamos conversar?'].map((t) =>
      titulos.indexOf(t),
    );
    expect([...ordem].sort((a, b) => a - b)).toEqual(ordem);
  });
});
