import { useId, useState, type FormEvent } from 'react';
import { useConteudo } from '../../content/conteudo';
import { nomeDoCv } from '../../content/cv';
import { comandosDisponiveis, interpretarComando } from './comandos';

/*
 * Barra de comando do início (BL-11). Atalho válido leva à seção e põe o foco nela; "cv" baixa
 * o currículo do conteúdo; o resto vira ajuda em texto, anunciada pelo leitor de tela.
 */

function irPara(id: string) {
  const alvo = document.getElementById(id);
  window.location.hash = id;
  if (!alvo) return;
  if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
  alvo.focus();
}

export default function BarraDeComando() {
  const { perfil, aparencia } = useConteudo();
  const [texto, setTexto] = useState('');
  const [ajuda, setAjuda] = useState('');
  const id = useId();
  const secoes = { sobre: aparencia.secoes.sobre, projetos: aparencia.secoes.projetos, contato: aparencia.secoes.contato };

  const executar = (e: FormEvent) => {
    e.preventDefault();
    const acao = interpretarComando(texto, secoes);
    if (acao.tipo === 'ajuda') {
      setAjuda(acao.mensagem);
      return;
    }
    setAjuda('');
    setTexto('');
    if (acao.tipo === 'ir') {
      irPara(acao.destino);
      return;
    }
    const link = document.createElement('a');
    link.setAttribute('href', perfil.cv);
    link.setAttribute('download', nomeDoCv(perfil.nome));
    link.click();
  };

  return (
    <form role="search" aria-label="Barra de comando" onSubmit={executar} className="barra-comando">
      <label htmlFor={`${id}-comando`} className="barra-comando__rotulo">
        Comando
      </label>
      <div className="barra-comando__linha">
        <span aria-hidden="true" className="barra-comando__prompt">
          &gt;
        </span>
        <input
          id={`${id}-comando`}
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          placeholder="projetos"
          aria-describedby={`${id}-dica`}
          className="barra-comando__campo"
        />
        <button type="submit" className="barra-comando__botao">
          Ir
        </button>
      </div>
      <p id={`${id}-dica`} className="barra-comando__dica">
        Atalhos: {comandosDisponiveis(secoes).join(', ')}.
      </p>
      {ajuda && (
        <p role="status" className="barra-comando__ajuda">
          {ajuda}
        </p>
      )}
    </form>
  );
}
