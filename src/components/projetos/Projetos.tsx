import { useRef, useState } from 'react';
import { useConteudo } from '../../content/conteudo';
import { FILTROS, contarPorCategoria, projetosVisiveis, type Filtro } from './projetos';

const plural = (n: number) => (n === 1 ? 'projeto' : 'projetos');

/** Seção de projetos: filtro por categoria, cartões em proporção áurea e estado vazio. */
const Projetos = () => {
  const { projetos } = useConteudo();
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const botaoTodos = useRef<HTMLButtonElement>(null);

  const lista = projetosVisiveis(projetos, filtro);
  const contagem = contarPorCategoria(projetos);
  const categoria = filtro === 'todos' ? '' : ` de ${filtro}`;

  const verTodos = () => {
    setFiltro('todos');
    botaoTodos.current?.focus();
  };

  return (
    <section id="portfolio" aria-labelledby="projetos-titulo" className="border-t border-linha bg-fundo text-texto">
      <div className="mx-auto flex max-w-6xl flex-col gap-34 px-21 py-89">
        <div className="flex flex-wrap items-end justify-between gap-21">
          <div>
            <p className="font-titulo text-corpo uppercase tracking-widest text-destaque">Projetos</p>
            <h2 id="projetos-titulo" className="mt-8 font-texto text-subtitulo font-medium text-texto md:text-titulo">
              O que eu construí
            </h2>
          </div>
          <div role="group" aria-label="Filtrar projetos" className="flex flex-wrap gap-8">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                ref={f.id === 'todos' ? botaoTodos : undefined}
                type="button"
                aria-pressed={filtro === f.id}
                onClick={() => setFiltro(f.id)}
                className="min-h-alvo cursor-pointer rounded-full border border-borda-campo bg-transparent px-21 font-titulo text-corpo uppercase tracking-wider text-texto aria-pressed:border-destaque aria-pressed:bg-destaque aria-pressed:text-sobre-destaque"
              >
                {f.rotulo} ({contagem[f.id]})
              </button>
            ))}
          </div>
        </div>

        <p role="status" className="sr-only">
          {lista.length} {plural(lista.length)}
          {categoria}
        </p>

        {lista.length > 0 ? (
          <ul className="grid gap-21 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((p) => (
              <li key={p.id} className="flex">
                <article
                  aria-labelledby={`projeto-${p.id}`}
                  className="flex w-full flex-col overflow-hidden rounded-xl border border-linha bg-superficie"
                >
                  <img
                    src={p.capa}
                    alt={`Capa do projeto ${p.titulo}`}
                    // Proporção áurea, como a classe aspect-aurea: o navegador reserva o espaço (BL-24).
                    width={640}
                    height={396}
                    loading="lazy"
                    decoding="async"
                    className="aspect-aurea h-auto w-full object-cover"
                  />
                  <div className="flex grow flex-col gap-5 p-21">
                    <p className="font-titulo text-corpo uppercase tracking-widest text-destaque">{p.categoria}</p>
                    <h3 id={`projeto-${p.id}`} className="font-texto text-corpo font-semibold text-texto">
                      {p.titulo}
                    </h3>
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex min-h-alvo items-end pt-13 font-titulo text-corpo uppercase tracking-wider text-destaque"
                    >
                      Ver projeto <span className="sr-only">{p.titulo} (abre em nova aba)</span>
                      <span aria-hidden="true">&nbsp;→</span>
                    </a>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-13 rounded-xl border border-dashed border-borda-campo p-34">
            <p className="text-corpo text-apoio">
              {contagem.todos === 0 ? 'Nenhum projeto publicado ainda.' : `Nenhum projeto${categoria} por enquanto.`}
            </p>
            {contagem.todos > 0 && (
              <button
                type="button"
                onClick={verTodos}
                className="min-h-alvo cursor-pointer rounded-full bg-destaque px-21 font-titulo text-corpo uppercase tracking-wider text-sobre-destaque"
              >
                Ver todos os projetos
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default Projetos;
