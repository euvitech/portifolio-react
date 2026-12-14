import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import About from './About';

describe('About (BL-13)', () => {
  it('mostra o texto de sobre e os números que vêm do conteúdo, não fixos no componente', () => {
    const conteudo = {
      ...conteudoFicticio,
      perfil: { ...conteudoFicticio.perfil, sobre: 'Texto de sobre escrito só para este teste.' },
      numeros: [{ titulo: 'Anos de estrada', valor: '12 anos fictícios' }],
    };
    render(
      <ConteudoProvider conteudo={conteudo}>
        <About />
      </ConteudoProvider>,
    );
    expect(screen.getByText('Texto de sobre escrito só para este teste.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Anos de estrada' })).toBeInTheDocument();
    expect(screen.getByText('12 anos fictícios')).toBeInTheDocument();
  });

  it('a foto de sobre tem texto alternativo com o nome do conteúdo', () => {
    render(
      <ConteudoProvider conteudo={conteudoFicticio}>
        <About />
      </ConteudoProvider>,
    );
    expect(screen.getByAltText(`Foto de ${conteudoFicticio.perfil.nome}`)).toBeInTheDocument();
  });
});
