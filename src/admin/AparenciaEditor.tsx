import { useId } from 'react';
import type { Conteudo } from '../content/schema';
import { ROTULOS_NO_PAINEL } from '../components/layout/secoes';
import ConteudoDoSite from '../ConteudoDoSite';
import PreviaSite from './PreviaSite';
import { BarraSalvar, rotuloClasse, useAba, type PropsDaAba } from './aba';

/*
 * Aba Aparência do painel (BL-19): tema padrão, quais seções aparecem, a animação do logo e a
 * barra de comando. A prévia é o site inteiro, então cada escolha aparece na hora.
 */

type Aparencia = Conteudo['aparencia'];

const TEMAS: { valor: Aparencia['temaPadrao']; rotulo: string; dica: string }[] = [
  { valor: 'claro', rotulo: 'Claro', dica: 'bom para quem recruta e lê em tela clara' },
  { valor: 'escuro', rotulo: 'Escuro', dica: 'o visual de editor de código' },
  { valor: 'sistema', rotulo: 'Seguir o aparelho', dica: 'claro ou escuro conforme o aparelho de quem visita' },
];

const caixa = 'size-[1.125rem] accent-destaque';
const linhaDeEscolha = 'inline-flex min-h-alvo items-center gap-8';

export default function AparenciaEditor(props: PropsDaAba) {
  const aba = useAba({ ...props, partes: ['aparencia'] });
  const aparencia = aba.rascunho.aparencia;
  const id = useId();

  const mudar = (parte: Partial<Aparencia>) =>
    aba.setRascunho((atual) => ({ ...atual, aparencia: { ...atual.aparencia, ...parte } }));

  return (
    <div className="grid gap-34 lg:grid-cols-2">
      <form
        noValidate
        aria-label="Aparência"
        className="flex flex-col gap-21"
        onSubmit={(e) => {
          e.preventDefault();
          void aba.salvar(() => null);
        }}
      >
        <fieldset role="radiogroup" aria-labelledby={`${id}-tema`} className="flex flex-col gap-5">
          <legend id={`${id}-tema`} className={rotuloClasse}>
            Tema padrão
          </legend>
          <p className="text-nota text-apoio">O tema com que o site abre. Quem visita ainda pode trocar no botão do topo.</p>
          {TEMAS.map((tema) => (
            <div key={tema.valor} className="flex flex-wrap items-center gap-x-8">
              <label className={linhaDeEscolha}>
                <input
                  type="radio"
                  name={`${id}-tema-padrao`}
                  value={tema.valor}
                  checked={aparencia.temaPadrao === tema.valor}
                  onChange={() => mudar({ temaPadrao: tema.valor })}
                  aria-describedby={`${id}-dica-${tema.valor}`}
                  className={caixa}
                />
                <span>{tema.rotulo}</span>
              </label>
              <span id={`${id}-dica-${tema.valor}`} className="text-nota text-apoio">
                ({tema.dica})
              </span>
            </div>
          ))}
        </fieldset>

        <fieldset className="flex flex-col gap-5">
          <legend className={rotuloClasse}>Seções do site</legend>
          <p className="text-nota text-apoio">Desmarcada, a seção some do site e do menu.</p>
          {ROTULOS_NO_PAINEL.map(({ id: secao, rotulo }) => (
            <label key={secao} className={linhaDeEscolha}>
              <input
                type="checkbox"
                aria-label={`Mostrar a seção ${rotulo}`}
                checked={aparencia.secoes[secao]}
                onChange={(e) => mudar({ secoes: { ...aparencia.secoes, [secao]: e.target.checked } })}
                className={caixa}
              />
              <span aria-hidden="true">{rotulo}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="flex flex-col gap-5">
          <legend className={rotuloClasse}>Início</legend>
          <label className={linhaDeEscolha}>
            <input
              type="checkbox"
              checked={aparencia.animacaoLogo}
              onChange={(e) => mudar({ animacaoLogo: e.target.checked })}
              aria-describedby={`${id}-dica-logo`}
              className={caixa}
            />
            <span>Animação do logo</span>
          </label>
          <p id={`${id}-dica-logo`} className="text-nota text-apoio">
            Quem pede menos movimento no aparelho sempre vê o logo já desenhado.
          </p>
          <label className={linhaDeEscolha}>
            <input
              type="checkbox"
              checked={aparencia.barraDeComando}
              onChange={(e) => mudar({ barraDeComando: e.target.checked })}
              className={caixa}
            />
            <span>Barra de comando</span>
          </label>
        </fieldset>

        <BarraSalvar estado={aba.estado} sujo={aba.sujo} onDescartar={aba.descartar} />
      </form>

      <PreviaSite conteudo={aba.rascunho}>
        <ConteudoDoSite />
      </PreviaSite>
    </div>
  );
}
