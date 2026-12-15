import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import type { Conteudo } from '../../content/schema';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import About from './About';

/* Sobre (BL-13, BL-56, BL-66): texto à esquerda e números à direita, tudo do conteúdo. */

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

  it('os números: valor grande em mono 300 e rótulo ao lado, numa lista com nome', () => {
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

  it('os números ficam na coluna da direita, depois do texto (BL-66)', () => {
    renderizar();
    const texto = screen.getByText(conteudoFicticio.perfil.sobre);
    const lista = screen.getByRole('list', { name: 'Em números' });
    expect(lista.parentElement).not.toBe(texto.parentElement);
    expect(texto.compareDocumentPosition(lista) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('as habilidades saíram do Sobre: agora ficam na seção Stack (BL-66)', () => {
    renderizar();
    expect(screen.queryByRole('region', { name: 'Habilidades' })).not.toBeInTheDocument();
    expect(screen.queryByText('Ferramenta X')).not.toBeInTheDocument();
  });

  it('sem os restos do modelo antigo: ilustração, cartões com ícone e "Download CV"', () => {
    const { container } = renderizar();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /download cv/i })).not.toBeInTheDocument();
    expect(container.querySelector('svg, .about__box, .about__img')).toBeNull();
  });
});
