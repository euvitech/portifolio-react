import { useId, useState, type ChangeEvent } from 'react';
import type { Conteudo } from '../content/schema';
import Home from '../components/home/Home';
import About from '../components/about/About';
import { enviarArquivo, salvarConteudo } from './api';
import { tiposAceitos, type PastaUpload } from './protocolo';
import PreviaSite from './PreviaSite';
import { alterado, definir, errosPorCaminho, ler } from './rascunho';

/*
 * Aba Perfil do painel (BL-17). Edita um rascunho do conteúdo inteiro; a prévia mostra as
 * seções de verdade com o rascunho. A validação vem do schema (errosPorCaminho).
 */

type Campo = { caminho: string; rotulo: string; tipo?: 'text' | 'email' | 'url' | 'tel'; limite?: number };

// Na ordem da tela: é a ordem em que o foco procura o primeiro erro.
const CAMPOS: Campo[] = [
  { caminho: 'perfil.nome', rotulo: 'Nome' },
  { caminho: 'perfil.funcao', rotulo: 'Função' },
  { caminho: 'perfil.bio', rotulo: 'Frase de apresentação', limite: 280 },
  { caminho: 'perfil.sobre', rotulo: 'Sobre', limite: 600 },
  { caminho: 'perfil.contatos.telefone', rotulo: 'Telefone', tipo: 'tel' },
  { caminho: 'perfil.contatos.whatsapp', rotulo: 'Link do WhatsApp', tipo: 'url' },
  { caminho: 'perfil.contatos.email', rotulo: 'E-mail', tipo: 'email' },
  { caminho: 'perfil.contatos.instagram.usuario', rotulo: 'Usuário do Instagram' },
  { caminho: 'perfil.contatos.instagram.url', rotulo: 'Link do Instagram', tipo: 'url' },
];

type Arquivo = { caminho: string; rotulo: string; pasta: PastaUpload };

const ARQUIVOS: Arquivo[] = [
  { caminho: 'perfil.foto', rotulo: 'Trocar a foto', pasta: 'perfil' },
  { caminho: 'perfil.fotoSobre', rotulo: 'Trocar a foto de Sobre', pasta: 'perfil' },
  { caminho: 'perfil.cv', rotulo: 'Trocar o CV (PDF)', pasta: 'cv' },
];

const ORDEM = [...CAMPOS.map((c) => c.caminho), ...ARQUIVOS.map((a) => a.caminho)];

type Estado = { tipo: 'parado' } | { tipo: 'salvando' } | { tipo: 'salvo' } | { tipo: 'erro'; mensagem: string };

const rotuloClasse = 'font-titulo text-nota uppercase tracking-wider text-apoio';
const campoClasse =
  'w-full rounded-md border border-borda-campo bg-superficie px-13 py-8 text-corpo text-texto aria-[invalid=true]:border-erro';

type Props = {
  inicial: Conteudo;
  /** O que está salvo agora, se outra aba salvou depois de abrir esta. Esta aba salva só o perfil por cima. */
  base?: Conteudo;
  onSalvo?: (c: Conteudo) => void;
};

export default function PerfilEditor({ inicial, base, onSalvo }: Props) {
  const [salvo, setSalvo] = useState(inicial);
  const [rascunho, setRascunho] = useState(inicial);
  const [tocados, setTocados] = useState<Set<string>>(new Set());
  const [tentouSalvar, setTentouSalvar] = useState(false);
  const [estado, setEstado] = useState<Estado>({ tipo: 'parado' });
  const [enviando, setEnviando] = useState<string | null>(null);
  const [errosEnvio, setErrosEnvio] = useState<Record<string, string>>({});
  const id = useId();

  const erros = errosPorCaminho(rascunho);
  const sujo = alterado(salvo, rascunho);
  const idDe = (caminho: string) => `${id}-${caminho.replaceAll('.', '-')}`;
  const erroVisivel = (caminho: string) => (tentouSalvar || tocados.has(caminho) ? erros[caminho] : undefined);

  const mudar = (caminho: string, valor: string) => {
    setRascunho((atual) => definir(atual, caminho, valor));
    setTocados((atual) => new Set(atual).add(caminho));
    if (estado.tipo !== 'salvando') setEstado({ tipo: 'parado' });
  };

  const trocarArquivo = async (arquivo: Arquivo, e: ChangeEvent<HTMLInputElement>) => {
    const escolhido = e.target.files?.[0];
    e.target.value = '';
    if (!escolhido) return;
    setEnviando(arquivo.caminho);
    setErrosEnvio((atual) => {
      const resto = { ...atual };
      delete resto[arquivo.caminho];
      return resto;
    });
    try {
      mudar(arquivo.caminho, await enviarArquivo(arquivo.pasta, escolhido));
    } catch (erro) {
      setErrosEnvio((atual) => ({ ...atual, [arquivo.caminho]: erro instanceof Error ? erro.message : String(erro) }));
    } finally {
      setEnviando(null);
    }
  };

  const salvar = async () => {
    setTentouSalvar(true);
    const primeiro = ORDEM.find((caminho) => erros[caminho]);
    if (primeiro) {
      document.getElementById(idDe(primeiro))?.focus();
      return;
    }
    const outros = Object.keys(erros);
    if (outros.length > 0) {
      setEstado({ tipo: 'erro', mensagem: `Há erros fora desta aba: ${outros.map((c) => `${c}: ${erros[c]}`).join('; ')}` });
      return;
    }
    setEstado({ tipo: 'salvando' });
    const novo = { ...(base ?? salvo), perfil: rascunho.perfil };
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
    setTocados(new Set());
    setTentouSalvar(false);
    setErrosEnvio({});
    setEstado({ tipo: 'parado' });
  };

  const salvando = estado.tipo === 'salvando';

  return (
    <div className="grid gap-34 lg:grid-cols-2">
      <form
        noValidate
        aria-label="Perfil"
        className="flex flex-col gap-21"
        onSubmit={(e) => {
          e.preventDefault();
          void salvar();
        }}
      >
        {CAMPOS.map((campo) => {
          const valor = ler(rascunho, campo.caminho);
          const erro = erroVisivel(campo.caminho);
          const idCampo = idDe(campo.caminho);
          const descricao =
            [erro && `${idCampo}-erro`, campo.limite && `${idCampo}-contador`].filter(Boolean).join(' ') || undefined;
          const props = {
            id: idCampo,
            value: valor,
            className: campoClasse,
            'aria-invalid': erro ? ('true' as const) : undefined,
            'aria-describedby': descricao,
            onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => mudar(campo.caminho, e.target.value),
          };
          return (
            <div key={campo.caminho} className="flex flex-col gap-5">
              <label htmlFor={idCampo} className={rotuloClasse}>
                {campo.rotulo}
              </label>
              {campo.limite ? (
                <textarea rows={campo.limite > 300 ? 6 : 3} {...props} />
              ) : (
                <input type={campo.tipo ?? 'text'} {...props} />
              )}
              <div className="flex justify-between gap-13 text-nota">
                {erro ? (
                  <span id={`${idCampo}-erro`} className="text-erro">
                    {erro}
                  </span>
                ) : (
                  <span />
                )}
                {campo.limite && (
                  <span id={`${idCampo}-contador`} className={valor.length > campo.limite ? 'text-erro' : 'text-apoio'}>
                    {valor.length}/{campo.limite}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {ARQUIVOS.map((arquivo) => {
          const idCampo = idDe(arquivo.caminho);
          const erro = errosEnvio[arquivo.caminho] ?? erroVisivel(arquivo.caminho);
          return (
            <div key={arquivo.caminho} className="flex flex-col gap-5">
              <label htmlFor={idCampo} className={rotuloClasse}>
                {arquivo.rotulo}
              </label>
              <code className="font-titulo text-nota text-apoio">{ler(rascunho, arquivo.caminho)}</code>
              <input
                id={idCampo}
                type="file"
                accept={tiposAceitos(arquivo.pasta)}
                disabled={enviando !== null}
                aria-invalid={erro ? 'true' : undefined}
                aria-describedby={erro ? `${idCampo}-erro` : undefined}
                onChange={(e) => void trocarArquivo(arquivo, e)}
                className="text-nota"
              />
              {enviando === arquivo.caminho && <span className="text-nota text-apoio">Enviando…</span>}
              {erro && (
                <span id={`${idCampo}-erro`} className="text-nota text-erro">
                  {erro}
                </span>
              )}
            </div>
          );
        })}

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
        <Home />
        <About />
      </PreviaSite>
    </div>
  );
}
