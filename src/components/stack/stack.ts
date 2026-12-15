/*
 * Regras da seção Stack (BL-66), sem React: o nível de cada tecnologia vira um ícone (cheio, meio
 * ou vazio), e o radar junta as tecnologias de todos os grupos, destacando as da frente escolhida.
 */
import type { Conteudo } from '../../content/schema';

export type Icone = 'cheio' | 'meio' | 'vazio';
export type Ficha = { nome: string; nivel: string; icone: Icone; ativa: boolean };

const semAcento = (t: string) =>
  t
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();

export function iconeDoNivel(nivel: string): Icone {
  const n = semAcento(nivel);
  if (n === 'avancado') return 'cheio';
  if (n === 'intermediario') return 'meio';
  return 'vazio';
}

export function radar(habilidades: Conteudo['habilidades'], grupoAtivo: string | undefined): Ficha[] {
  return habilidades.flatMap((g) =>
    g.itens.map((h) => ({
      nome: h.nome,
      nivel: h.nivel.trim().toLocaleLowerCase('pt-BR'),
      icone: iconeDoNivel(h.nivel),
      ativa: g.grupo === grupoAtivo,
    })),
  );
}
