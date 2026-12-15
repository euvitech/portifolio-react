// verificar-desempenho.mjs (BL-24): Lighthouse no celular (configuração padrão, com limitação simulada).
// Roda 3 vezes e usa a mediana de cada categoria; todas precisam de pelo menos 90.
// Uso: node scripts/verificar-desempenho.mjs <url> [pasta-para-o-relatorio]
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright';

const url = process.argv[2];
const pastaRelatorio = process.argv[3];
if (!url) {
  console.error('uso: node scripts/verificar-desempenho.mjs <url> [pasta-para-o-relatorio]');
  process.exit(2);
}

const CATEGORIAS = ['performance', 'accessibility', 'best-practices', 'seo'];
const MINIMO = 90;
const RODADAS = 3;

const chrome = await chromeLauncher.launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
});
/** @type {Record<string, number[]>} */
const notas = Object.fromEntries(CATEGORIAS.map((c) => [c, []]));
/** @type {any} */
let ultimo;
try {
  for (let i = 0; i < RODADAS; i++) {
    const resultado = await lighthouse(url, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: CATEGORIAS });
    if (!resultado) throw new Error('o Lighthouse não devolveu resultado');
    ultimo = resultado.lhr;
    if (ultimo.runtimeError) throw new Error(`o Lighthouse falhou: ${ultimo.runtimeError.message}`);
    for (const c of CATEGORIAS) notas[c].push(Math.round((ultimo.categories[c].score ?? 0) * 100));
  }
} finally {
  await chrome.kill();
}

if (pastaRelatorio) writeFileSync(join(pastaRelatorio, 'lighthouse.json'), JSON.stringify(ultimo));

const mediana = (/** @type {number[]} */ v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const falhas = [];
for (const c of CATEGORIAS) {
  const m = mediana(notas[c]);
  console.log(`${c}: ${m} (rodadas: ${notas[c].join(', ')})`);
  if (m < MINIMO) {
    falhas.push(`${c} com ${m} (mínimo ${MINIMO})`);
    // O que mais pesou, para saber por onde começar.
    const auditorias = ultimo.categories[c].auditRefs
      .map((/** @type {{ id: string, weight: number }} */ r) => ({ ...ultimo.audits[r.id], peso: r.weight }))
      .filter((/** @type {any} */ a) => a.score !== null && a.score < 0.9 && (a.peso > 0 || c === 'performance'))
      .slice(0, 8);
    for (const a of auditorias) console.log(`  - ${a.id}: ${a.title}${a.displayValue ? ` (${a.displayValue})` : ''}`);
  }
}
if (falhas.length) {
  for (const f of falhas) console.error(`FALHA: ${f}`);
  process.exit(1);
}
console.log(`verificar-desempenho: ${url} com pelo menos ${MINIMO} nas 4 categorias do Lighthouse no celular.`);
