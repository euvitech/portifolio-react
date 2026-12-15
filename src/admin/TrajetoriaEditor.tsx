import { useId, useState } from 'react';
import type { Conteudo } from '../content/schema';
import Qualification from '../components/qualification/Qualification';
import Skills from '../components/skills/Skills';
import { maisRecentePrimeiro } from '../components/qualification/experiencias';
import PreviaSite from './PreviaSite';
import { BarraSalvar, Campo, botaoPequeno, campoClasse, useAba, type PropsDaAba } from './aba';

/*
 * Aba Trajetória do painel (BL-19): experiências (na ordem do site, pelo início) e grupos de
 * habilidades. A validação vem do schema (errosPorCaminho); a prévia mostra as duas seções.
 */

type Experiencia = Conteudo['experiencias'][number];
type CampoExperiencia = keyof Experiencia;
type Habilidades = Conteudo['habilidades'];

// Ordem da tela no editor: é a ordem em que o foco procura o primeiro erro.
const CAMPOS: CampoExperiencia[] = ['tipo', 'cargo', 'instituicao', 'periodo', 'inicio'];
const NIVEIS = ['Básico', 'Intermediário', 'Avançado'];

export default function TrajetoriaEditor(props: PropsDaAba) {
  const aba = useAba({ ...props, partes: ['experiencias', 'habilidades'] });
  const { rascunho, setRascunho, erros, tentouSalvar } = aba;
  const [aberto, setAberto] = useState<number | null>(null);
  const [tocados, setTocados] = useState<Set<string>>(new Set());
  const id = useId();

  const exps = rascunho.experiencias;
  // Índices na ordem do site; o índice no array é a identidade da experiência no rascunho.
  const ordem = exps.map((_, i) => i).sort((a, b) => maisRecentePrimeiro(exps[a], exps[b]));
  const idExp = (i: number, campo: string) => `${id}-exp-${i}-${campo}`;
  const idHab = (g: number, parte: string) => `${id}-hab-${g}-${parte}`;
  const visivel = (caminho: string) => (tentouSalvar || tocados.has(caminho) ? erros[caminho] : undefined);
  const tocar = (caminho: string) => setTocados((atual) => new Set(atual).add(caminho));
  const nomeExp = (e: Experiencia) => e.cargo || 'experiência sem nome';

  const trocarExperiencias = (experiencias: Experiencia[]) => setRascunho((atual) => ({ ...atual, experiencias }));
  const trocarHabilidades = (habilidades: Habilidades) => setRascunho((atual) => ({ ...atual, habilidades }));

  const mudarExp = (i: number, campo: CampoExperiencia, valor: string) => {
    trocarExperiencias(exps.map((e, j) => (j === i ? ({ ...e, [campo]: valor } as Experiencia) : e)));
    tocar(`experiencias.${i}.${campo}`);
  };

  const novaExp = () => {
    const i = exps.length;
    trocarExperiencias([...exps, { tipo: 'trabalho', cargo: '', instituicao: '', periodo: '', inicio: '' }]);
    setAberto(i);
    aba.focar(idExp(i, 'cargo'));
  };

  const removerExp = (i: number) => {
    trocarExperiencias(exps.filter((_, j) => j !== i));
    setAberto((atual) => (atual === null || atual === i ? null : atual > i ? atual - 1 : atual));
    setTocados(new Set());
  };

  const mudarHabilidades = (mudar: (h: Habilidades) => Habilidades, caminho?: string) => {
    trocarHabilidades(mudar(structuredClone(rascunho.habilidades)));
    if (caminho) tocar(caminho);
  };

  const novaHabilidade = (g: number) => {
    const i = rascunho.habilidades[g].itens.length;
    mudarHabilidades((h) => {
      h[g].itens.push({ nome: '', nivel: 'Básico' });
      return h;
    });
    aba.focar(idHab(g, `${i}-nome`));
  };

  const removerHabilidade = (g: number, i: number) => {
    mudarHabilidades((h) => {
      h[g].itens.splice(i, 1);
      return h;
    });
    setTocados(new Set());
  };

  const novoGrupo = () => {
    const g = rascunho.habilidades.length;
    mudarHabilidades((h) => [...h, { grupo: '', itens: [{ nome: '', nivel: 'Básico' }] }]);
    aba.focar(idHab(g, 'grupo'));
  };

  const removerGrupo = (g: number) => {
    mudarHabilidades((h) => h.filter((_, j) => j !== g));
    setTocados(new Set());
  };

  // Primeiro erro na ordem da tela: experiências na ordem do site, depois os grupos.
  const primeiroErro = () => {
    for (const i of ordem) {
      const campo = CAMPOS.find((c) => erros[`experiencias.${i}.${c}`]);
      if (campo) {
        setAberto(i);
        return idExp(i, campo);
      }
    }
    for (const [g, grupo] of rascunho.habilidades.entries()) {
      if (erros[`habilidades.${g}.grupo`]) return idHab(g, 'grupo');
      for (const i of grupo.itens.keys()) {
        if (erros[`habilidades.${g}.itens.${i}.nome`]) return idHab(g, `${i}-nome`);
        if (erros[`habilidades.${g}.itens.${i}.nivel`]) return idHab(g, `${i}-nivel`);
      }
      if (erros[`habilidades.${g}.itens`]) return idHab(g, 'nova');
    }
    return null;
  };

  const descartar = () => {
    aba.descartar();
    setTocados(new Set());
    setAberto((atual) => (atual !== null && atual < aba.salvo.experiencias.length ? atual : null));
  };

  const expAberta = aberto === null ? undefined : exps[aberto];

  return (
    <div className="grid gap-34 lg:grid-cols-2">
      <form
        noValidate
        aria-label="Trajetória"
        className="flex flex-col gap-21"
        onSubmit={(e) => {
          e.preventDefault();
          void aba.salvar(primeiroErro);
        }}
      >
        <h2 className="font-titulo text-subtitulo">Experiências</h2>
        <ol aria-label="Experiências, da mais recente para a mais antiga" className="flex flex-col gap-8">
          {ordem.map((i) => {
            const exp = exps[i];
            const comErro = CAMPOS.some((c) => visivel(`experiencias.${i}.${c}`));
            return (
              <li
                key={i}
                className={`flex flex-wrap items-center gap-8 rounded-md border p-8 ${i === aberto ? 'border-destaque' : 'border-linha'}`}
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <h3 className="truncate font-titulo text-corpo">{exp.cargo}</h3>
                  <span className="text-nota text-apoio">
                    {exp.tipo === 'trabalho' ? 'Trabalho' : 'Educação'}
                    {exp.periodo && ` · ${exp.periodo}`}
                    {comErro && <span className="text-erro"> · precisa de ajuste</span>}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label={`Editar ${nomeExp(exp)}`}
                  aria-expanded={i === aberto}
                  onClick={() => setAberto(i === aberto ? null : i)}
                  className={`${botaoPequeno} px-13`}
                >
                  Editar
                </button>
                <button
                  type="button"
                  aria-label={`Remover ${nomeExp(exp)}`}
                  onClick={() => removerExp(i)}
                  className={`${botaoPequeno} px-13`}
                >
                  Remover
                </button>
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={novaExp}
          className="min-h-alvo self-start rounded-md border border-dashed border-borda-campo px-21 font-titulo text-texto"
        >
          + Nova experiência
        </button>

        {expAberta && aberto !== null && (
          <fieldset
            aria-label={`Editar experiência ${expAberta.cargo}`.trim()}
            className="flex flex-col gap-13 rounded-md border border-destaque p-21"
          >
            <legend className="px-5 font-titulo text-corpo">Editar “{nomeExp(expAberta)}”</legend>
            <Campo rotulo="Tipo" idCampo={idExp(aberto, 'tipo')} erro={visivel(`experiencias.${aberto}.tipo`)}>
              {(p) => (
                <select value={expAberta.tipo} onChange={(e) => mudarExp(aberto, 'tipo', e.target.value)} {...p}>
                  <option value="trabalho">Trabalho</option>
                  <option value="educacao">Educação</option>
                </select>
              )}
            </Campo>
            {(
              [
                ['cargo', 'Cargo ou curso', ''],
                ['instituicao', 'Empresa ou instituição', ''],
                ['periodo', 'Período (como aparece no site)', '10/2021 - 08/2022'],
                ['inicio', 'Início (AAAA ou AAAA-MM)', '2021-10'],
              ] as const
            ).map(([campo, rotulo, exemplo]) => (
              <Campo key={campo} rotulo={rotulo} idCampo={idExp(aberto, campo)} erro={visivel(`experiencias.${aberto}.${campo}`)}>
                {(p) => (
                  <input
                    type="text"
                    placeholder={exemplo || undefined}
                    value={expAberta[campo]}
                    onChange={(e) => mudarExp(aberto, campo, e.target.value)}
                    {...p}
                  />
                )}
              </Campo>
            ))}
          </fieldset>
        )}

        <h2 className="font-titulo text-subtitulo">Habilidades</h2>
        {rascunho.habilidades.map((grupo, g) => {
          const nomeGrupo = grupo.grupo || 'sem nome';
          const erroItens = visivel(`habilidades.${g}.itens`);
          return (
            <fieldset
              key={g}
              aria-label={`Grupo ${nomeGrupo}`}
              className="flex flex-col gap-13 rounded-md border border-linha p-21"
            >
              <legend className="px-5 font-titulo text-corpo">{nomeGrupo}</legend>
              <Campo rotulo="Nome do grupo" idCampo={idHab(g, 'grupo')} erro={visivel(`habilidades.${g}.grupo`)}>
                {(p) => (
                  <input
                    type="text"
                    value={grupo.grupo}
                    onChange={(e) =>
                      mudarHabilidades((h) => {
                        h[g].grupo = e.target.value;
                        return h;
                      }, `habilidades.${g}.grupo`)
                    }
                    {...p}
                  />
                )}
              </Campo>
              <ul className="flex flex-col gap-13">
                {grupo.itens.map((item, i) => {
                  const caminho = `habilidades.${g}.itens.${i}`;
                  const erroNome = visivel(`${caminho}.nome`);
                  const erroNivel = visivel(`${caminho}.nivel`);
                  const niveis = NIVEIS.includes(item.nivel) ? NIVEIS : [item.nivel, ...NIVEIS];
                  return (
                    <li key={i} className="flex flex-wrap items-end gap-8">
                      <div className="flex min-w-0 flex-[2] flex-col gap-5">
                        <label htmlFor={idHab(g, `${i}-nome`)} className="text-nota text-apoio">
                          Habilidade {i + 1}
                        </label>
                        <input
                          id={idHab(g, `${i}-nome`)}
                          type="text"
                          value={item.nome}
                          aria-invalid={erroNome ? 'true' : undefined}
                          aria-describedby={erroNome ? `${idHab(g, `${i}-nome`)}-erro` : undefined}
                          onChange={(e) =>
                            mudarHabilidades((h) => {
                              h[g].itens[i].nome = e.target.value;
                              return h;
                            }, `${caminho}.nome`)
                          }
                          className={campoClasse}
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-5">
                        <label htmlFor={idHab(g, `${i}-nivel`)} className="text-nota text-apoio">
                          Nível da habilidade {i + 1}
                        </label>
                        <select
                          id={idHab(g, `${i}-nivel`)}
                          value={item.nivel}
                          aria-invalid={erroNivel ? 'true' : undefined}
                          onChange={(e) =>
                            mudarHabilidades((h) => {
                              h[g].itens[i].nivel = e.target.value;
                              return h;
                            }, `${caminho}.nivel`)
                          }
                          className={campoClasse}
                        >
                          {niveis.map((n) => (
                            <option key={n} value={n}>
                              {n || 'escolha o nível'}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remover ${item.nome || `habilidade ${i + 1}`}`}
                        onClick={() => removerHabilidade(g, i)}
                        className={`${botaoPequeno} px-13`}
                      >
                        Remover
                      </button>
                      {erroNome && (
                        <span id={`${idHab(g, `${i}-nome`)}-erro`} className="w-full text-nota text-erro">
                          {erroNome}
                        </span>
                      )}
                      {erroNivel && <span className="w-full text-nota text-erro">{erroNivel}</span>}
                    </li>
                  );
                })}
              </ul>
              {erroItens && <p className="text-nota text-erro">{erroItens}</p>}
              <div className="flex flex-wrap gap-8">
                <button
                  type="button"
                  id={idHab(g, 'nova')}
                  onClick={() => novaHabilidade(g)}
                  className="min-h-alvo rounded-md border border-dashed border-borda-campo px-13 text-texto"
                >
                  + Habilidade em {nomeGrupo}
                </button>
                <button type="button" onClick={() => removerGrupo(g)} className={`${botaoPequeno} px-13`}>
                  Remover o grupo {nomeGrupo}
                </button>
              </div>
            </fieldset>
          );
        })}
        <button
          type="button"
          onClick={novoGrupo}
          className="min-h-alvo self-start rounded-md border border-dashed border-borda-campo px-21 font-titulo text-texto"
        >
          + Novo grupo de habilidades
        </button>

        <BarraSalvar estado={aba.estado} sujo={aba.sujo} onDescartar={descartar} />
      </form>

      <PreviaSite conteudo={rascunho}>
        <Qualification />
        <Skills />
      </PreviaSite>
    </div>
  );
}
