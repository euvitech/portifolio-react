import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactElement } from 'react';
import type { Conteudo } from '../content/schema';
import { lerConteudo } from './api';
import type { PropsDaAba } from './aba';
import PerfilEditor from './PerfilEditor';
import ProjetosEditor from './ProjetosEditor';
import TrajetoriaEditor from './TrajetoriaEditor';
import AparenciaEditor from './AparenciaEditor';

/*
 * Painel (BL-16). Lê o conteúdo do disco pela API local e abre as abas Perfil (BL-17),
 * Projetos (BL-18), Trajetória e Aparência (BL-19). As abas ficam montadas: trocar de aba não perde o rascunho. Cada aba
 * salva só a sua parte por cima do que está salvo agora (base).
 *
 * Estados (BL-20): carregando, erro de leitura com "Tentar de novo", e alteração pendente marcada na aba.
 * Com pendência, trocar de aba, "Ver o site" e fechar ou recarregar a página pedem confirmação.
 */

const ABAS = [
  { id: 'perfil', rotulo: 'Perfil' },
  { id: 'projetos', rotulo: 'Projetos' },
  { id: 'trajetoria', rotulo: 'Trajetória' },
  { id: 'aparencia', rotulo: 'Aparência' },
] as const;
type Aba = (typeof ABAS)[number]['id'];

const EDITORES: Record<Aba, (props: PropsDaAba) => ReactElement> = {
  perfil: PerfilEditor,
  projetos: ProjetosEditor,
  trajetoria: TrajetoriaEditor,
  aparencia: AparenciaEditor,
};

const rotuloDe = (id: Aba) => ABAS.find((a) => a.id === id)?.rotulo ?? id;

type Estado = { tipo: 'carregando' } | { tipo: 'pronto'; conteudo: Conteudo } | { tipo: 'erro'; mensagem: string };

export default function Painel() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' });
  const [salvo, setSalvo] = useState<Conteudo | null>(null);
  const [aba, setAba] = useState<Aba>('perfil');
  const [tentativa, setTentativa] = useState(0);
  const [pendentes, setPendentes] = useState<Partial<Record<Aba, boolean>>>({});
  const botoes = useRef<Record<string, HTMLButtonElement | null>>({});
  // Quem já confirmou sair pelo "Ver o site" não recebe a pergunta do navegador de novo.
  const saindo = useRef(false);
  const prefixo = useId();

  // Uma função estável por aba: o editor avisa o painel quando ganha ou perde pendência.
  const avisos = useMemo(
    () =>
      Object.fromEntries(
        ABAS.map((a) => [
          a.id,
          (sujo: boolean) => setPendentes((atual) => (!!atual[a.id] === sujo ? atual : { ...atual, [a.id]: sujo })),
        ]),
      ) as Record<Aba, (sujo: boolean) => void>,
    [],
  );
  const comPendencia = ABAS.filter((a) => pendentes[a.id]).map((a) => a.rotulo);
  const algumaPendente = comPendencia.length > 0;

  useEffect(() => {
    if (!algumaPendente) return;
    const avisar = (e: BeforeUnloadEvent) => {
      if (saindo.current) return;
      e.preventDefault();
      // Navegadores antigos só perguntam com returnValue preenchido.
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [algumaPendente]);

  useEffect(() => {
    let ativo = true;
    lerConteudo()
      .then((conteudo) => {
        if (!ativo) return;
        setEstado({ tipo: 'pronto', conteudo });
        setSalvo(conteudo);
      })
      .catch(
        (erro: unknown) => ativo && setEstado({ tipo: 'erro', mensagem: erro instanceof Error ? erro.message : String(erro) }),
      );
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const tentarDeNovo = () => {
    setEstado({ tipo: 'carregando' });
    setTentativa((t) => t + 1);
  };

  /** Troca de aba; com pendência na aba atual, pergunta antes. Devolve se trocou. */
  const irPara = (proxima: Aba) => {
    if (proxima === aba) return true;
    if (
      pendentes[aba] &&
      !window.confirm(
        `A aba ${rotuloDe(aba)} tem alterações não salvas. Elas continuam guardadas aqui enquanto o painel estiver aberto. Trocar de aba mesmo assim?`,
      )
    )
      return false;
    setAba(proxima);
    return true;
  };

  const verOSite = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!algumaPendente) return;
    const lista = comPendencia.join(', ');
    if (window.confirm(`Há alterações não salvas em: ${lista}. Saindo do painel, elas se perdem. Sair mesmo assim?`)) {
      saindo.current = true;
    } else {
      e.preventDefault();
    }
  };

  // Padrão de abas do ARIA: setas trocam de aba e levam o foco junto.
  const teclas = (e: KeyboardEvent<HTMLButtonElement>) => {
    const passo = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!passo) return;
    e.preventDefault();
    const atual = ABAS.findIndex((a) => a.id === aba);
    const proxima = ABAS[(atual + passo + ABAS.length) % ABAS.length].id;
    if (irPara(proxima)) botoes.current[proxima]?.focus();
  };

  return (
    <div className="min-h-screen bg-fundo font-texto text-corpo text-texto">
      <header className="border-b border-linha">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-13 px-21 py-13">
          <h1 className="font-titulo text-subtitulo">Painel do portfólio</h1>
          <a
            href="/"
            onClick={verOSite}
            className="inline-flex min-h-alvo items-center text-destaque underline underline-offset-4"
          >
            Ver o site
          </a>
        </div>
      </header>
      <main className="mx-auto flex max-w-7xl flex-col gap-21 px-21 py-34">
        <p className="text-apoio">
          Este painel só existe na sua máquina (<code className="font-titulo">npm run admin</code>). O que você salvar vai para{' '}
          <code className="font-titulo">src/content/portfolio.json</code>; para publicar, faça o commit, o{' '}
          <code className="font-titulo">git push</code> e o PR.
        </p>
        {estado.tipo === 'erro' ? (
          <div role="alert" className="rounded-md border border-erro p-21 text-erro">
            <p className="font-titulo">Não foi possível carregar o conteúdo.</p>
            <p>{estado.mensagem}</p>
            <button
              type="button"
              onClick={tentarDeNovo}
              className="mt-13 min-h-alvo rounded-md border border-erro px-21 font-titulo text-erro"
            >
              Tentar de novo
            </button>
          </div>
        ) : estado.tipo === 'carregando' ? (
          <p role="status" className="rounded-md border border-linha bg-superficie p-21">
            Carregando o conteúdo…
          </p>
        ) : (
          <div className="flex flex-col gap-21">
            <div role="tablist" aria-label="Partes do conteúdo" className="flex gap-8 border-b border-linha">
              {ABAS.map((a) => (
                <button
                  key={a.id}
                  ref={(el) => {
                    botoes.current[a.id] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${prefixo}-aba-${a.id}`}
                  aria-controls={`${prefixo}-painel-${a.id}`}
                  aria-selected={aba === a.id}
                  tabIndex={aba === a.id ? 0 : -1}
                  onClick={() => irPara(a.id)}
                  onKeyDown={teclas}
                  className="-mb-px min-h-alvo border-b-2 border-transparent px-21 font-titulo text-apoio aria-selected:border-destaque aria-selected:text-texto"
                >
                  {a.rotulo}
                  {pendentes[a.id] && (
                    <>
                      <span aria-hidden="true" className="ml-5 text-destaque">
                        •
                      </span>
                      <span className="sr-only">, com alterações não salvas</span>
                    </>
                  )}
                </button>
              ))}
            </div>
            {ABAS.map((a) => {
              const Editor = EDITORES[a.id];
              return (
                <section
                  key={a.id}
                  role="tabpanel"
                  id={`${prefixo}-painel-${a.id}`}
                  aria-labelledby={`${prefixo}-aba-${a.id}`}
                  hidden={aba !== a.id}
                >
                  <Editor inicial={estado.conteudo} base={salvo ?? undefined} onSalvo={setSalvo} onSujo={avisos[a.id]} />
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
