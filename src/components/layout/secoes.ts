import type { Conteudo } from '../../content/schema';

export type SecaoDoConteudo = keyof Conteudo['aparencia']['secoes'];
export type SecaoDaPagina = SecaoDoConteudo;

/**
 * Seções da página na ordem do design (BL-54), com a âncora e o rótulo do menu. A chave
 * "habilidades" do conteúdo liga a seção Stack (BL-66), que mostra as habilidades, e a chave
 * "aprendizado" liga a seção Em treinamento (BL-67), na âncora #agora.
 */
export const SECOES: { id: SecaoDaPagina; ancora: string; rotulo: string }[] = [
  { id: 'projetos', ancora: 'projetos', rotulo: 'Projetos' },
  { id: 'sobre', ancora: 'sobre', rotulo: 'Sobre' },
  { id: 'habilidades', ancora: 'stack', rotulo: 'Stack' },
  { id: 'aprendizado', ancora: 'agora', rotulo: 'Agora' },
  { id: 'trajetoria', ancora: 'experiencia', rotulo: 'Experiência' },
  { id: 'contato', ancora: 'contato', rotulo: 'Contato' },
];

/** Rótulo de cada chave de seção na aba Aparência do painel, na ordem da página. */
export const ROTULOS_NO_PAINEL: { id: SecaoDoConteudo; rotulo: string }[] = [
  { id: 'projetos', rotulo: 'Projetos' },
  { id: 'sobre', rotulo: 'Sobre' },
  { id: 'habilidades', rotulo: 'Stack' },
  { id: 'aprendizado', rotulo: 'Agora' },
  { id: 'trajetoria', rotulo: 'Experiência' },
  { id: 'contato', rotulo: 'Contato' },
];

/** Número da seção entre as ligadas ("01", "02"…), como no rótulo do design. */
export function numeroDaSecao(id: SecaoDaPagina, ligadas: Conteudo['aparencia']['secoes']): string {
  const posicao = SECOES.filter((s) => ligadas[s.id]).findIndex((s) => s.id === id);
  return String(posicao + 1).padStart(2, '0');
}
