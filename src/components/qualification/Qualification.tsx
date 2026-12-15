import { useConteudo } from '../../content/conteudo';
import Secao from '../layout/Secao';
import { ordenarExperiencias } from './experiencias';

/*
 * Trajetória (BL-13, BL-57), como no design: uma lista única, trabalho e educação juntos, da mais
 * recente para a mais antiga. Cada linha tem o período, o cargo com a instituição e a etiqueta do tipo;
 * no celular as colunas empilham.
 */

const ETIQUETA = { trabalho: 'Trabalho', educacao: 'Educação' } as const;

// "2022 - Atual" vira "2022 — Atual", como no design; o conteúdo guarda o texto como foi digitado.
const comTravessao = (periodo: string) => periodo.replace(/\s+[-–]\s+/g, ' — ');

const Qualification = () => {
  const { experiencias } = useConteudo();

  return (
    <Secao secao="trajetoria" titulo="Trajetória">
      <ol aria-label="Trajetória" className="flex flex-col border-b border-linha">
        {ordenarExperiencias(experiencias).map((e) => (
          <li key={`${e.cargo}-${e.periodo}`} className="flex flex-wrap gap-x-34 gap-y-5 border-t border-linha py-21">
            <p className="flex-[1_1_200px] font-titulo text-[0.8125rem] tracking-[0.1em] text-apoio uppercase">
              {comTravessao(e.periodo)}
            </p>
            <div className="min-w-0 flex-[1.618_1_320px]">
              <h3 className="font-texto text-corpo font-semibold text-texto">{e.cargo}</h3>
              <p className="mt-5 text-apoio">{e.instituicao}</p>
            </div>
            <p className="font-titulo text-[0.6875rem] tracking-[0.16em] text-destaque uppercase">{ETIQUETA[e.tipo]}</p>
          </li>
        ))}
      </ol>
    </Secao>
  );
};

export default Qualification;
