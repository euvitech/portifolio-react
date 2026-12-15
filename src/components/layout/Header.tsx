import { useConteudo } from '../../content/conteudo';
import { nomeDoCv } from '../../content/cv';
import Logo from './Logo';
import { SECOES } from './secoes';
import { useTema } from './useTema';

const Sol = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

const Lua = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />
  </svg>
);

/**
 * Navegação: logo, seções ligadas no conteúdo, troca de tema e Baixar CV.
 * Fixa no topo a partir de 768 px. No celular as seções ficam numa segunda linha, em 12 px para as seis caberem (BL-54, BL-67), e a
 * barra passa de 100 px; fixa, cobriria boa parte da tela e o elemento em foco (WCAG 2.4.11).
 */
const Header = () => {
  const { perfil, aparencia } = useConteudo();
  const [tema, alternarTema] = useTema();
  const escuro = tema === 'escuro';

  return (
    <header className="relative z-40 border-b border-linha bg-fundo/95 text-texto backdrop-blur md:sticky md:top-0">
      <nav aria-label="Principal" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-21 gap-y-5 px-21 py-8">
        <a href="#inicio" aria-label="EUVITECH, ir para o início" className="flex min-h-alvo items-center gap-13 text-destaque">
          <Logo />
          <span className="font-titulo text-corpo font-light tracking-widest text-texto">EUVITECH</span>
        </a>

        <ul className="order-last flex w-full justify-between gap-x-5 font-titulo text-[0.75rem] uppercase md:order-none md:w-auto md:flex-1 md:justify-center md:gap-x-21 md:text-[0.8125rem] md:tracking-[0.14em]">
          {SECOES.filter((s) => aparencia.secoes[s.id]).map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.ancora}`}
                className="inline-flex min-h-alvo min-w-alvo items-center justify-center text-texto hover:text-destaque"
              >
                {s.rotulo}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-8">
          <button
            type="button"
            onClick={alternarTema}
            aria-label="Tema escuro"
            aria-pressed={escuro}
            title={escuro ? 'Voltar ao tema claro' : 'Usar o tema escuro'}
            className="flex size-alvo cursor-pointer items-center justify-center rounded-full border border-borda-campo bg-transparent text-texto"
          >
            {escuro ? <Sol /> : <Lua />}
          </button>
          <a
            href={perfil.cv}
            download={nomeDoCv(perfil.nome)}
            className="flex min-h-alvo items-center rounded-full bg-destaque px-21 font-titulo text-[0.8125rem] uppercase tracking-[0.14em] text-sobre-destaque"
          >
            Baixar CV
          </a>
        </div>
      </nav>
    </header>
  );
};

export default Header;
