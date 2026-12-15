import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConteudoProvider } from '../../content/conteudo';
import { conteudoFicticio } from '../../test/conteudo-ficticio';
import type { Conteudo } from '../../content/schema';
import Qualification from './Qualification';

/* Trajetória (BL-13, BL-57): uma lista única, trabalho e educação juntos, da mais recente para a mais antiga. */

const comExperiencias = (experiencias: Conteudo['experiencias']): Conteudo => ({ ...conteudoFicticio, experiencias });

const renderizar = (conteudo: Conteudo = conteudoFicticio) =>
  render(
    <ConteudoProvider conteudo={conteudo}>
      <Qualification />
    </ConteudoProvider>,
  );

const lista = () => screen.getByRole('list', { name: 'Trajetória' });

describe('Trajetória (BL-57)', () => {
  it('uma lista ordenada com trabalho e educação juntos, da mais recente para a mais antiga', () => {
    renderizar(
      comExperiencias([
        { tipo: 'trabalho', cargo: 'Cargo Antigo', instituicao: 'Empresa A', periodo: '2018 - 2019', inicio: '2018' },
        { tipo: 'educacao', cargo: 'Curso Meio', instituicao: 'Escola', periodo: '2021 - 2022', inicio: '2021-06' },
        { tipo: 'trabalho', cargo: 'Cargo Novo', instituicao: 'Empresa B', periodo: '2023 - Atual', inicio: '2023-02' },
      ]),
    );
    expect(lista().tagName).toBe('OL');
    expect(
      within(lista())
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Cargo Novo', 'Curso Meio', 'Cargo Antigo']);
  });

  it('cada linha: período em mono, cargo, instituição e a etiqueta do tipo, com linha entre os itens', () => {
    renderizar();
    const [trabalho, educacao] = within(lista()).getAllByRole('listitem');
    expect(trabalho).toHaveClass('border-t');
    const periodo = within(trabalho).getByText('2020 — 2021');
    expect(periodo).toHaveClass('font-titulo', 'uppercase');
    expect(within(trabalho).getByRole('heading', { level: 3, name: 'Cargo Fictício' })).toHaveClass('font-texto');
    expect(within(trabalho).getByText('Empresa Exemplo')).toBeInTheDocument();
    expect(within(trabalho).getByText('Trabalho')).toHaveClass('uppercase', 'text-destaque');
    expect(within(educacao).getByText('Educação')).toBeInTheDocument();
    expect(within(educacao).getByText('2019 — Atual')).toBeInTheDocument();
  });

  it('sem abas, ícones nem linha do tempo em zigue-zague', () => {
    const { container } = renderizar();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(container.querySelector('svg, .qualification__rounder, .qualification__content')).toBeNull();
  });

  it('as colunas da linha empilham no celular (flex-wrap)', () => {
    renderizar();
    for (const li of within(lista()).getAllByRole('listitem')) expect(li).toHaveClass('flex', 'flex-wrap');
  });
});
