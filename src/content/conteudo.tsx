import { createContext, useContext, type ReactNode } from 'react';
import dados from './portfolio.json';
import { validarConteudo, type Conteudo } from './schema';

/*
 * Único ponto que importa o portfolio.json (ADR-002). Os componentes leem o conteúdo só por
 * useConteudo(); o ConteudoProvider deixa o painel (prévia) e os testes trocarem o conteúdo.
 */

function carregar(): Conteudo {
  const resultado = validarConteudo(dados);
  if (!resultado.ok) {
    throw new Error(`src/content/portfolio.json inválido:\n${resultado.erros.join('\n')}`);
  }
  return resultado.conteudo;
}

const conteudoDoRepositorio = carregar();
const ContextoConteudo = createContext<Conteudo>(conteudoDoRepositorio);

export function ConteudoProvider({ conteudo, children }: { conteudo: Conteudo; children: ReactNode }) {
  return <ContextoConteudo.Provider value={conteudo}>{children}</ContextoConteudo.Provider>;
}

export function useConteudo(): Conteudo {
  return useContext(ContextoConteudo);
}
