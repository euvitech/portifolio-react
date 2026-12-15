import { useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import type { Conteudo } from '../content/schema';
import { salvarConteudo } from './api';
import { alterado, errosPorCaminho } from './rascunho';

/*
 * O que toda aba do painel tem em comum (BL-19): um rascunho do conteúdo, salvar só a
 * própria parte por cima do que está salvo agora (base), descartar e a barra com o resultado.
 */

export type EstadoSalvar = { tipo: 'parado' } | { tipo: 'salvando' } | { tipo: 'salvo' } | { tipo: 'erro'; mensagem: string };

export const rotuloClasse = 'font-titulo text-nota uppercase tracking-wider text-apoio';
export const campoClasse =
  'w-full rounded-md border border-borda-campo bg-superficie px-13 py-8 text-corpo text-texto aria-[invalid=true]:border-erro';
export const botaoPequeno =
  'inline-flex min-h-alvo min-w-alvo items-center justify-center rounded-md border border-borda-campo px-8 text-texto disabled:opacity-40';

export type PropsDaAba = {
  inicial: Conteudo;
  /** O que está salvo agora, se outra aba salvou depois de abrir esta. Esta aba salva só a sua parte por cima. */
  base?: Conteudo;
  onSalvo?: (c: Conteudo) => void;
  /** Avisa o painel quando a aba passa a ter (ou deixa de ter) alteração não salva (BL-20). */
  onSujo?: (sujo: boolean) => void;
};

/** Mantém o painel sabendo se a aba tem alteração não salva (BL-20). */
export function useAvisarSujo(sujo: boolean, onSujo?: (sujo: boolean) => void) {
  useEffect(() => {
    onSujo?.(sujo);
  }, [sujo, onSujo]);
}

type Opcoes<K extends keyof Conteudo> = PropsDaAba & {
  /** As partes do conteúdo que esta aba edita e salva. */
  partes: K[];
};

export function useAba<K extends keyof Conteudo>({ inicial, base, onSalvo, onSujo, partes }: Opcoes<K>) {
  const [salvo, setSalvo] = useState(inicial);
  const [rascunho, setRascunhoBruto] = useState(inicial);
  const [tentouSalvar, setTentouSalvar] = useState(false);
  const [estado, setEstado] = useState<EstadoSalvar>({ tipo: 'parado' });
  const [focar, setFocar] = useState<string | null>(null);

  useEffect(() => {
    if (!focar) return;
    document.getElementById(focar)?.focus();
    setFocar(null);
  }, [focar]);

  const setRascunho: Dispatch<SetStateAction<Conteudo>> = (valor) => {
    setRascunhoBruto(valor);
    setEstado((atual) => (atual.tipo === 'salvando' ? atual : { tipo: 'parado' }));
  };

  /** primeiroErro devolve o id do campo a focar, se houver erro na aba; aí não salva. */
  const salvar = async (primeiroErro: () => string | null) => {
    setTentouSalvar(true);
    const campo = primeiroErro();
    if (campo) {
      setFocar(campo);
      return;
    }
    const novo = { ...(base ?? salvo) };
    for (const parte of partes) novo[parte] = rascunho[parte];
    const outros = Object.entries(errosPorCaminho(novo));
    if (outros.length > 0) {
      setEstado({ tipo: 'erro', mensagem: outros.map(([caminho, msg]) => `${caminho}: ${msg}`).join('; ') });
      return;
    }
    setEstado({ tipo: 'salvando' });
    try {
      await salvarConteudo(novo);
      setSalvo(novo);
      setRascunhoBruto(novo);
      setTentouSalvar(false);
      setEstado({ tipo: 'salvo' });
      onSalvo?.(novo);
    } catch (erro) {
      setEstado({ tipo: 'erro', mensagem: erro instanceof Error ? erro.message : String(erro) });
    }
  };

  const descartar = () => {
    setRascunhoBruto(salvo);
    setTentouSalvar(false);
    setEstado({ tipo: 'parado' });
  };

  const sujo = alterado(salvo, rascunho);
  useAvisarSujo(sujo, onSujo);

  return {
    salvo,
    rascunho,
    setRascunho,
    erros: errosPorCaminho(rascunho),
    sujo,
    tentouSalvar,
    estado,
    salvar,
    descartar,
    focar: setFocar,
  };
}

/** Resultado do último salvar e os botões Salvar e Descartar (Salvar é o submit do formulário). */
export function BarraSalvar({ estado, sujo, onDescartar }: { estado: EstadoSalvar; sujo: boolean; onDescartar: () => void }) {
  const salvando = estado.tipo === 'salvando';
  return (
    <>
      {estado.tipo === 'salvo' && (
        <p role="status" className="rounded-md border border-linha p-13">
          Salvo em src/content/portfolio.json. Para publicar: revise o git diff, faça o commit, o git push e o PR.
        </p>
      )}
      {estado.tipo === 'erro' && (
        <p role="alert" className="flex flex-col gap-5 rounded-md border border-erro p-13 text-erro">
          <span>Não foi possível salvar: {estado.mensagem}</span>
          <span>Suas alterações continuam aqui: corrija o que for preciso e salve de novo.</span>
        </p>
      )}
      <div className="flex flex-wrap gap-13">
        <button
          type="submit"
          disabled={!sujo || salvando}
          className="min-h-alvo rounded-md bg-destaque px-21 font-titulo text-sobre-destaque disabled:opacity-50"
        >
          {salvando ? 'Salvando…' : 'Salvar'}
        </button>
        <button
          type="button"
          onClick={onDescartar}
          disabled={!sujo || salvando}
          className="min-h-alvo rounded-md border border-borda-campo px-21 font-titulo text-texto disabled:opacity-50"
        >
          Descartar
        </button>
      </div>
    </>
  );
}

/** Rótulo visível, controle e erro em texto logo abaixo, ligado por aria-describedby. */
export function Campo({
  rotulo,
  idCampo,
  erro,
  children,
}: {
  rotulo: string;
  idCampo: string;
  erro?: string;
  children: (props: { id: string; className: string; 'aria-invalid'?: 'true'; 'aria-describedby'?: string }) => ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      <label htmlFor={idCampo} className={rotuloClasse}>
        {rotulo}
      </label>
      {children({
        id: idCampo,
        className: campoClasse,
        'aria-invalid': erro ? 'true' : undefined,
        'aria-describedby': erro ? `${idCampo}-erro` : undefined,
      })}
      {erro && (
        <span id={`${idCampo}-erro`} className="text-nota text-erro">
          {erro}
        </span>
      )}
    </div>
  );
}
