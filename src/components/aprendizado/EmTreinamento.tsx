import { useId, useState } from 'react';
import { useConteudo } from '../../content/conteudo';
import Secao from '../layout/Secao';
import { ETAPAS, INICIAL, linhaDoLog } from './aprendizado';
import './aprendizado.css';

const RESUMO = 'Curva de aprendizado: base já aplicada, estudo atual, o que vou estudar e a meta';

/** Rótulo pequeno em mono, como os eixos e os nomes das listas do design. */
const ROTULO = 'font-titulo text-[0.6875rem] tracking-[0.16em] text-apoio uppercase';

/**
 * Seção Em treinamento (BL-67), "04 — AGORA": à esquerda (1,618) a curva de aprendizado em grade φ,
 * sólida até o checkpoint Agora e tracejada depois, com os quatro botões e a linha de log; à direita
 * (1) o card do checkpoint escolhido, que o leitor de tela anuncia ao trocar.
 */
export default function EmTreinamento() {
  const { checkpoints } = useConteudo().aprendizado;
  const [escolhido, setEscolhido] = useState(INICIAL);
  const id = useId();

  if (checkpoints.length !== ETAPAS.length) return null;
  const etapa = ETAPAS[escolhido];
  const atual = checkpoints[escolhido];

  return (
    <Secao secao="aprendizado" titulo="Em treinamento">
      <p className="-mt-21 max-w-[42.5rem] text-corpo text-apoio">
        Como um modelo, aprendo em etapas. Escolha um checkpoint da curva para ver o que já uso, o que estudo agora e qual é o
        próximo passo.
      </p>

      <div className="flex flex-wrap gap-21">
        <div className="flex min-w-0 flex-[1.618_1_420px] flex-col gap-21 rounded-[21px] border border-linha bg-superficie p-21">
          <div aria-hidden="true" className={`flex justify-between gap-13 ${ROTULO}`}>
            <span>Domínio ↑</span>
            <span className="normal-case">φ 1,618</span>
          </div>

          <svg viewBox="0 0 610 377" role="img" aria-label={RESUMO} className="block h-auto w-full overflow-visible">
            <g fill="none" stroke="currentColor" strokeWidth="1" className="text-linha">
              <path d="M0 144H610M0 233H610M377 0V377M233 0V377" strokeDasharray="2 6" />
              <path d="M0 376H610M1 0V377" />
            </g>
            <g fill="none" stroke="currentColor" strokeLinecap="round" className="text-destaque">
              <path data-traco="feito" d="M20 350C55 340 75 305 90 290S200 210 250 190" strokeWidth="2.5" />
              <path data-traco="a-fazer" d="M250 190S350 138 400 120S500 86 540 78" strokeWidth="2" strokeDasharray="6 8" />
            </g>
            <circle className="curva__pulso fill-destaque" cx={ETAPAS[INICIAL].x} cy={ETAPAS[INICIAL].y} r="8" />
            {ETAPAS.map((e, i) => {
              const sel = i === escolhido;
              const cor = `stroke-destaque transition-[r,transform] motion-reduce:transition-none ${
                e.alcancada || sel ? 'fill-destaque' : 'fill-superficie'
              }`;
              const comum = {
                'data-checkpoint': i + 1,
                'data-escolhido': sel,
                'data-alcancado': e.alcancada,
                strokeWidth: 2,
                strokeDasharray: e.alcancada ? undefined : '3 3',
              };
              return i === ETAPAS.length - 1 ? (
                <path
                  key={e.numero}
                  {...comum}
                  d={`M${e.x} ${e.y - 12}L${e.x + 12} ${e.y}L${e.x} ${e.y + 12}L${e.x - 12} ${e.y}Z`}
                  className={cor}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${sel ? 1.3 : 1})` }}
                />
              ) : (
                <circle key={e.numero} {...comum} cx={e.x} cy={e.y} r={sel ? 11 : 7} className={cor} />
              );
            })}
          </svg>

          <div aria-hidden="true" className={`flex justify-end ${ROTULO}`}>
            Tempo →
          </div>

          <div role="group" aria-label="Checkpoints" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {ETAPAS.map((e, i) => (
              <button
                key={e.numero}
                type="button"
                aria-pressed={i === escolhido}
                onClick={() => setEscolhido(i)}
                className="flex min-h-alvo cursor-pointer flex-col items-start justify-center gap-[2px] rounded-[13px] border border-borda-campo bg-transparent px-13 py-8 text-left text-texto aria-pressed:border-destaque aria-pressed:bg-realce"
              >
                <span className="font-titulo text-[0.6875rem] tracking-[0.14em] text-destaque">{e.numero}</span>
                <span className="text-[0.875rem] font-medium">{e.rotulo}</span>
              </button>
            ))}
          </div>

          <p className="font-titulo text-[0.75rem] text-apoio">
            <span aria-hidden="true" className="text-destaque">
              ›{' '}
            </span>
            {linhaDoLog(escolhido, atual.status)}
            <span aria-hidden="true" className="cursor-piscando">
              _
            </span>
          </p>
        </div>

        <div
          aria-live="polite"
          className="flex min-w-0 flex-[1_1_300px] flex-col gap-13 rounded-[21px] border border-linha bg-superficie p-34"
        >
          <p className="flex min-h-[1.75rem] items-center gap-8 self-start rounded-full border border-destaque px-13 font-titulo text-[0.6875rem] tracking-[0.16em] text-destaque uppercase">
            <span aria-hidden="true">{etapa.simbolo}</span>
            {atual.status}
          </p>
          <h3 className="mt-8 font-texto text-[1.5rem] leading-[1.3] font-medium text-texto">{atual.titulo}</h3>
          <p className="text-[0.9375rem] leading-[1.62] text-apoio">{atual.texto}</p>

          <p id={`${id}-itens`} className={`mt-13 ${ROTULO}`}>
            {etapa.rotuloDosItens}
          </p>
          <ul aria-labelledby={`${id}-itens`} className="flex flex-wrap gap-8">
            {atual.itens.map((item) => (
              <li
                key={item}
                className="flex min-h-[2rem] items-center rounded-full border border-linha bg-realce px-13 text-[0.8125rem] text-texto"
              >
                {item}
              </li>
            ))}
          </ul>

          <p id={`${id}-proximos`} className={`mt-13 ${ROTULO}`}>
            Próximo passo
          </p>
          <ul aria-labelledby={`${id}-proximos`} className="flex flex-wrap gap-8">
            {atual.proximos.map((passo) => (
              <li
                key={passo}
                className="flex min-h-[2rem] items-center gap-8 rounded-full border border-dashed border-borda-campo px-13 text-[0.8125rem] text-texto before:text-destaque before:content-['→']"
              >
                {passo}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Secao>
  );
}
