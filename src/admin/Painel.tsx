import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactElement } from 'react';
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

type Estado = { tipo: 'carregando' } | { tipo: 'pronto'; conteudo: Conteudo } | { tipo: 'erro'; mensagem: string };

export default function Painel() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' });
  const [salvo, setSalvo] = useState<Conteudo | null>(null);
  const [aba, setAba] = useState<Aba>('perfil');
  const botoes = useRef<Record<string, HTMLButtonElement | null>>({});
  const prefixo = useId();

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
  }, []);

  // Padrão de abas do ARIA: setas trocam de aba e levam o foco junto.
  const teclas = (e: KeyboardEvent<HTMLButtonElement>) => {
    const passo = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!passo) return;
    e.preventDefault();
    const atual = ABAS.findIndex((a) => a.id === aba);
    const proxima = ABAS[(atual + passo + ABAS.length) % ABAS.length].id;
    setAba(proxima);
    botoes.current[proxima]?.focus();
  };

  return (
    <div className="min-h-screen bg-fundo font-texto text-corpo text-texto">
      <header className="border-b border-linha">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-13 px-21 py-13">
          <h1 className="font-titulo text-subtitulo">Painel do portfólio</h1>
          <a href="/" className="inline-flex min-h-alvo items-center text-destaque underline underline-offset-4">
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
                  onClick={() => setAba(a.id)}
                  onKeyDown={teclas}
                  className="-mb-px min-h-alvo border-b-2 border-transparent px-21 font-titulo text-apoio aria-selected:border-destaque aria-selected:text-texto"
                >
                  {a.rotulo}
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
                  <Editor inicial={estado.conteudo} base={salvo ?? undefined} onSalvo={setSalvo} />
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
