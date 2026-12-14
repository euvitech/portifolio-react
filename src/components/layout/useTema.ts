import { useEffect, useState } from 'react';
import { useConteudo } from '../../content/conteudo';
import { aparelhoEscuro, aplicarTema, guardarTema, temaGuardado, temaInicial, type Tema } from './tema';

/** Tema ativo e a troca, que vale para o <html> e fica guardada no navegador. */
export function useTema(): [Tema, () => void] {
  const { aparencia } = useConteudo();
  const [tema, setTema] = useState<Tema>(() => temaInicial(temaGuardado(), aparencia.temaPadrao, aparelhoEscuro()));

  useEffect(() => {
    aplicarTema(tema);
  }, [tema]);

  const alternar = () => {
    const novo: Tema = tema === 'escuro' ? 'claro' : 'escuro';
    guardarTema(novo);
    setTema(novo);
  };

  return [tema, alternar];
}
