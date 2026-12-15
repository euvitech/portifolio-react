import { useId, useState, type FormEvent } from 'react';
import { useConteudo } from '../../content/conteudo';
import { nomeDoCv } from '../../content/cv';
import { comandosDisponiveis, interpretarComando } from './comandos';

/*
 * Barra de comando do início (BL-11; desenho da BL-55). Atalho válido leva à seção e põe o foco
 * nela; "cv" baixa o currículo do conteúdo; o resto vira ajuda em texto, anunciada pelo leitor de
 * tela. Enter envia (um campo só: envio implícito). As fichas são os atalhos mais usados, como links.
 */

const FICHAS = [
  { rotulo: 'projetos', ancora: 'projetos', secao: 'projetos' },
  { rotulo: 'stack', ancora: 'stack', secao: 'habilidades' },
  { rotulo: 'agora', ancora: 'agora', secao: 'aprendizado' },
  { rotulo: 'contato', ancora: 'contato', secao: 'contato' },
] as const;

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
  const { sobre, projetos, habilidades, aprendizado, trajetoria, contato } = aparencia.secoes;
  const secoes = { sobre, projetos, habilidades, aprendizado, trajetoria, contato };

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
    <form role="search" aria-label="Barra de comando" onSubmit={executar} className="mt-13">
      <div className="flex flex-wrap items-center gap-x-13 gap-y-5 rounded-[13px] border border-linha bg-superficie py-5 pr-8 pl-21 font-titulo text-[0.875rem]">
        <span aria-hidden="true" className="text-destaque">
          ›
        </span>
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          aria-label="Pergunte ou navegue pelo portfólio"
          placeholder="pergunte ou navegue…"
          aria-describedby={`${id}-dica`}
          className="min-h-alvo min-w-0 flex-[1_1_150px] border-0 bg-transparent font-titulo text-[0.875rem] text-texto placeholder:text-apoio"
        />
        <span className="flex flex-wrap gap-5 text-[0.75rem]">
          {FICHAS.filter((f) => aparencia.secoes[f.secao]).map((f) => (
            <a
              key={f.ancora}
              href={`#${f.ancora}`}
              className="flex min-h-alvo items-center rounded-full px-13 text-apoio hover:text-destaque"
            >
              {f.rotulo}
            </a>
          ))}
        </span>
      </div>
      <p id={`${id}-dica`} className="sr-only">
        Digite e aperte Enter. Atalhos: {comandosDisponiveis(secoes).join(', ')}.
      </p>
      {ajuda && (
        <p role="status" className="mt-8 font-titulo text-[0.75rem] text-apoio">
          {ajuda}
        </p>
      )}
    </form>
  );
}
