import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App (BL-01)', () => {
  it('renderiza o nome no topo', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: /Vinicius P\./ })).toBeInTheDocument();
  });

  it('renderiza as seções do site', () => {
    const { container } = render(<App />);
    for (const id of ['home', 'about', 'skills', 'services', 'portfolio', 'contact']) {
      expect(container.querySelector(`section#${id}`), `seção #${id}`).not.toBeNull();
    }
  });

  it('mantém o formulário de contato com nome, e-mail e projeto', () => {
    const { container } = render(<App />);
    // O início também tem um formulário (a barra de comando, BL-11): o de contato fica em #contact.
    const form = container.querySelector('#contact form');
    expect(form).not.toBeNull();
    for (const nome of ['name', 'email', 'project']) {
      expect(form?.querySelector(`[name="${nome}"]`), `campo ${nome}`).not.toBeNull();
    }
  });
});
