import "./skills.css"
import { useConteudo } from "../../content/conteudo"

const Skills = () => {
    const { habilidades } = useConteudo();
    return (
        <section className="skills section" id="skills">
            <h2 className="section__title">Minhas Skills</h2>
            <span className="section__subtitle">Meu nível Tecnico</span>

            <div className="skills__container container grid">
                {habilidades.map((grupo) => {
                    // Duas colunas, como antes: a primeira metade à esquerda, o resto à direita.
                    const metade = Math.ceil(grupo.itens.length / 2);
                    const colunas = [grupo.itens.slice(0, metade), grupo.itens.slice(metade)];
                    return (
                        <div className="skills__content" key={grupo.grupo}>
                            <h3 className="skills__title">{grupo.grupo}</h3>
                            <div className="skills__box">
                                {colunas.map((itens, c) => (
                                    <div className="skills__group" key={c}>
                                        {itens.map((item) => (
                                            <div className="skills__data" key={item.nome}>
                                                <i className="bx bx-badge-check" aria-hidden="true"></i>
                                                <div>
                                                    <h3 className="skills__name">{item.nome}</h3>
                                                    <span className="skills__level">{item.nivel}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    )
}

export default Skills
