import { useState } from "react";
import "./services.css";
import { useConteudo } from "../../content/conteudo";

// Ícones na ordem dos serviços do conteúdo; repetem se houver mais serviços.
const ICONES = ["uil uil-web-grid", "uil uil-arrow", "uil uil-edit"];

const Services = () => {
    const { servicos } = useConteudo();
    const [aberto, setAberto] = useState<number | null>(null);

    return (
        <section className="services section" id="services">
            <h2 className="section__title">Meus Serviços</h2>
            <span className="section__subtitle">O que eu ofereço</span>

            <div className="services__container container grid">
                {servicos.map((servico, i) => (
                    <div className="services__content" key={servico.titulo}>
                        <div>
                            <i className={`${ICONES[i % ICONES.length]} services__icon`} aria-hidden="true"></i>
                            <h3 className="services__title">{servico.titulo}</h3>
                        </div>

                        <span className="services__button" onClick={() => setAberto(i)}>
                            Ver mais<i className="uil uil-arrow-right services__button-icon" aria-hidden="true"></i>
                        </span>

                        <div className={aberto === i ? "services__modal active-modal" : "services__modal"}>
                            <div className="services__modal-content">
                                <i className="uil uil-times services__modal-close" onClick={() => setAberto(null)}></i>

                                <h3 className="services__modal-title">{servico.titulo}</h3>
                                <p className="services__modal-description">{servico.descricao}</p>

                                <ul className="services__modal-services grid">
                                    {servico.itens.map((item) => (
                                        <li className="services__modal-service" key={item}>
                                            <i className="uil uil-check-circle services__modal-icon" aria-hidden="true"></i>
                                            <p className="services__modal-info">{item}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Services;
