/*
 * Barra de comando do início (BL-11). Função pura: recebe o texto e as seções ligadas no
 * conteúdo e diz o que fazer. Seção desligada não vira atalho nem aparece na ajuda.
 */

export type SecoesDaBarra = {
  sobre: boolean;
  projetos: boolean;
  habilidades: boolean;
  aprendizado: boolean;
  trajetoria: boolean;
  contato: boolean;
};

export type Acao = { tipo: 'ir'; destino: string } | { tipo: 'cv' } | { tipo: 'ajuda'; mensagem: string };

const ATALHOS: { comando: string; outros?: string[]; secao: keyof SecoesDaBarra; destino: string }[] = [
  { comando: 'projetos', secao: 'projetos', destino: 'projetos' },
  { comando: 'sobre', secao: 'sobre', destino: 'sobre' },
  { comando: 'stack', outros: ['habilidades', 'tecnologias'], secao: 'habilidades', destino: 'stack' },
  { comando: 'agora', outros: ['treinamento', 'estudos'], secao: 'aprendizado', destino: 'agora' },
  { comando: 'experiência', outros: ['experiencia'], secao: 'trajetoria', destino: 'experiencia' },
  { comando: 'contato', secao: 'contato', destino: 'contato' },
];

/** Comandos que existem agora, na ordem da ajuda. */
export function comandosDisponiveis(secoes: SecoesDaBarra): string[] {
  return [...ATALHOS.filter((a) => secoes[a.secao]).map((a) => a.comando), 'cv'];
}

export function interpretarComando(texto: string, secoes: SecoesDaBarra): Acao {
  const comando = texto.trim().replace(/^\//, '').trim().toLowerCase();
  const lista = comandosDisponiveis(secoes).join(', ');
  if (!comando) return { tipo: 'ajuda', mensagem: `Digite um comando e aperte Enter: ${lista}.` };
  if (comando === 'ajuda' || comando === 'help') return { tipo: 'ajuda', mensagem: `Comandos: ${lista}.` };
  if (comando === 'cv') return { tipo: 'cv' };
  const atalho = ATALHOS.find((a) => (a.comando === comando || a.outros?.includes(comando)) && secoes[a.secao]);
  if (atalho) return { tipo: 'ir', destino: atalho.destino };
  return { tipo: 'ajuda', mensagem: `Comando "${texto.trim()}" não existe. Tente: ${lista}.` };
}
