import { useConteudo } from '../../content/conteudo';
import Icone from '../icones/Icone';
import type { NomeDoIcone } from '../icones/svgs';

// Ícones na ordem dos números do conteúdo; repetem se houver mais números.
const ICONES: NomeDoIcone[] = ['bx-award', 'bxs-coin-stack', 'bxs-castle'];

const Info = () => {
  const { numeros } = useConteudo();
  return (
    <div className="about__info grid">
      {numeros.map((numero, i) => (
        <div className="about__box" key={numero.titulo}>
          <Icone nome={ICONES[i % ICONES.length]} className="about__icon" />
          <h3 className="about__title">{numero.titulo}</h3>
          <span className="about__subtitle">{numero.valor}</span>
        </div>
      ))}
    </div>
  );
};

export default Info;
