import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';
import { ConteudoProvider } from './content/conteudo';
import { SECOES } from './content/schema';
import { conteudoFicticio } from './test/conteudo-ficticio';
import type { Conteudo } from './content/schema';

// Cada seção da aparência aparece no site só quando o conteúdo a liga (BL-13 e BL-19).
// A chave "habilidades" liga a seção Stack desde a BL-66 (antes era um bloco do Sobre, BL-56).
const ALVO: Record<(typeof SECOES)[number], string> = {
  projetos: 'section#projetos',
  sobre: 'section#sobre',
  habilidades: 'section#stack',
  aprendizado: 'section#agora',
  trajetoria: 'section#experiencia',
  contato: 'section#contato',
};

const comSecoes = (secoes: Partial<Conteudo['aparencia']['secoes']>): Conteudo => ({
  ...conteudoFicticio,
  aparencia: { ...conteudoFicticio.aparencia, secoes: { ...conteudoFicticio.aparencia.secoes, ...secoes } },
});

const renderizar = (conteudo: Conteudo) =>
  render(
    <ConteudoProvider conteudo={conteudo}>
      <App />
    </ConteudoProvider>,
  ).container;

describe('seções desligáveis pelo conteúdo (BL-13)', () => {
  it.each(SECOES)('a seção "%s" some quando o conteúdo a desliga e fica quando liga', (id) => {
    const ligada = renderizar(comSecoes({ [id]: true }));
    expect(ligada.querySelector(ALVO[id]), 'ligada').not.toBeNull();

    const desligada = renderizar(comSecoes({ [id]: false }));
    expect(desligada.querySelector(ALVO[id]), 'desligada').toBeNull();
  });

  it('desligar uma seção não mexe nas outras', () => {
    const container = renderizar(comSecoes({ habilidades: false }));
    expect(container.querySelector('section#sobre')).not.toBeNull();
    expect(container.querySelector('section#contato')).not.toBeNull();
    expect(container.querySelectorAll('main section[id]')).toHaveLength(6);
  });
});
