// verificar-responsivo.mjs (BL-15)
// Abre o build de produção num celular de 390 px e confere, no navegador de verdade:
//   - sem rolagem horizontal (nem no tema claro nem no escuro);
//   - todo alvo de toque (link, botão, campo) com pelo menos 44 × 44 px, exceto link no meio de texto
//     (exceção do WCAG 2.5.8);
//   - o menu cabe numa linha (BL-54);
//   - a 404 também cabe na tela.
// Uso: node scripts/verificar-responsivo.mjs <url-base>   (scripts/verificar-responsivo.sh sobe o preview)
/* global document, getComputedStyle -- as funções passadas a pagina.evaluate rodam no navegador. */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';

const base = process.argv[2];
if (!base) {
  console.error('uso: node scripts/verificar-responsivo.mjs <url-base>');
  process.exit(2);
}

const LARGURA = 390;
const ALVO = 44;
// No contêiner da Anthropic o Chromium já vem instalado nesta pasta; no CI o Playwright baixa o dele.
const executavel = existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;

const navegador = await chromium.launch(executavel ? { executablePath: executavel } : {});
const falhas = [];
let alvosVistos = 0;

/**
 * @param {string} caminho
 * @param {string} tema
 */
async function conferir(caminho, tema) {
  const pagina = await navegador.newPage({ viewport: { width: LARGURA, height: 844 }, deviceScaleFactor: 1 });
  await pagina.addInitScript((t) => localStorage.setItem('tema', t), tema);
  await pagina.goto(new URL(caminho, base).href, { waitUntil: 'networkidle' });
  const rotulo = `${caminho} (tema ${tema})`;

  const largura = await pagina.evaluate(() => document.documentElement.scrollWidth);
  if (largura > LARGURA) {
    const culpados = await pagina.evaluate((max) => {
      return [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > max + 0.5)
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''}`);
    }, LARGURA);
    falhas.push(`${rotulo}: rolagem horizontal (${largura} px > ${LARGURA} px): ${culpados.join(', ')}`);
  }

  const pequenos = await pagina.evaluate((min) => {
    /** @param {Element} el */
    // Visível pelo CSS, não pelo tamanho: um link de ícone com 0×0 (fonte de ícones que não carregou)
    // é justamente um alvo pequeno demais e precisa ser medido.
    const visivel = (el) =>
      el.checkVisibility({ visibilityProperty: true }) && !el.closest('[aria-hidden="true"], .sr-only');
    // Link no meio de um parágrafo é exceção do WCAG 2.5.8.
    /** @param {Element} el */
    const noTexto = (el) => el.tagName === 'A' && el.parentElement?.closest('p') && getComputedStyle(el).display === 'inline';
    const alvos = [...document.querySelectorAll('a[href], button, input, select, textarea, [role="button"]')].filter(
      (el) => visivel(el) && !noTexto(el),
    );
    return {
      total: alvos.length,
      pequenos: alvos
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width < min - 0.5 || r.height < min - 0.5)
        .map(({ el, r }) => `${el.getAttribute('aria-label') || (el.textContent ?? '').trim().slice(0, 30) || el.tagName} (${Math.round(r.width)}×${Math.round(r.height)})`),
    };
  }, ALVO);
  alvosVistos += pequenos.total;

  // O menu do design (BL-54) cabe numa linha no celular: os itens têm o mesmo topo.
  if (caminho === '/') {
    const topos = await pagina.evaluate(() =>
      [...document.querySelectorAll('nav[aria-label="Principal"] ul a')].map((a) => Math.round(a.getBoundingClientRect().top)),
    );
    if (topos.length === 0) falhas.push(`${rotulo}: o menu não tem itens`);
    else if (new Set(topos).size > 1) falhas.push(`${rotulo}: o menu quebrou em ${new Set(topos).size} linhas`);
  }
  for (const p of pequenos.pequenos) falhas.push(`${rotulo}: alvo menor que ${ALVO} px: ${p}`);
  await pagina.close();
}

for (const tema of ['claro', 'escuro']) await conferir('/', tema);
await conferir('/nao-existe', 'claro');
await navegador.close();

// Checagem sem dados não é checagem: se não achou nenhum alvo, a página não carregou.
if (alvosVistos < 10) falhas.push(`só ${alvosVistos} alvos de toque encontrados: a página carregou?`);

if (falhas.length) {
  console.error(falhas.map((f) => `FALHA: ${f}`).join('\n'));
  console.error(`verificar-responsivo: ${falhas.length} falha(s).`);
  process.exit(1);
}
console.log(`verificar-responsivo: ${alvosVistos} alvos conferidos em ${LARGURA} px, sem rolagem horizontal.`);
