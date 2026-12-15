import { useConteudo } from "../../content/conteudo";
import { REDES } from "../layout/redes";
import { nomeDoCv } from "../../content/cv";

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
                    <i className={REDES[link.rede].icone} aria-hidden="true"></i>
                </a>
            ))}
            <a href={perfil.cv} download={nomeDoCv(perfil.nome)} className="home__social-icon" aria-label="Baixar CV">
                <i className="uil uil-document-layout-left" aria-hidden="true"></i>
            </a>
        </div>
    );
};

export default Social;
