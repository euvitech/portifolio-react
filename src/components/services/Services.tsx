import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import './services.css';
import { useConteudo } from '../../content/conteudo';
import Icone from '../icones/Icone';
import type { NomeDoIcone } from '../icones/svgs';

// Ícones na ordem dos serviços do conteúdo; repetem se houver mais serviços.
const ICONES: NomeDoIcone[] = ['uil-web-grid', 'uil-arrow', 'uil-edit'];

const Services = () => {
  const { servicos } = useConteudo();
  const [aberto, setAberto] = useState<number | null>(null);
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);
  const fechar = useRef<HTMLButtonElement>(null);
  const ultimoAberto = useRef<number | null>(null);

  useEffect(() => {
    if (aberto !== null) {
      ultimoAberto.current = aberto;
      fechar.current?.focus();
    } else if (ultimoAberto.current !== null) {
      // Ao fechar, o foco volta para o "Ver mais" que abriu o diálogo.
      botoes.current[ultimoAberto.current]?.focus();
      ultimoAberto.current = null;
    }
  }, [aberto]);

  const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setAberto(null);
    // "Fechar" é o único controle do diálogo: o Tab não sai dele enquanto está aberto.
    if (e.key === 'Tab') e.preventDefault();
  };
  const aoClicarNoVeu = (e: MouseEvent) => {
    if (e.target === e.currentTarget) setAberto(null);
  };

  return (
    <section className="services section" id="services">
      <h2 className="section__title">Meus Serviços</h2>
      <span className="section__subtitle">O que eu ofereço</span>

      <div className="services__container container grid">
        {servicos.map((servico, i) => (
          <div className="services__content" key={servico.titulo}>
            <div>
              <Icone nome={ICONES[i % ICONES.length]} className="services__icon" />
              <h3 className="services__title">{servico.titulo}</h3>
            </div>

            <button
              type="button"
              className="services__button"
              aria-expanded={aberto === i}
              aria-label={`Ver mais sobre ${servico.titulo}`}
              ref={(el) => {
                botoes.current[i] = el;
              }}
              onClick={() => setAberto(i)}
            >
              Ver mais <Icone nome="uil-arrow-right" className="services__button-icon" />
            </button>

            {aberto === i && (
              <div className="services__modal active-modal" data-testid="servicos-veu" onClick={aoClicarNoVeu}>
                <div
                  className="services__modal-content"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={`servico-${i}-titulo`}
                  onKeyDown={aoTeclar}
                >
                  <button
                    type="button"
                    className="services__modal-close"
                    aria-label="Fechar"
                    ref={fechar}
                    onClick={() => setAberto(null)}
                  >
                    <Icone nome="uil-times" />
                  </button>

                  <h3 className="services__modal-title" id={`servico-${i}-titulo`}>
                    {servico.titulo}
                  </h3>
                  <p className="services__modal-description">{servico.descricao}</p>

                  <ul className="services__modal-services grid">
                    {servico.itens.map((item) => (
                      <li className="services__modal-service" key={item}>
                        <Icone nome="uil-check-circle" className="services__modal-icon" />
                        <p className="services__modal-info">{item}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Services;
