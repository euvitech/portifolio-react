import { useState, type ReactNode } from 'react';
import { useConteudo } from '../../content/conteudo';
import type { Projeto } from '../../content/schema';
import Secao from '../layout/Secao';
import { SECOES } from '../layout/secoes';
import { ancoraDoPlano, deslocamento, limitarPosicao, totalDePosicoes, visivelNaPosicao } from './carrossel';
import { projetosVisiveis } from './projetos';
import { useCardsPorVista } from './useCardsPorVista';

const numero = (i: number) => String(i + 1).padStart(2, '0');

const Seta = ({ d }: { d: string }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={d} />
  </svg>
);

const botaoSeta =
  'flex size-alvo cursor-pointer items-center justify-center rounded-full border border-borda-campo bg-transparent text-texto disabled:cursor-default disabled:opacity-40';

const Selo = ({ n }: { n: string }) => (
  <span className="absolute top-13 left-13 rounded-lg bg-fundo px-8 py-5 font-titulo text-[0.75rem] tracking-[0.1em] text-destaque">
    {n}
  </span>
);

const Rodape = ({ rotulo, children }: { rotulo: string; children: ReactNode }) => (
  <div className="mt-auto flex items-center justify-between gap-13 pt-13 font-titulo text-[0.6875rem] tracking-[0.16em]">
    <span className="text-apoio uppercase">{rotulo}</span>
    {children}
  </div>
);

const linkDoCard = 'inline-flex min-h-alvo items-center text-[0.75rem] tracking-[0.14em] text-destaque uppercase';

const CardProjeto = ({ projeto, n }: { projeto: Projeto; n: string }) => (
  <article
    aria-labelledby={`projeto-${projeto.id}`}
    className="flex h-full flex-col overflow-hidden rounded-[21px] border border-linha bg-superficie"
  >
    <div className="relative">
      <img
        src={projeto.capa}
        alt={`Capa do projeto ${projeto.titulo}`}
        // Proporção áurea: o navegador reserva o espaço antes de baixar a imagem (BL-24).
        width={640}
        height={396}
        loading="lazy"
        decoding="async"
        className="aspect-aurea h-auto w-full object-cover"
      />
      <Selo n={n} />
    </div>
    <div className="flex grow flex-col gap-8 p-21">
      <h3 id={`projeto-${projeto.id}`} className="font-texto text-[1.125rem] font-semibold text-texto">
        {projeto.titulo}
      </h3>
      {projeto.descricao && <p className="text-[0.875rem] leading-[1.6] text-apoio">{projeto.descricao}</p>}
      <Rodape rotulo={projeto.categoria}>
        <a href={projeto.link} target="_blank" rel="noopener noreferrer" className={linkDoCard}>
          Ver projeto <span className="sr-only">{projeto.titulo} (abre em nova aba)</span>
          <span aria-hidden="true">&nbsp;→</span>
        </a>
      </Rodape>
    </div>
  </article>
);

/** Último card: o próximo projeto ainda em construção, com a espiral áurea, levando à seção Agora. */
const CardProximo = ({ n, ancora }: { n: string; ancora: string }) => (
  <article
    aria-labelledby="projeto-proximo"
    className="flex h-full flex-col overflow-hidden rounded-[21px] border border-dashed border-borda-campo"
  >
    <div className="relative aspect-aurea border-b border-dashed border-borda-campo text-destaque">
      <svg viewBox="0 0 161.8 100" aria-hidden="true" focusable="false" className="absolute inset-0 size-full">
        <path
          d="M100 0V100M100 61.8H161.8M138.2 61.8V100"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.25"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M0 100A100 100 0 0 1 100 0A61.8 61.8 0 0 1 161.8 61.8A38.2 38.2 0 0 1 123.6 100A23.6 23.6 0 0 1 100 76.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <Selo n={n} />
    </div>
    <div className="flex grow flex-col gap-8 p-21">
      <h3 id="projeto-proximo" className="font-texto text-[1.125rem] font-semibold text-texto">
        Próximo projeto
        <span aria-hidden="true" className="text-destaque">
          _
        </span>
      </h3>
      <p className="text-[0.875rem] leading-[1.6] text-apoio">O que estou estudando e construindo agora.</p>
      <Rodape rotulo="Em breve">
        <a href={`#${ancora}`} className={linkDoCard}>
          Ver o plano<span aria-hidden="true">&nbsp;→</span>
        </a>
      </Rodape>
    </div>
  </article>
);

type Props = { projetos: Projeto[]; plano: string | null };

/**
 * Carrossel numerado do design (BL-65): 3 cards no computador, 2 no tablet e 1 no celular, setas
 * e pontos. Card fora da vista fica inerte, fora do Tab e do leitor de tela.
 */
export function CarrosselDeProjetos({ projetos, plano }: Props) {
  const porVista = useCardsPorVista();
  const [escolhida, setEscolhida] = useState(0);

  const cards = [
    ...projetos.map((p, i) => <CardProjeto key={p.id} projeto={p} n={numero(i)} />),
    ...(plano ? [<CardProximo key="proximo" n={numero(projetos.length)} ancora={plano} />] : []),
  ];
  const total = totalDePosicoes(cards.length, porVista);
  const posicao = limitarPosicao(escolhida, cards.length, porVista);
  const ir = (nova: number) => setEscolhida(limitarPosicao(nova, cards.length, porVista));

  const setas = (
    <div className="flex gap-8">
      <button
        type="button"
        aria-label="Projetos anteriores"
        disabled={posicao === 0}
        onClick={() => ir(posicao - 1)}
        className={botaoSeta}
      >
        <Seta d="M15 5l-7 7 7 7" />
      </button>
      <button
        type="button"
        aria-label="Próximos projetos"
        disabled={posicao >= total - 1}
        onClick={() => ir(posicao + 1)}
        className={botaoSeta}
      >
        <Seta d="M9 5l7 7-7 7" />
      </button>
    </div>
  );

  return (
    <Secao secao="projetos" titulo="O que eu construí" acoes={setas}>
      <div role="region" aria-roledescription="carrossel" aria-label="Projetos" className="-m-8 overflow-hidden p-8">
        <ul
          className="flex gap-21 transition-transform duration-500 ease-in-out motion-reduce:transition-none"
          style={{ transform: deslocamento(posicao, porVista) }}
        >
          {cards.map((card, i) => {
            const visivel = visivelNaPosicao(i, posicao, porVista);
            return (
              <li
                key={card.key}
                aria-hidden={visivel ? undefined : true}
                ref={(el) => el?.toggleAttribute('inert', !visivel)}
                className="min-w-0 shrink-0 basis-full sm:basis-[calc((100%_-_21px)/2)] lg:basis-[calc((100%_-_42px)/3)]"
              >
                {card}
              </li>
            );
          })}
        </ul>
      </div>

      {total > 1 && (
        <div role="group" aria-label="Posição no carrossel" className="flex justify-center">
          {Array.from({ length: total }, (_, k) => (
            <button
              key={k}
              type="button"
              aria-label={`Ir para a posição ${k + 1} de ${total}`}
              aria-pressed={k === posicao}
              onClick={() => ir(k)}
              className="flex size-alvo cursor-pointer items-center justify-center bg-transparent"
            >
              <span
                className={`block h-8 rounded-full transition-[width] duration-300 motion-reduce:transition-none ${
                  k === posicao ? 'w-34 bg-destaque' : 'w-8 bg-borda-campo'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </Secao>
  );
}

/** Seção Projetos (BL-65): os projetos visíveis no carrossel, ou um aviso quando não há nenhum. */
const Projetos = () => {
  const { projetos, aparencia } = useConteudo();
  const lista = projetosVisiveis(projetos);
  const plano = ancoraDoPlano(SECOES.map((s) => ({ ancora: s.ancora, ligada: aparencia.secoes[s.id] })));

  if (lista.length > 0) return <CarrosselDeProjetos projetos={lista} plano={plano} />;
  return (
    <Secao secao="projetos" titulo="O que eu construí">
      <p className="rounded-xl border border-dashed border-borda-campo p-34 text-corpo text-apoio">
        Nenhum projeto publicado ainda.
      </p>
    </Secao>
  );
};

export default Projetos;
