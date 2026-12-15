import { useState } from 'react';
import { useConteudo } from '../../content/conteudo';
import { SECOES, numeroDaSecao } from '../layout/secoes';
import { radar, type Icone } from './stack';

const ESPIRAL = 'M0 100A100 100 0 0 1 100 0A61.8 61.8 0 0 1 161.8 61.8A38.2 38.2 0 0 1 123.6 100A23.6 23.6 0 0 1 100 76.4';

const NIVEIS: { icone: Icone; nome: string }[] = [
  { icone: 'cheio', nome: 'avançado' },
  { icone: 'meio', nome: 'intermediário' },
  { icone: 'vazio', nome: 'básico' },
];

/** Círculo cheio, meio ou vazio: o nível sem depender de cor. */
const IconeDoNivel = ({ icone }: { icone: Icone }) => (
  <svg
    width="11"
    height="11"
    viewBox="0 0 12 12"
    aria-hidden="true"
    focusable="false"
    data-nivel={icone}
    className="shrink-0 text-destaque"
  >
    <circle cx="6" cy="6" r="4.75" fill={icone === 'cheio' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" />
    <path d="M6 1.25a4.75 4.75 0 0 0 0 9.5z" fill={icone === 'vazio' ? 'none' : 'currentColor'} />
  </svg>
);

const Visto = () => (
  <svg
    width="21"
    height="21"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className="text-destaque"
  >
    <circle cx="12" cy="12" r="9.5" />
    <path d="M8 12.5l2.6 2.6L16 9.5" />
  </svg>
);

/**
 * Seção Stack (BL-66), "O que eu domino": à esquerda (1) o card com rótulo, título, abas por frente
 * e a legenda dos níveis; à direita (1,618) as capacidades da frente escolhida e o radar com todas
 * as tecnologias de `habilidades`, as da frente escolhida destacadas.
 */
export default function Stack() {
  const { habilidades, stack, aparencia } = useConteudo();
  const [escolhida, setEscolhida] = useState(0);
  const { ancora, rotulo } = SECOES.find((s) => s.id === 'habilidades')!;
  const idTitulo = `${ancora}-titulo`;

  const frente = stack.frentes[Math.min(escolhida, stack.frentes.length - 1)];
  const fichas = radar(habilidades, frente?.grupo);

  return (
    <section id={ancora} aria-labelledby={idTitulo} className="border-t border-linha bg-fundo text-texto">
      <div className="mx-auto flex max-w-6xl flex-wrap gap-21 px-21 py-89">
        <div className="relative flex min-w-0 flex-[1_1_300px] flex-col gap-21 overflow-hidden rounded-[21px] border border-linha bg-superficie p-34">
          <p className="font-titulo text-[0.8125rem] tracking-[0.2em] text-destaque">
            {numeroDaSecao('habilidades', aparencia.secoes)} — {rotulo.toLocaleUpperCase('pt-BR')}
          </p>
          <h2 id={idTitulo} className="font-texto text-subtitulo font-medium text-texto md:text-titulo">
            O que eu domino, do pixel ao código.
          </h2>
          <p className="text-corpo text-apoio">Escolha uma frente para ver o que uso no dia a dia e como aplico.</p>

          {stack.frentes.length > 0 && (
            <div role="group" aria-label="Frente de trabalho" className="flex flex-wrap gap-8">
              {stack.frentes.map((f, i) => (
                <button
                  key={f.nome}
                  type="button"
                  aria-pressed={f === frente}
                  onClick={() => setEscolhida(i)}
                  className="min-h-alvo cursor-pointer rounded-full border border-borda-campo bg-transparent px-21 font-titulo text-[0.75rem] tracking-[0.12em] text-texto uppercase aria-pressed:border-destaque aria-pressed:bg-destaque aria-pressed:text-sobre-destaque"
                >
                  {f.nome}
                </button>
              ))}
            </div>
          )}

          <div className="relative mt-auto pt-89">
            <svg
              viewBox="0 0 161.8 100"
              aria-hidden="true"
              focusable="false"
              className="absolute -right-34 -bottom-34 h-auto w-3/4 text-destaque opacity-25"
            >
              <path d={ESPIRAL} fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            </svg>
            <ul
              aria-label="Níveis"
              className="relative flex flex-wrap items-center gap-x-21 gap-y-5 font-titulo text-[0.75rem] tracking-[0.08em] text-apoio"
            >
              {NIVEIS.map((n) => (
                <li key={n.icone} className="flex items-center gap-8">
                  <IconeDoNivel icone={n.icone} />
                  {n.nome}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex min-w-0 flex-[1.618_1_420px] flex-col gap-21">
          {frente && (
            <ul aria-label={`O que eu faço em ${frente.nome}`} className="grid gap-21 md:grid-cols-2">
              {frente.capacidades.map((c) => (
                <li key={c.titulo} className="flex flex-col gap-8 rounded-[21px] border border-linha bg-superficie p-21">
                  <Visto />
                  <h3 className="mt-5 font-texto text-[1.0625rem] font-semibold text-texto">{c.titulo}</h3>
                  <p className="text-[0.875rem] leading-[1.6] text-apoio">{c.texto}</p>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-col gap-13 rounded-[21px] border border-linha bg-superficie p-21">
            <p className="font-titulo text-[0.75rem] tracking-[0.2em] text-destaque uppercase">Radar de tecnologias</p>
            <ul aria-label="Tecnologias" className="flex flex-wrap gap-8">
              {fichas.map((f) => (
                <li
                  key={f.nome}
                  data-ativa={f.ativa}
                  className={`flex min-h-[2.25rem] items-center gap-8 rounded-full border px-13 text-[0.875rem] text-texto ${
                    f.icone === 'vazio' ? 'border-dashed' : ''
                  } ${f.ativa ? 'border-destaque bg-realce' : 'border-borda-campo'}`}
                >
                  <IconeDoNivel icone={f.icone} />
                  {f.nome}
                  <span className="sr-only">, {f.nivel}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
