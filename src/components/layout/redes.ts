import type { Conteudo } from '../../content/schema';
import type { NomeDoIcone } from '../icones/svgs';

type Rede = Conteudo['links'][number]['rede'];

/** Nome legível e ícone (desenho da Unicons) de cada rede aceita pelo schema. */
export const REDES: Record<Rede, { nome: string; icone: NomeDoIcone }> = {
  instagram: { nome: 'Instagram', icone: 'uil-instagram' },
  linkedin: { nome: 'LinkedIn', icone: 'uil-linkedin-alt' },
  github: { nome: 'GitHub', icone: 'uil-github-alt' },
  behance: { nome: 'Behance', icone: 'uil-behance' },
  dribbble: { nome: 'Dribbble', icone: 'uil-dribbble' },
  youtube: { nome: 'YouTube', icone: 'uil-youtube' },
  site: { nome: 'Site', icone: 'uil-globe' },
};
