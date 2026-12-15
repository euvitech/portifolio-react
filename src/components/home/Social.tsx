import { useConteudo } from '../../content/conteudo';
import { REDES } from '../layout/redes';
import { nomeDoCv } from '../../content/cv';
import Icone from '../icones/Icone';

const Social = () => {
  const { links, perfil } = useConteudo();
  return (
    <div className="home__social">
      {links.map((link) => (
        <a
          key={link.url}
          href={link.url}
          className="home__social-icon"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${REDES[link.rede].nome} (abre em nova aba)`}
        >
          <Icone nome={REDES[link.rede].icone} />
        </a>
      ))}
      <a href={perfil.cv} download={nomeDoCv(perfil.nome)} className="home__social-icon" aria-label="Baixar CV">
        <Icone nome="uil-document-layout-left" />
      </a>
    </div>
  );
};

export default Social;
