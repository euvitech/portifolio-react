import type { Conteudo } from '../../content/schema';

type Secao = keyof Conteudo['aparencia']['secoes'];

/** Seções da página na ordem em que aparecem, com a âncora e o rótulo da navegação. */
export const SECOES: { id: Secao; ancora: string; rotulo: string }[] = [
  { id: 'sobre', ancora: 'about', rotulo: 'Sobre' },
  { id: 'habilidades', ancora: 'skills', rotulo: 'Habilidades' },
  { id: 'servicos', ancora: 'services', rotulo: 'Serviços' },
  { id: 'trajetoria', ancora: 'qualification', rotulo: 'Trajetória' },
  { id: 'projetos', ancora: 'portfolio', rotulo: 'Projetos' },
  { id: 'contato', ancora: 'contact', rotulo: 'Contato' },
];
