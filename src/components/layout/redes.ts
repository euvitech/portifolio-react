import type { Conteudo } from '../../content/schema';

type Rede = Conteudo['links'][number]['rede'];

/** Nome legível e ícone (Unicons) de cada rede aceita pelo schema. */
export const REDES: Record<Rede, { nome: string; icone: string }> = {
  instagram: { nome: 'Instagram', icone: 'uil uil-instagram' },
  linkedin: { nome: 'LinkedIn', icone: 'uil uil-linkedin-alt' },
  github: { nome: 'GitHub', icone: 'uil uil-github-alt' },
  behance: { nome: 'Behance', icone: 'uil uil-behance' },
  dribbble: { nome: 'Dribbble', icone: 'uil uil-dribbble' },
  youtube: { nome: 'YouTube', icone: 'uil uil-youtube' },
  site: { nome: 'Site', icone: 'uil uil-globe' },
};
