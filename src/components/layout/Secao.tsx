import type { ReactNode } from 'react';
import { useConteudo } from '../../content/conteudo';
import { SECOES, numeroDaSecao, type SecaoDaPagina } from './secoes';

type Props = {
  secao: SecaoDaPagina;
  titulo: string;
  /** Controles ao lado do título, como o filtro dos projetos. */
  acoes?: ReactNode;
  /** Coluna à direita (1) ao lado do cabeçalho e do conteúdo (1,618), como o Sobre do design (BL-56). */
  lateral?: ReactNode;
  children: ReactNode;
};

/**
 * Seção da página com o cabeçalho do design (BL-54): rótulo "0N — NOME" em mono verde e título em
 * Inter à esquerda. A seção é nomeada pelo título, e o número segue as seções ligadas no conteúdo.
 */
export default function Secao({ secao, titulo, acoes, lateral, children }: Props) {
  const { secoes } = useConteudo().aparencia;
  const { ancora, rotulo } = SECOES.find((s) => s.id === secao)!;
  const idTitulo = `${ancora}-titulo`;

  const cabecalho = (
    <div className="flex flex-wrap items-end justify-between gap-21">
      <div>
        <p className="font-titulo text-[0.8125rem] tracking-[0.2em] text-destaque">
          {numeroDaSecao(secao, secoes)} — {rotulo.toLocaleUpperCase('pt-BR')}
        </p>
        <h2 id={idTitulo} className="mt-8 font-texto text-subtitulo font-medium text-texto md:text-titulo">
          {titulo}
        </h2>
      </div>
      {acoes}
    </div>
  );

  return (
    <section id={ancora} aria-labelledby={idTitulo} className="border-t border-linha bg-fundo text-texto">
      {lateral ? (
        <div className="mx-auto flex max-w-6xl flex-wrap gap-55 px-21 py-89">
          <div className="flex min-w-0 flex-[1.618_1_420px] flex-col gap-21">
            {cabecalho}
            {children}
          </div>
          <div className="min-w-0 flex-[1_1_300px]">{lateral}</div>
        </div>
      ) : (
        <div className="mx-auto flex max-w-6xl flex-col gap-34 px-21 py-89">
          {cabecalho}
          {children}
        </div>
      )}
    </section>
  );
}
