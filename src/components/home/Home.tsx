import './home.css';
import { useConteudo } from '../../content/conteudo';
import BarraDeComando from './BarraDeComando';
import CardAureo from './CardAureo';
import { useMovimentoReduzido } from './useMovimentoReduzido';

/*
 * Início (BL-11, BL-55), como no design: à esquerda (1,618) "hello, world_", nome, frase, bio,
 * botões, barra de comando e cidade; à direita (1) o card áureo. Tudo vem do portfolio.json.
 */

const pilula =
  'inline-flex min-h-[3rem] items-center gap-8 rounded-full px-21 font-titulo text-[0.8125rem] uppercase tracking-[0.14em]';

const Home = () => {
  const { perfil, aparencia } = useConteudo();
  const reduzido = useMovimentoReduzido();
  const falarComigo = aparencia.secoes.contato ? '#contato' : perfil.contatos.whatsapp;

  return (
    <section id="inicio" aria-label="Início" className="bg-fundo text-texto">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-55 px-21 py-89">
        <div className="flex min-w-0 flex-[1.618_1_420px] flex-col gap-21">
          <p className="font-destaque text-subtitulo text-destaque">
            <span>hello, world</span>
            <span aria-hidden="true" className="cursor-piscando">
              _
            </span>
          </p>
          <h1 className="font-titulo text-texto text-[clamp(2.5rem,6vw,4.25rem)] leading-[1.05] font-light tracking-[0.14em] uppercase">
            {perfil.nome}
          </h1>
          <p className="text-[clamp(1.25rem,2.4vw,1.625rem)] leading-[1.4]">{perfil.frase}</p>
          <p className="max-w-[35rem] text-corpo text-apoio">{perfil.bio}</p>

          <div className="flex flex-wrap gap-13 pt-8">
            {aparencia.secoes.projetos && (
              <a href="#projetos" className={`${pilula} bg-destaque text-sobre-destaque hover:opacity-80`}>
                Ver projetos <span aria-hidden="true">→</span>
              </a>
            )}
            <a href={falarComigo} className={`${pilula} border border-borda-campo text-texto hover:border-destaque`}>
              Falar comigo
            </a>
          </div>

          {aparencia.barraDeComando && <BarraDeComando />}

          <p className="font-titulo text-[0.75rem] tracking-[0.16em] text-apoio uppercase">
            {perfil.local} — {perfil.contatos.instagram.usuario}
          </p>
        </div>

        <div className="mx-auto w-full max-w-[420px] min-w-0 flex-[1_1_300px]">
          <CardAureo animado={aparencia.animacaoLogo && !reduzido} />
        </div>
      </div>
    </section>
  );
};

export default Home;
