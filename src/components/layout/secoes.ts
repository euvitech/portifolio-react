import type { Conteudo } from '../../content/schema';

export type SecaoDoConteudo = keyof Conteudo['aparencia']['secoes'];
export type SecaoDaPagina = Exclude<SecaoDoConteudo, 'habilidades'>;

/**
 * Seções da página na ordem do design (BL-54), com a âncora e o rótulo do menu. Habilidades não é
 * seção própria: fica dentro do Sobre (BL-56), e por isso não entra no menu nem na numeração.
 */
export const SECOES: { id: SecaoDaPagina; ancora: string; rotulo: string }[] = [
  { id: 'projetos', ancora: 'projetos', rotulo: 'Projetos' },
  { id: 'sobre', ancora: 'sobre', rotulo: 'Sobre' },
  { id: 'trajetoria', ancora: 'experiencia', rotulo: 'Experiência' },
  { id: 'contato', ancora: 'contato', rotulo: 'Contato' },
];

/** Rótulo de cada chave de seção na aba Aparência do painel, na ordem da página. */
export const ROTULOS_NO_PAINEL: { id: SecaoDoConteudo; rotulo: string }[] = [
  { id: 'projetos', rotulo: 'Projetos' },
  { id: 'sobre', rotulo: 'Sobre' },
  { id: 'habilidades', rotulo: 'Habilidades' },
  { id: 'trajetoria', rotulo: 'Experiência' },
  { id: 'contato', rotulo: 'Contato' },
];

/** Número da seção entre as ligadas ("01", "02"…), como no rótulo do design. */
export function numeroDaSecao(id: SecaoDaPagina, ligadas: Conteudo['aparencia']['secoes']): string {
  const posicao = SECOES.filter((s) => ligadas[s.id]).findIndex((s) => s.id === id);
  return String(posicao + 1).padStart(2, '0');
}
