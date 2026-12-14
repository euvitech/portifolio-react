import { useState } from "react";
import { useConteudo } from "../../content/conteudo";
import type { Projeto } from "../../content/schema";
import WorkItems from "./WorkItems";

type Filtro = "Todos" | Projeto["categoria"];
const FILTROS: Filtro[] = ["Todos", "web", "design"];

/** Projetos visíveis, na ordem definida pelo dono, filtrados por categoria. */
export function projetosVisiveis(projetos: Projeto[], filtro: Filtro): Projeto[] {
    return projetos
        .filter((p) => p.visivel && (filtro === "Todos" || p.categoria === filtro))
        .sort((a, b) => a.ordem - b.ordem);
}

const Works = () => {
    const { projetos } = useConteudo();
    const [filtro, setFiltro] = useState<Filtro>("Todos");

    return(
        <div>
            <div className="work__filters">
                {FILTROS.map((f) => (
                    <span
                        onClick={() => setFiltro(f)}
                        className={`${filtro === f ? 'active-work' : ''} work__item`}
                        key={f}
                    >
                        {f}
                    </span>
                ))}
            </div>

            <div className="work__container container grid">
                {projetosVisiveis(projetos, filtro).map((projeto) => (
                    <WorkItems item={projeto} key={projeto.id} />
                ))}
            </div>
        </div>
    );
};

export default Works;
