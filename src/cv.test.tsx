import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';
import { ConteudoProvider } from './content/conteudo';
import { conteudoFicticio } from './test/conteudo-ficticio';

/* Todo botão de CV baixa o arquivo definido no conteúdo (perfil.cv), não um arquivo fixo no código (BL-15). */

describe('Baixar CV', () => {
  it('todos os links de CV apontam para perfil.cv e baixam o arquivo', () => {
    const conteudo = { ...conteudoFicticio, perfil: { ...conteudoFicticio.perfil, cv: '/uploads/cv/outro-cv.pdf' } };
    render(
      <ConteudoProvider conteudo={conteudo}>
        <App />
      </ConteudoProvider>,
    );
    const links = screen.getAllByRole('link', { name: /CV/ });
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) {
      expect(link).toHaveAttribute('href', '/uploads/cv/outro-cv.pdf');
      expect(link).toHaveAttribute('download');
    }
  });

  it('o nome do arquivo baixado é o do dono, não "cv.pdf" genérico', () => {
    render(
      <ConteudoProvider conteudo={conteudoFicticio}>
        <App />
      </ConteudoProvider>,
    );
    for (const link of screen.getAllByRole('link', { name: /CV/ })) {
      expect(link.getAttribute('download')).toBe('CV - Fulana de Tal.pdf');
    }
  });
});
