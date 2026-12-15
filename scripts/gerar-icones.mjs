// gerar-icones.mjs (BL-24): escreve src/components/icones/svgs.ts só com os ícones que o site usa,
// tirados dos SVGs dos pacotes boxicons e @iconscout/unicons (os mesmos desenhos das fontes de antes).
// As fontes de ícone entravam no caminho da primeira pintura; em SVG, o ícone vem no próprio JS.
// Uso: node scripts/gerar-icones.mjs   (rode de novo ao usar um ícone novo; o teste avisa)
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SAIDA = 'src/components/icones/svgs.ts';
const ICONE = /\b(?:uil|bxl?|bxs)-[a-z0-9]+(?:-[a-z0-9]+)*\b/g;

/** Arquivos .ts e .tsx de src/, menos testes e o próprio arquivo gerado. */
function arquivosDoSite(/** @type {string} */ pasta) {
  /** @type {string[]} */
  const lista = [];
  for (const nome of readdirSync(pasta)) {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) lista.push(...arquivosDoSite(caminho));
    else if (/\.tsx?$/.test(nome) && !nome.includes('.test.') && !caminho.endsWith(join(...SAIDA.split('/'))))
      lista.push(caminho);
  }
  return lista;
}

/**
 * Nomes de ícone usados no código, em ordem alfabética.
 * @param {string} raiz
 * @returns {string[]}
 */
export function iconesUsados(raiz) {
  const usados = new Set();
  for (const arquivo of arquivosDoSite(join(raiz, 'src'))) {
    for (const m of readFileSync(arquivo, 'utf8').matchAll(ICONE)) usados.add(m[0]);
  }
  return [...usados].sort();
}

/** Arquivo SVG de cada ícone nos pacotes. */
function arquivoDoIcone(/** @type {string} */ raiz, /** @type {string} */ nome) {
  if (nome.startsWith('uil-')) return join(raiz, 'node_modules/@iconscout/unicons/svg/line', `${nome.slice(4)}.svg`);
  const pasta = nome.startsWith('bxl-') ? 'logos' : nome.startsWith('bxs-') ? 'solid' : 'regular';
  return join(raiz, 'node_modules/boxicons/svg', pasta, `${nome}.svg`);
}

/**
 * Os caminhos (<path>) de um SVG dos pacotes; recusa o que não for só <path> em viewBox 0 0 24 24.
 * @returns {{ d: string, fillRule?: string, clipRule?: string }[]}
 */
function caminhos(/** @type {string} */ svg, /** @type {string} */ nome) {
  if (!/viewBox="0 0 24 24"/.test(svg)) throw new Error(`gerar-icones: ${nome} não está em viewBox 0 0 24 24`);
  const corpo = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const elementos = [...corpo.matchAll(/<(\w+)([^>]*)\/?>(?:<\/\1>)?/g)];
  if (!elementos.length || elementos.some((e) => e[1] !== 'path' && e[1] !== 'circle'))
    throw new Error(`gerar-icones: ${nome} tem algo além de <path> e <circle>; ajuste o gerador`);
  return elementos.map(([, tag, atributos]) => {
    const atributo = (/** @type {string} */ a) => atributos.match(new RegExp(`\\s${a}="([^"]*)"`))?.[1];
    // Círculo vira caminho com dois arcos: o mesmo desenho, e o componente só precisa de <path>.
    const circulo = () => {
      const [cx, cy, r] = ['cx', 'cy', 'r'].map((a) => Number(atributo(a)));
      const n = (/** @type {number} */ x) => Number(x.toFixed(3));
      return `M${n(cx - r)} ${cy}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0z`;
    };
    const d = tag === 'circle' ? circulo() : atributo('d');
    if (!d) throw new Error(`gerar-icones: ${nome} tem <path> sem d`);
    const fillRule = atributo('fill-rule');
    const clipRule = atributo('clip-rule');
    return { d, ...(fillRule ? { fillRule } : {}), ...(clipRule ? { clipRule } : {}) };
  });
}

/**
 * O conteúdo de src/components/icones/svgs.ts.
 * @param {string} raiz
 * @returns {string}
 */
export function gerarIcones(raiz) {
  const usados = iconesUsados(raiz);
  const faltando = usados.filter((n) => !existsSync(arquivoDoIcone(raiz, n)));
  if (faltando.length) throw new Error(`gerar-icones: ícones que os pacotes não têm: ${faltando.join(', ')}`);
  const linhas = [
    '// Gerado por scripts/gerar-icones.mjs (BL-24): só os ícones que o site usa. Não edite; rode o script.',
    '// Desenhos de boxicons (MIT) e @iconscout/unicons (Apache 2.0).',
    '',
    'export type Caminho = { d: string; fillRule?: "evenodd" | "nonzero"; clipRule?: "evenodd" | "nonzero" };',
    '',
    'export const SVGS = {',
  ];
  for (const nome of usados) {
    const lista = caminhos(readFileSync(arquivoDoIcone(raiz, nome), 'utf8'), nome);
    linhas.push(`  ${JSON.stringify(nome)}: ${JSON.stringify(lista)},`);
  }
  linhas.push('} satisfies Record<string, Caminho[]>;', '', 'export type NomeDoIcone = keyof typeof SVGS;', '');
  return linhas.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const raiz = join(fileURLToPath(import.meta.url), '../..');
  writeFileSync(join(raiz, SAIDA), gerarIcones(raiz));
  console.log(`gerar-icones: ${SAIDA} com ${iconesUsados(raiz).length} ícones.`);
}
