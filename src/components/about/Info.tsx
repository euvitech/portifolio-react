import { useConteudo } from "../../content/conteudo";

// Ícones na ordem dos números do conteúdo; repetem se houver mais números.
const ICONES = ["bx bx-award", "bx bxs-coin-stack", "bx bxs-castle"];

const Info = () => {
    const { numeros } = useConteudo();
    return (
        <div className="about__info grid">
            {numeros.map((numero, i) => (
                <div className="about__box" key={numero.titulo}>
                    <i className={`${ICONES[i % ICONES.length]} about__icon`} aria-hidden="true"></i>
                    <h3 className="about__title">{numero.titulo}</h3>
                    <span className="about__subtitle">{numero.valor}</span>
                </div>
            ))}
        </div>
    );
};

export default Info;
