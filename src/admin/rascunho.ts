import { validarConteudo, type Conteudo } from '../content/schema';

/*
 * Ajudantes do rascunho do painel (BL-17). A validação é a do schema (uma regra, um lugar):
 * o painel só traduz "perfil.nome: o nome não pode ficar vazio" em erro do campo perfil.nome.
 */

/** Primeira mensagem de erro de cada caminho ("perfil.contatos.email" → "e-mail inválido"). */
export function errosPorCaminho(conteudo: Conteudo): Record<string, string> {
  const resultado = validarConteudo(conteudo);
  if (resultado.ok) return {};
  const erros: Record<string, string> = {};
  for (const erro of resultado.erros) {
    const separador = erro.indexOf(': ');
    const caminho = erro.slice(0, separador);
    if (!(caminho in erros)) erros[caminho] = erro.slice(separador + 2);
  }
  return erros;
}

export function alterado(salvo: Conteudo, rascunho: Conteudo): boolean {
  return JSON.stringify(salvo) !== JSON.stringify(rascunho);
}

type Objeto = Record<string, unknown>;

/** Lê um texto pelo caminho ("perfil.contatos.email"). */
export function ler(conteudo: Conteudo, caminho: string): string {
  const valor = caminho.split('.').reduce<unknown>((atual, chave) => (atual as Objeto)[chave], conteudo);
  return typeof valor === 'string' ? valor : '';
}

/** Cópia do conteúdo com o valor trocado no caminho; o original não muda. */
export function definir(conteudo: Conteudo, caminho: string, valor: string): Conteudo {
  const copia = structuredClone(conteudo);
  const chaves = caminho.split('.');
  const ultima = chaves.pop() as string;
  const pai = chaves.reduce<Objeto>((atual, chave) => atual[chave] as Objeto, copia as unknown as Objeto);
  pai[ultima] = valor;
  return copia;
}
