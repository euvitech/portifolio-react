import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App (BL-01)', () => {
  it('renderiza o nome no topo', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: /Vinicius P\./ })).toBeInTheDocument();
  });

  it('renderiza as seções na ordem do design: início, projetos, sobre, experiência e contato (BL-54)', () => {
    const { container } = render(<App />);
    const ordem = [...container.querySelectorAll('main section[id]')].map((s) => s.id);
    expect(ordem.filter((id) => ['inicio', 'projetos', 'sobre', 'experiencia', 'contato'].includes(id))).toEqual([
      'inicio',
      'projetos',
      'sobre',
      'experiencia',
      'contato',
    ]);
  });

  it('serviços não é mais uma seção do site (ADR-008)', () => {
    const { container } = render(<App />);
    expect(container.querySelector('#services, #servicos')).toBeNull();
    expect(screen.queryByRole('heading', { name: /servi[çc]os/i })).toBeNull();
  });

  it('mantém o formulário de contato com nome, e-mail e projeto', () => {
    const { container } = render(<App />);
    // O início também tem um formulário (a barra de comando, BL-11): o de contato fica em #contato.
    const form = container.querySelector('#contato form');
    expect(form).not.toBeNull();
    for (const nome of ['name', 'email', 'project']) {
      expect(form?.querySelector(`[name="${nome}"]`), `campo ${nome}`).not.toBeNull();
    }
  });
});
