import type { Projeto } from "../../content/schema";

const WorkItems = ({ item }: { item: Projeto }) => {
    return (
        <div className="work__card">
            <img src={item.capa} alt={`Capa do projeto ${item.titulo}`} className="Work__image"/>
            <h3 className="work__title">{item.titulo}</h3>
            <a href={item.link} className="work__button">
                código fonte <i className="bx bx-right-arrow-alt work__button-icon" aria-hidden="true"></i>
            </a>
        </div>
    )
}

export default WorkItems
