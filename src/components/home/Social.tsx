import { useConteudo } from "../../content/conteudo";

const ICONES: Record<string, string> = {
    instagram: "uil uil-instagram",
    linkedin: "uil uil-linkedin-alt",
    github: "uil uil-github-alt",
    behance: "uil uil-behance",
    dribbble: "uil uil-dribbble",
    youtube: "uil uil-youtube",
    site: "uil uil-globe",
};

const NOMES: Record<string, string> = {
    instagram: "Instagram",
    linkedin: "LinkedIn",
    github: "GitHub",
    behance: "Behance",
    dribbble: "Dribbble",
    youtube: "YouTube",
    site: "Site",
};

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
                    aria-label={`${NOMES[link.rede]} (abre em nova aba)`}
                >
                    <i className={ICONES[link.rede]} aria-hidden="true"></i>
                </a>
            ))}
            <a href={perfil.cv} download="" className="home__social-icon" aria-label="Baixar CV">
                <i className="uil uil-document-layout-left" aria-hidden="true"></i>
            </a>
        </div>
    );
};

export default Social;
