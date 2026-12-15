import { useState } from 'react';
import './qualification.css';
import { useConteudo } from '../../content/conteudo';
import { ordenarExperiencias } from './experiencias';
import Icone from '../icones/Icone';
import type { NomeDoIcone } from '../icones/svgs';

type Aba = 'educacao' | 'trabalho';

const ABAS: { id: Aba; rotulo: string; icone: NomeDoIcone }[] = [
  { id: 'educacao', rotulo: 'Educação', icone: 'uil-graduation-cap' },
  { id: 'trabalho', rotulo: 'Experiência', icone: 'uil-briefcase-alt' },
];

const Qualification = () => {
  const { experiencias } = useConteudo();
  const [aba, setAba] = useState<Aba>('educacao');

  return (
    <section className="qualification section" id="qualification">
      <h2 className="section__title">Minhas Qualificações</h2>
      <span className="section__subtitle">Minha jornada pessoal</span>

      <div className="qualification__container container">
        <div className="qualification__tabs">
          {ABAS.map((a) => (
            <button
              type="button"
              key={a.id}
              className={
                aba === a.id ? 'qualification__button qualification__active button--flex' : 'qualification__button button--flex'
              }
              aria-pressed={aba === a.id}
              onClick={() => setAba(a.id)}
            >
              <Icone nome={a.icone} className="qualification__icon" />
              {a.rotulo}
            </button>
          ))}
        </div>

        <div className="qualification__sections">
          {ABAS.map((a) => (
            <div key={a.id} className="qualification__content" hidden={aba !== a.id}>
              {ordenarExperiencias(experiencias)
                .filter((e) => e.tipo === a.id)
                .map((e, i) => {
                  const dados = (
                    <div>
                      <h3 className="qualification__title">{e.cargo}</h3>
                      <span className="qualification__subtitle">{e.instituicao}</span>
                      <div className="qualification__calendar">
                        <Icone nome="uil-calendar-alt" />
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
                        <>
                          {dados}
                          {linha}
                        </>
                      ) : (
                        <>
                          <div></div>
                          {linha}
                          {dados}
                        </>
                      )}
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Qualification;
