// verificar-acessibilidade.mjs (BL-24): axe nos dois temas e navegação só por teclado.
// Uso: node scripts/verificar-acessibilidade.mjs <url>
/* global document, window, getComputedStyle -- estes trechos rodam dentro da página, no Chromium */
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const url = process.argv[2];
if (!url) {
  console.error('uso: node scripts/verificar-acessibilidade.mjs <url>');
  process.exit(2);
}

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const GRAVES = new Set(['serious', 'critical']);
/** @type {string[]} */
const falhas = [];
const navegador = await chromium.launch();

/** Página no tema pedido, sem animação (o axe mede o contraste do estado final), já rolada até o fim. */
async function abrir(/** @type {string} */ tema, /** @type {string} */ caminho) {
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await contexto.addInitScript((t) => window.localStorage.setItem('tema', t), tema);
  const pagina = await contexto.newPage();
  await pagina.goto(new URL(caminho, url).href, { waitUntil: 'networkidle' });
  await pagina.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    window.scrollTo(0, 0);
  });
  return { contexto, pagina };
}

// 1. axe.
for (const tema of ['claro', 'escuro']) {
  for (const caminho of ['/', '/pagina-que-nao-existe']) {
    const { contexto, pagina } = await abrir(tema, caminho);
    const temaNaPagina = await pagina.evaluate(() => document.documentElement.dataset.tema);
    if (temaNaPagina !== tema) falhas.push(`${caminho} (${tema}): a página abriu no tema ${temaNaPagina}`);
    const { violations } = await new AxeBuilder({ page: pagina }).withTags(TAGS).analyze();
    for (const v of violations.filter((v) => GRAVES.has(v.impact ?? ''))) {
      const alvos = v.nodes
        .slice(0, 3)
        .map((n) => n.target.join(' '))
        .join(' | ');
      falhas.push(`${caminho} (${tema}) ${v.impact}: ${v.id}, ${v.help} [${v.nodes.length}x: ${alvos}]`);
    }
    const leves = violations.filter((v) => !GRAVES.has(v.impact ?? '')).map((v) => `${v.id} (${v.impact})`);
    if (leves.length) console.log(`aviso ${caminho} (${tema}): violações moderadas ou leves: ${leves.join(', ')}`);
    await contexto.close();
  }
}

// 2. Teclado, do início ao contato.
{
  const { contexto, pagina } = await abrir('claro', '/');
  await pagina.keyboard.press('Tab');
  const primeiro = await pagina.evaluate(() => document.activeElement?.textContent?.trim());
  if (primeiro !== 'Pular para o conteúdo')
    falhas.push(`o primeiro Tab foi para "${primeiro}", não para "Pular para o conteúdo"`);

  let chegou = false;
  for (let i = 0; i < 250 && !chegou; i++) {
    await pagina.keyboard.press('Tab');
    const foco = await pagina.evaluate(() => {
      const el = /** @type {HTMLElement | null} */ (document.activeElement);
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const estilo = getComputedStyle(el);
      const indicador = (estilo.outlineStyle !== 'none' && parseFloat(estilo.outlineWidth) > 0) || estilo.boxShadow !== 'none';
      return {
        nome: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 40),
        naTela: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight,
        indicador,
        // O último controle focável do formulário: o botão de enviar, ou o último campo quando o botão
        // está desabilitado (sem as variáveis do EmailJS, como no build local e no CI).
        enviar: (() => {
          const form = el.closest('#contact form');
          if (!form) return false;
          const focaveis = [...form.querySelectorAll('input, textarea, select, button')].filter(
            (c) => !(/** @type {HTMLButtonElement} */ (c).disabled),
          );
          return focaveis[focaveis.length - 1] === el;
        })(),
      };
    });
    if (!foco) continue;
    if (!foco.naTela) falhas.push(`teclado: "${foco.nome}" recebe o foco fora da tela`);
    if (!foco.indicador) falhas.push(`teclado: "${foco.nome}" recebe o foco sem indicador visível`);
    chegou = foco.enviar;
  }
  if (!chegou) falhas.push('teclado: em 250 Tabs não se chegou ao fim do formulário de contato');
  await contexto.close();
}

// 3. Controles que abrem e trocam conteúdo, só pelo teclado: diálogo dos serviços e abas da trajetória.
{
  const { contexto, pagina } = await abrir('escuro', '/');
  const rotuloDoFoco = () => pagina.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  const verMais = pagina.getByRole('button', { name: /^Ver mais sobre / }).first();
  const rotulo = await verMais.getAttribute('aria-label');
  await verMais.focus();
  await pagina.keyboard.press('Enter');
  const dialogo = pagina.getByRole('dialog');
  if (!(await dialogo.isVisible())) falhas.push('serviços: Enter em "Ver mais" não abriu o diálogo');
  else {
    if ((await rotuloDoFoco()) !== 'Fechar') falhas.push('serviços: ao abrir, o foco não foi para "Fechar"');
    await pagina.keyboard.press('Tab');
    if ((await rotuloDoFoco()) !== 'Fechar') falhas.push('serviços: o Tab saiu do diálogo aberto');
    const { violations } = await new AxeBuilder({ page: pagina }).include('[role="dialog"]').withTags(TAGS).analyze();
    for (const v of violations.filter((v) => GRAVES.has(v.impact ?? '')))
      falhas.push(`serviços (diálogo aberto) ${v.impact}: ${v.id}, ${v.help}`);
    await pagina.keyboard.press('Escape');
    if (await dialogo.count()) falhas.push('serviços: Esc não fechou o diálogo');
    if ((await rotuloDoFoco()) !== rotulo) falhas.push(`serviços: ao fechar, o foco não voltou para "${rotulo}"`);
  }

  const experiencia = pagina.getByRole('button', { name: 'Experiência' });
  await experiencia.focus();
  await pagina.keyboard.press('Space');
  if ((await experiencia.getAttribute('aria-pressed')) !== 'true')
    falhas.push('trajetória: Espaço em "Experiência" não trocou de aba');
  const visiveis = await pagina.locator('.qualification__content:visible').count();
  if (visiveis !== 1) falhas.push(`trajetória: ${visiveis} listas visíveis depois de trocar de aba (deveria ser 1)`);
  await contexto.close();
}

await navegador.close();
if (falhas.length) {
  for (const f of [...new Set(falhas)]) console.error(`FALHA: ${f}`);
  process.exit(1);
}
console.log(`verificar-acessibilidade: ${url} sem violação séria do axe nos dois temas; teclado do início ao contato, no diálogo dos serviços e nas abas da trajetória.`);
