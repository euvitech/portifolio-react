import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import type { Conteudo } from '../../content/schema';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import About from './About';

/* Sobre (BL-13, BL-56): texto e números à esquerda, habilidades agrupadas à direita, tudo do conteúdo. */

const renderizar = (conteudo: Conteudo = conteudoFicticio) =>
  render(
    <ConteudoProvider conteudo={conteudo}>
      <About />
    </ConteudoProvider>,
  );

const comConteudo = (mudar: Partial<Conteudo>): Conteudo => ({ ...conteudoFicticio, ...mudar });

describe('Sobre (BL-56)', () => {
  it('o texto vira um parágrafo por bloco separado por linha em branco', () => {
    renderizar(
      comConteudo({ perfil: { ...conteudoFicticio.perfil, sobre: 'Primeiro bloco fictício.\n\nSegundo bloco fictício.' } }),
    );
    const primeiro = screen.getByText('Primeiro bloco fictício.');
    const segundo = screen.getByText('Segundo bloco fictício.');
    expect(primeiro.tagName).toBe('P');
    expect(segundo.tagName).toBe('P');
    expect(primeiro).not.toBe(segundo);
  });

  it('os números: valor grande em mono 300 e rótulo embaixo, numa lista com nome', () => {
    renderizar(
      comConteudo({
        numeros: [
          { titulo: 'anos fictícios', valor: '12' },
          { titulo: 'projetos fictícios', valor: '+7' },
        ],
      }),
    );
    const lista = screen.getByRole('list', { name: 'Em números' });
    const valor = within(lista).getByText('12');
    expect(valor).toHaveClass('font-titulo', 'font-light');
    const rotulo = within(lista).getByText('anos fictícios');
    expect(valor.compareDocumentPosition(rotulo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(lista).getAllByRole('listitem')).toHaveLength(2);
    expect(within(lista).getByText('+7')).toBeInTheDocument();
  });

  it('habilidades por grupo, em maiúsculas, com os nomes juntos e o nível depois do travessão', () => {
    renderizar(
      comConteudo({
        habilidades: [
          {
            grupo: 'Grupo Fictício',
            itens: [
              { nome: 'Ferramenta A', nivel: 'Avançado' },
              { nome: 'Ferramenta B', nivel: 'Básico' },
              { nome: 'Ferramenta C', nivel: 'Avançado' },
            ],
          },
        ],
      }),
    );
    const bloco = within(screen.getByRole('region', { name: 'Habilidades' }));
    expect(bloco.getByRole('heading', { level: 3, name: 'Grupo Fictício' })).toHaveClass('uppercase');
    const linhas = bloco.getAllByRole('listitem').map((li) => li.textContent);
    expect(linhas).toEqual(['Ferramenta A · Ferramenta C — avançado', 'Ferramenta B — básico']);
  });

  it('a chave Habilidades da Aparência tira só o bloco de habilidades', () => {
    renderizar(
      comConteudo({
        aparencia: { ...conteudoFicticio.aparencia, secoes: { ...conteudoFicticio.aparencia.secoes, habilidades: false } },
      }),
    );
    expect(screen.queryByRole('region', { name: 'Habilidades' })).not.toBeInTheDocument();
    expect(screen.getByText(conteudoFicticio.perfil.sobre)).toBeInTheDocument();
  });

  it('sem os restos do modelo antigo: ilustração, cartões com ícone e "Download CV"', () => {
    const { container } = renderizar();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /download cv/i })).not.toBeInTheDocument();
    expect(container.querySelector('svg, .about__box, .about__img')).toBeNull();
  });
});
