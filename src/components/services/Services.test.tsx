import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import Services from './Services';

/* Serviços (BL-24): "Ver mais" e "Fechar" eram <span> e <i> com clique, fora do alcance do teclado. */

const renderizar = () =>
  render(
    <ConteudoProvider conteudo={conteudoFicticio}>
      <Services />
    </ConteudoProvider>,
  );
const verMais = () => screen.getByRole('button', { name: 'Ver mais sobre Serviço Fictício' });

describe('Serviços: detalhes pelo teclado (BL-24)', () => {
  it('"Ver mais" é um botão, e os detalhes só existem depois de abrir', () => {
    renderizar();
    expect(verMais()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('abrir mostra um diálogo com o nome do serviço, e o foco vai para "Fechar"', () => {
    renderizar();
    fireEvent.click(verMais());
    const dialogo = screen.getByRole('dialog', { name: 'Serviço Fictício' });
    expect(dialogo).toHaveAttribute('aria-modal', 'true');
    expect(within(dialogo).getByText('Item fictício 1')).toBeInTheDocument();
    expect(within(dialogo).getByRole('button', { name: 'Fechar' })).toHaveFocus();
    expect(verMais()).toHaveAttribute('aria-expanded', 'true');
  });

  it('"Fechar" fecha e devolve o foco ao "Ver mais"', () => {
    renderizar();
    fireEvent.click(verMais());
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(verMais()).toHaveFocus();
  });

  it('Esc fecha e devolve o foco ao "Ver mais"', () => {
    renderizar();
    fireEvent.click(verMais());
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(verMais()).toHaveFocus();
  });

  it('clicar no véu, fora do quadro, fecha', () => {
    renderizar();
    fireEvent.click(verMais());
    fireEvent.click(screen.getByTestId('servicos-veu'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
