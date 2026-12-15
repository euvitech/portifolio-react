import { createContext, useContext, type ReactNode } from 'react';
import dados from './portfolio.json';
import type { Conteudo } from './schema';

/*
 * Único ponto que importa o portfolio.json (ADR-002). Os componentes leem o conteúdo só por
 * useConteudo(); o ConteudoProvider deixa o painel (prévia) e os testes trocarem o conteúdo.
 */

// O schema valida este arquivo no build (servidor/conteudo-no-build.ts) e nos testes; o site só lê.
// Assim o zod não vai para o JS publicado (BL-24).
const conteudoDoRepositorio = dados as Conteudo;
const ContextoConteudo = createContext<Conteudo>(conteudoDoRepositorio);

export function ConteudoProvider({ conteudo, children }: { conteudo: Conteudo; children: ReactNode }) {
  return <ContextoConteudo.Provider value={conteudo}>{children}</ContextoConteudo.Provider>;
}

export function useConteudo(): Conteudo {
  return useContext(ContextoConteudo);
}
