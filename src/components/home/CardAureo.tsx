import LogoDesenhado from './LogoDesenhado';

/*
 * Card áureo do início (BL-55): um retângulo áureo em pé (1 : 1,618) com a grade de construção,
 * a espiral, o logo se desenhando e um "terminal" que narra a geração da identidade. É uma imagem
 * só para o leitor de tela. Com movimento reduzido ou animação desligada, fica parado e sem a varredura.
 */

const GRADE = 'M0 100H100M38.2 100V161.8M0 123.6H38.2M23.6 100V123.6M23.6 114.6H38.2';
const ESPIRAL =
  'M0 0A100 100 0 0 1 100 100A61.8 61.8 0 0 1 38.2 161.8A38.2 38.2 0 0 1 0 123.6A23.6 23.6 0 0 1 23.6 100A14.6 14.6 0 0 1 38.2 114.6';

export default function CardAureo({ animado }: { animado: boolean }) {
  return (
    <div
      role="img"
      aria-label="Logo da Euvitech se desenhando sobre a grade áurea"
      data-animado={animado}
      className="card-aureo relative aspect-aureo overflow-hidden rounded-[21px] border border-linha bg-superficie"
    >
      <svg
        viewBox="0 0 100 161.8"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
        className="absolute inset-0 h-full w-full"
      >
        <path d={GRADE} className="card-aureo__grade" vectorEffect="non-scaling-stroke" />
        <path d={ESPIRAL} pathLength={1} className="card-aureo__espiral" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute top-21 right-21 font-titulo text-[0.6875rem] tracking-[0.16em] text-apoio">φ 1,618</span>
      <LogoDesenhado animado={animado} />
      <div className="absolute top-[61.8%] right-0 bottom-0 left-[38.2%] flex flex-col justify-center p-21 font-titulo text-[0.75rem] leading-[1.8] text-apoio">
        <p className="text-destaque">› gerando identidade</p>
        <p>círculos 5 · raio 0,475</p>
        <p>grade φ 1,618</p>
        <p className="text-texto">
          pronto<span className="cursor-piscando">_</span>
        </p>
      </div>
      {animado && <div data-testid="varredura" aria-hidden="true" className="card-aureo__varredura" />}
    </div>
  );
}
