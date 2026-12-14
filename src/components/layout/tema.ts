export type Tema = 'claro' | 'escuro';
export type TemaPadrao = Tema | 'sistema';

const CHAVE = 'tema';
const valido = (v: unknown): v is Tema => v === 'claro' || v === 'escuro';

/** A escolha guardada vence; sem ela, vale o padrão do conteúdo; "sistema" segue o aparelho. */
export function temaInicial(guardado: string | null, padrao: TemaPadrao, aparelhoEscuro: boolean): Tema {
  if (valido(guardado)) return guardado;
  if (padrao === 'sistema') return aparelhoEscuro ? 'escuro' : 'claro';
  return padrao;
}

export function temaGuardado(): Tema | null {
  try {
    const v = localStorage.getItem(CHAVE);
    return valido(v) ? v : null;
  } catch {
    return null; // navegação privada ou armazenamento bloqueado
  }
}

export function guardarTema(tema: Tema): void {
  try {
    localStorage.setItem(CHAVE, tema);
  } catch {
    // sem armazenamento, o tema vale só nesta visita
  }
}

export function aparelhoEscuro(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function aplicarTema(tema: Tema): void {
  document.documentElement.dataset.tema = tema;
}
