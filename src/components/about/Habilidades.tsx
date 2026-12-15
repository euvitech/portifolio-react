import { useConteudo } from '../../content/conteudo';
import { agruparPorNivel } from './habilidades';

/* Habilidades dentro do Sobre (BL-56): grupo em mono maiúsculo e uma linha por nível. */
const Habilidades = () => {
  const { habilidades } = useConteudo();
  return (
    <div id="habilidades" role="region" aria-label="Habilidades" className="flex flex-col gap-21 text-[0.9375rem]">
      {habilidades.map((grupo, i) => (
        <div key={grupo.grupo} className={i > 0 ? 'border-t border-linha pt-21' : undefined}>
          <h3 className="mb-8 font-titulo text-[0.75rem] font-normal tracking-[0.16em] text-apoio uppercase">{grupo.grupo}</h3>
          <ul className="leading-[1.7]">
            {agruparPorNivel(grupo.itens).map((linha) => (
              <li key={linha.nivel}>
                {linha.nomes.join(' · ')} <span className="text-apoio">— {linha.nivel}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default Habilidades;
