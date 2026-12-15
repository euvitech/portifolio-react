/*
 * Sobre (BL-56): no design, as habilidades de um grupo aparecem numa linha por nível
 * ("HTML · CSS · JavaScript — avançado"), do nível mais alto ao mais baixo.
 */

export type Habilidade = { nome: string; nivel: string };
export type LinhaDeNivel = { nomes: string[]; nivel: string };

const ORDEM = ['avançado', 'intermediário', 'básico'];

export function agruparPorNivel(itens: Habilidade[]): LinhaDeNivel[] {
  const linhas: LinhaDeNivel[] = [];
  for (const { nome, nivel } of itens) {
    const chave = nivel.trim().toLocaleLowerCase('pt-BR');
    const linha = linhas.find((l) => l.nivel === chave);
    if (linha) linha.nomes.push(nome);
    else linhas.push({ nomes: [nome], nivel: chave });
  }
  // Conhecidos na ordem fixa; desconhecidos depois, na ordem em que apareceram (sort é estável).
  const posicao = (nivel: string) => (ORDEM.includes(nivel) ? ORDEM.indexOf(nivel) : ORDEM.length);
  return linhas.sort((a, b) => posicao(a.nivel) - posicao(b.nivel));
}
