import { useEffect, useId, useState, type ChangeEvent, type ReactNode } from 'react';
import type { Conteudo, Projeto } from '../content/schema';
import Projetos from '../components/projetos/Projetos';
import { enviarArquivo, salvarConteudo } from './api';
import PreviaSite from './PreviaSite';
import { alternarVisivel, emOrdem, mover, novoProjeto } from './projetos-painel';
import { tiposAceitos } from './protocolo';
import { alterado, errosPorCaminho } from './rascunho';

/*
 * Aba Projetos do painel (BL-18). Lista na ordem do site, com subir/descer, visibilidade e
 * Editar; o editor abre abaixo da lista. A validação vem do schema (errosPorCaminho).
 */

type CampoTexto = 'titulo' | 'link';
type CampoEditor = CampoTexto | 'categoria' | 'capa';

// Ordem da tela no editor: é a ordem em que o foco procura o primeiro erro.
const CAMPOS_EDITOR: CampoEditor[] = ['titulo', 'categoria', 'link', 'capa'];

type Estado = { tipo: 'parado' } | { tipo: 'salvando' } | { tipo: 'salvo' } | { tipo: 'erro'; mensagem: string };

type Props = {
  inicial: Conteudo;
  /** O que está salvo agora, se outra aba salvou depois de abrir esta. Esta aba salva só os projetos por cima. */
  base?: Conteudo;
  onSalvo?: (c: Conteudo) => void;
};

const rotuloClasse = 'font-titulo text-nota uppercase tracking-wider text-apoio';
const campoClasse =
  'w-full rounded-md border border-borda-campo bg-superficie px-13 py-8 text-corpo text-texto aria-[invalid=true]:border-erro';
const botaoPequeno =
  'inline-flex min-h-alvo min-w-alvo items-center justify-center rounded-md border border-borda-campo px-8 text-texto disabled:opacity-40';

export default function ProjetosEditor({ inicial, base, onSalvo }: Props) {
  const [salvo, setSalvo] = useState(inicial);
  const [rascunho, setRascunho] = useState(inicial);
  const [aberto, setAberto] = useState<string | null>(null);
  const [tocados, setTocados] = useState<Set<string>>(new Set());
  const [tentouSalvar, setTentouSalvar] = useState(false);
  const [estado, setEstado] = useState<Estado>({ tipo: 'parado' });
  const [enviando, setEnviando] = useState(false);
  const [errosEnvio, setErrosEnvio] = useState<Record<string, string>>({});
  // Id do elemento que recebe o foco depois de renderizar (botão movido, campo novo, primeiro erro).
  const [focar, setFocar] = useState<string | null>(null);
  const id = useId();

  useEffect(() => {
    if (!focar) return;
    document.getElementById(focar)?.focus();
    setFocar(null);
  }, [focar]);

  const lista = emOrdem(rascunho.projetos);
  const erros = errosPorCaminho(rascunho);
  const sujo = alterado(salvo, rascunho);
  const indice = (projetoId: string) => rascunho.projetos.findIndex((p) => p.id === projetoId);
  const erroDe = (projetoId: string, campo: CampoEditor) => erros[`projetos.${indice(projetoId)}.${campo}`];
  const erroVisivel = (projetoId: string, campo: CampoEditor) =>
    tentouSalvar || tocados.has(`${projetoId}.${campo}`) ? erroDe(projetoId, campo) : undefined;
  const idDe = (projetoId: string, parte: string) => `${id}-${projetoId}-${parte}`;

  const trocarProjetos = (projetos: Projeto[]) => {
    setRascunho((atual) => ({ ...atual, projetos }));
    if (estado.tipo !== 'salvando') setEstado({ tipo: 'parado' });
  };

  const mudarCampo = (projetoId: string, campo: CampoEditor, valor: string) => {
    trocarProjetos(rascunho.projetos.map((p) => (p.id === projetoId ? { ...p, [campo]: valor } : p)));
    setTocados((atual) => new Set(atual).add(`${projetoId}.${campo}`));
  };

  const moverProjeto = (projetoId: string, passo: -1 | 1) => {
    const novos = mover(rascunho.projetos, projetoId, passo);
    trocarProjetos(novos);
    // O foco acompanha o projeto; se ele chegou na ponta, passa para o botão que ainda anda.
    const posicao = novos.findIndex((p) => p.id === projetoId);
    const naPonta = passo === -1 ? posicao === 0 : posicao === novos.length - 1;
    const mesmo = passo === -1 ? 'subir' : 'descer';
    const outro = passo === -1 ? 'descer' : 'subir';
    setFocar(idDe(projetoId, naPonta ? outro : mesmo));
  };

  const criar = () => {
    const novo = novoProjeto(rascunho.projetos);
    trocarProjetos([...rascunho.projetos, novo]);
    setAberto(novo.id);
    setFocar(idDe(novo.id, 'titulo'));
  };

  const trocarCapa = async (projetoId: string, e: ChangeEvent<HTMLInputElement>) => {
    const escolhido = e.target.files?.[0];
    e.target.value = '';
    if (!escolhido) return;
    setEnviando(true);
    setErrosEnvio((atual) => {
      const resto = { ...atual };
      delete resto[projetoId];
      return resto;
    });
    try {
      mudarCampo(projetoId, 'capa', await enviarArquivo('projetos', escolhido));
    } catch (erro) {
      setErrosEnvio((atual) => ({ ...atual, [projetoId]: erro instanceof Error ? erro.message : String(erro) }));
    } finally {
      setEnviando(false);
    }
  };

  const salvar = async () => {
    setTentouSalvar(true);
    for (const projeto of lista) {
      const campo = CAMPOS_EDITOR.find((c) => erroDe(projeto.id, c));
      if (campo) {
        setAberto(projeto.id);
        setFocar(idDe(projeto.id, campo));
        return;
      }
    }
    const novo = { ...(base ?? salvo), projetos: rascunho.projetos };
    const outros = Object.entries(errosPorCaminho(novo));
    if (outros.length > 0) {
      setEstado({ tipo: 'erro', mensagem: outros.map(([caminho, msg]) => `${caminho}: ${msg}`).join('; ') });
      return;
    }
    setEstado({ tipo: 'salvando' });
    try {
      await salvarConteudo(novo);
      setSalvo(novo);
      setRascunho(novo);
      setTocados(new Set());
      setTentouSalvar(false);
      setEstado({ tipo: 'salvo' });
      onSalvo?.(novo);
    } catch (erro) {
      setEstado({ tipo: 'erro', mensagem: erro instanceof Error ? erro.message : String(erro) });
    }
  };

  const descartar = () => {
    setRascunho(salvo);
    if (aberto && !salvo.projetos.some((p) => p.id === aberto)) setAberto(null);
    setTocados(new Set());
    setTentouSalvar(false);
    setErrosEnvio({});
    setEstado({ tipo: 'parado' });
  };

  const salvando = estado.tipo === 'salvando';
  const projetoAberto = rascunho.projetos.find((p) => p.id === aberto);
  const nenhumVisivel = !rascunho.projetos.some((p) => p.visivel);

  return (
    <div className="grid gap-34 lg:grid-cols-2">
      <form
        noValidate
        aria-label="Projetos"
        className="flex flex-col gap-21"
        onSubmit={(e) => {
          e.preventDefault();
          void salvar();
        }}
      >
        {nenhumVisivel && (
          <p className="rounded-md border border-linha bg-superficie p-13">
            Nenhum projeto visível: o site vai mostrar a seção Projetos vazia. Marque “Mostrar no site” em pelo menos um.
          </p>
        )}

        <ol aria-label="Projetos, na ordem do site" className="flex flex-col gap-8">
          {lista.map((projeto, posicao) => {
            const comErro = CAMPOS_EDITOR.some((c) => erroVisivel(projeto.id, c));
            return (
              <li
                key={projeto.id}
                className={`flex flex-wrap items-center gap-8 rounded-md border p-8 ${projeto.id === aberto ? 'border-destaque' : 'border-linha'}`}
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <h3 className="truncate font-titulo text-corpo">{projeto.titulo}</h3>
                  <span className="text-nota text-apoio">
                    {projeto.categoria === 'web' ? 'Web' : 'Design'}
                    {projeto.visivel ? '' : ' · oculto'}
                    {comErro && <span className="text-erro"> · precisa de ajuste</span>}
                  </span>
                </div>
                <button
                  type="button"
                  id={idDe(projeto.id, 'subir')}
                  aria-label={`Subir ${projeto.titulo}`}
                  disabled={posicao === 0}
                  onClick={() => moverProjeto(projeto.id, -1)}
                  className={botaoPequeno}
                >
                  <span aria-hidden="true">↑</span>
                </button>
                <button
                  type="button"
                  id={idDe(projeto.id, 'descer')}
                  aria-label={`Descer ${projeto.titulo}`}
                  disabled={posicao === lista.length - 1}
                  onClick={() => moverProjeto(projeto.id, 1)}
                  className={botaoPequeno}
                >
                  <span aria-hidden="true">↓</span>
                </button>
                <label className="inline-flex min-h-alvo items-center gap-5 text-nota">
                  <input
                    type="checkbox"
                    checked={projeto.visivel}
                    aria-label={`Mostrar ${projeto.titulo} no site`}
                    onChange={() => trocarProjetos(alternarVisivel(rascunho.projetos, projeto.id))}
                    className="size-[1.125rem] accent-destaque"
                  />
                  <span aria-hidden="true">Mostrar no site</span>
                </label>
                <button
                  type="button"
                  aria-label={`Editar ${projeto.titulo}`}
                  aria-expanded={projeto.id === aberto}
                  onClick={() => setAberto(projeto.id === aberto ? null : projeto.id)}
                  className={`${botaoPequeno} px-13`}
                >
                  Editar
                </button>
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={criar}
          className="min-h-alvo self-start rounded-md border border-dashed border-borda-campo px-21 font-titulo text-texto"
        >
          + Novo projeto
        </button>

        {projetoAberto && (
          <fieldset
            aria-label={`Editar ${projetoAberto.titulo}`}
            className="flex flex-col gap-13 rounded-md border border-destaque p-21"
          >
            <legend className="px-5 font-titulo text-corpo">Editar “{projetoAberto.titulo}”</legend>
            <CampoProjeto
              rotulo="Título"
              idCampo={idDe(projetoAberto.id, 'titulo')}
              erro={erroVisivel(projetoAberto.id, 'titulo')}
            >
              {(props) => (
                <input
                  type="text"
                  value={projetoAberto.titulo}
                  onChange={(e) => mudarCampo(projetoAberto.id, 'titulo', e.target.value)}
                  {...props}
                />
              )}
            </CampoProjeto>
            <CampoProjeto
              rotulo="Categoria"
              idCampo={idDe(projetoAberto.id, 'categoria')}
              erro={erroVisivel(projetoAberto.id, 'categoria')}
            >
              {(props) => (
                <select
                  value={projetoAberto.categoria}
                  onChange={(e) => mudarCampo(projetoAberto.id, 'categoria', e.target.value)}
                  {...props}
                >
                  <option value="web">Web</option>
                  <option value="design">Design</option>
                </select>
              )}
            </CampoProjeto>
            <CampoProjeto
              rotulo="Link do projeto"
              idCampo={idDe(projetoAberto.id, 'link')}
              erro={erroVisivel(projetoAberto.id, 'link')}
            >
              {(props) => (
                <input
                  type="url"
                  placeholder="https://"
                  value={projetoAberto.link}
                  onChange={(e) => mudarCampo(projetoAberto.id, 'link', e.target.value)}
                  {...props}
                />
              )}
            </CampoProjeto>
            <CampoProjeto
              rotulo="Trocar a capa"
              idCampo={idDe(projetoAberto.id, 'capa')}
              erro={errosEnvio[projetoAberto.id] ?? erroVisivel(projetoAberto.id, 'capa')}
              arquivo
            >
              {(props) => (
                <>
                  <code className="font-titulo text-nota text-apoio">{projetoAberto.capa || 'sem capa'}</code>
                  <input
                    type="file"
                    accept={tiposAceitos('projetos')}
                    disabled={enviando}
                    onChange={(e) => void trocarCapa(projetoAberto.id, e)}
                    {...props}
                    className="text-nota"
                  />
                  {enviando && <span className="text-nota text-apoio">Enviando…</span>}
                </>
              )}
            </CampoProjeto>
          </fieldset>
        )}

        {estado.tipo === 'salvo' && (
          <p role="status" className="rounded-md border border-linha p-13">
            Salvo em src/content/portfolio.json. Para publicar: revise o git diff, faça o commit, o git push e o PR.
          </p>
        )}
        {estado.tipo === 'erro' && (
          <p role="alert" className="rounded-md border border-erro p-13 text-erro">
            Não foi possível salvar: {estado.mensagem}
          </p>
        )}

        <div className="flex flex-wrap gap-13">
          <button
            type="submit"
            disabled={!sujo || salvando}
            className="min-h-alvo rounded-md bg-destaque px-21 font-titulo text-sobre-destaque disabled:opacity-50"
          >
            {salvando ? 'Salvando…' : 'Salvar'}
          </button>
          <button
            type="button"
            onClick={descartar}
            disabled={!sujo || salvando}
            className="min-h-alvo rounded-md border border-borda-campo px-21 font-titulo text-texto disabled:opacity-50"
          >
            Descartar
          </button>
        </div>
      </form>

      <PreviaSite conteudo={rascunho}>
        <Projetos />
      </PreviaSite>
    </div>
  );
}

type PropsDoControle = {
  id: string;
  className: string;
  'aria-invalid'?: 'true';
  'aria-describedby'?: string;
};

/** Rótulo visível, controle e erro em texto logo abaixo, ligado ao controle por aria-describedby. */
function CampoProjeto({
  rotulo,
  idCampo,
  erro,
  arquivo = false,
  children,
}: {
  rotulo: string;
  idCampo: string;
  erro?: string;
  arquivo?: boolean;
  children: (props: PropsDoControle) => ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      <label htmlFor={idCampo} className={rotuloClasse}>
        {rotulo}
      </label>
      {children({
        id: idCampo,
        className: arquivo ? '' : campoClasse,
        'aria-invalid': erro ? 'true' : undefined,
        'aria-describedby': erro ? `${idCampo}-erro` : undefined,
      })}
      {erro && (
        <span id={`${idCampo}-erro`} className="text-nota text-erro">
          {erro}
        </span>
      )}
    </div>
  );
}
