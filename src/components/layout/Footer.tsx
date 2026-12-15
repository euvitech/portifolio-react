import { useConteudo } from '../../content/conteudo';
import Logo from './Logo';
import { REDES } from './redes';

/** Rodapé: assinatura com o ano, redes do conteúdo e voltar ao topo. */
const Footer = () => {
  const { perfil, links } = useConteudo();
  const ano = new Date().getFullYear();

  return (
    <footer className="border-t border-linha bg-fundo text-apoio">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-13 px-21 py-34 font-titulo text-corpo">
        <p className="flex items-center gap-13">
          <span className="text-destaque">
            <Logo tamanho={21} traco={7} />
          </span>
          © {ano} {perfil.nome} · @euvitech
        </p>
        <ul className="flex flex-wrap gap-x-21">
          {links.map((link) => (
            <li key={link.url}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-alvo items-center text-texto hover:text-destaque"
              >
                {REDES[link.rede].nome}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
          ))}
        </ul>
        <a href="#inicio" className="inline-flex min-h-alvo items-center text-texto hover:text-destaque">
          Voltar ao topo <span aria-hidden="true">&nbsp;↑</span>
        </a>
      </div>
    </footer>
  );
};

export default Footer;
