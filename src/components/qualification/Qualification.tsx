import { useState } from "react";
import "./qualification.css"
import { useConteudo } from "../../content/conteudo";
import { ordenarExperiencias } from "./experiencias";

type Aba = "educacao" | "trabalho";

const ABAS: { id: Aba; rotulo: string; icone: string }[] = [
    { id: "educacao", rotulo: "Educação", icone: "uil uil-graduation-cap" },
    { id: "trabalho", rotulo: "Experiência", icone: "uil uil-briefcase-alt" },
];

const Qualification = () => {
    const { experiencias } = useConteudo();
    const [aba, setAba] = useState<Aba>("educacao");

    return(
        <section className="qualification section" id="qualification">
            <h2 className="section__title">Minhas Qualificações</h2>
            <span className="section__subtitle">Minha jornada pessoal</span>

            <div className="qualification__container container">
                <div className="qualification__tabs">
                    {ABAS.map((a) => (
                        <div
                            key={a.id}
                            className={aba === a.id ? "qualification__button qualification__active button--flex" : "qualification__button button--flex"}
                            onClick={() => setAba(a.id)}
                        >
                            <i className={`${a.icone} qualification__icon`} aria-hidden="true"></i>
                            {a.rotulo}
                        </div>
                    ))}
                </div>

                <div className="qualification__sections">
                    {ABAS.map((a) => (
                        <div
                            key={a.id}
                            className={aba === a.id ? "qualification__content qualification__content-active" : "qualification__content"}
                        >
                            {ordenarExperiencias(experiencias)
                                .filter((e) => e.tipo === a.id)
                                .map((e, i) => {
                                    const dados = (
                                        <div>
                                            <h3 className="qualification__title">{e.cargo}</h3>
                                            <span className="qualification__subtitle">{e.instituicao}</span>
                                            <div className="qualification__calendar">
                                                <i className="uil uil-calendar-alt" aria-hidden="true"></i>
                                                {e.periodo}
                                            </div>
                                        </div>
                                    );
                                    const linha = (
                                        <div>
                                            <span className="qualification__rounder"></span>
                                            <span className="qualification__line"></span>
                                        </div>
                                    );
                                    // Linha do tempo em zigue-zague: pares à esquerda, ímpares à direita.
                                    return (
                                        <div className="qualification__data" key={`${e.cargo}-${e.periodo}`}>
                                            {i % 2 === 0 ? (
                                                <>{dados}{linha}</>
                                            ) : (
                                                <><div></div>{linha}{dados}</>
                                            )}
                                        </div>
                                    );
                                })}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Qualification
