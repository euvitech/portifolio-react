import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import Skills from './Skills';

const conteudo = {
  ...conteudoFicticio,
  habilidades: [
    {
      grupo: 'Grupo Um',
      itens: [
        { nome: 'Habilidade A', nivel: 'Avançado' },
        { nome: 'Habilidade B', nivel: 'Intermediário' },
        { nome: 'Habilidade C', nivel: 'Básico' },
      ],
    },
  ],
};

describe('Skills (BL-13)', () => {
  it('agrupa as habilidades pelo grupo do conteúdo e mostra o nível como texto', () => {
    const { container } = render(
      <ConteudoProvider conteudo={conteudo}>
        <Skills />
      </ConteudoProvider>,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Grupo Um' })).toBeInTheDocument();
    expect(container.querySelectorAll('.skills__content')).toHaveLength(1);
    expect(screen.getByText('Avançado')).toBeInTheDocument();
    expect(screen.getByText('Intermediário')).toBeInTheDocument();
    expect(screen.getByText('Básico')).toBeInTheDocument();
  });

  it('não desenha barra de nível: nada de largura em %, só texto (WCAG 1.4.1)', () => {
    const { container } = render(
      <ConteudoProvider conteudo={conteudo}>
        <Skills />
      </ConteudoProvider>,
    );
    expect(container.querySelector('[style*="width"]')).toBeNull();
  });
});
