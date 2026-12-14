import { useEffect, useState } from 'react';
import type { Conteudo } from '../content/schema';
import { lerConteudo } from './api';
import PerfilEditor from './PerfilEditor';

/*
 * Painel (BL-16). Lê o conteúdo do disco pela API local e abre a aba Perfil (BL-17).
 * As outras abas (Projetos, Trajetória, Aparência) chegam nas BLs 18 e 19.
 */

type Estado = { tipo: 'carregando' } | { tipo: 'pronto'; conteudo: Conteudo } | { tipo: 'erro'; mensagem: string };

export default function Painel() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' });

  useEffect(() => {
    let ativo = true;
    lerConteudo()
      .then((conteudo) => ativo && setEstado({ tipo: 'pronto', conteudo }))
      .catch((erro: unknown) => ativo && setEstado({ tipo: 'erro', mensagem: erro instanceof Error ? erro.message : String(erro) }));
    return () => {
      ativo = false;
    };
  }, []);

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
          <code className="font-titulo">src/content/portfolio.json</code>; para publicar, faça o commit, o <code className="font-titulo">git push</code> e o PR.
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
          <section aria-labelledby="aba-perfil" className="flex flex-col gap-21">
            <h2 id="aba-perfil" className="font-titulo text-subtitulo">
              Perfil
            </h2>
            <PerfilEditor inicial={estado.conteudo} />
          </section>
        )}
      </main>
    </div>
  );
}
