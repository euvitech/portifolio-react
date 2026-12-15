// verificar-cabecalhos.mjs (BL-23): abre o site no Chromium e falha se a CSP bloquear algo,
// ou se o formulário, as fontes ou as imagens do site não carregarem.
// Uso: node scripts/verificar-cabecalhos.mjs <url>
import { chromium } from 'playwright';

const url = process.argv[2];
if (!url) {
  console.error('uso: node scripts/verificar-cabecalhos.mjs <url>');
  process.exit(2);
}

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
const falhas = [];
const violacoes = [];
pagina.on('console', (m) => {
  if (m.type() === 'error' && /Content Security Policy/i.test(m.text())) violacoes.push(m.text());
});
pagina.on('pageerror', (e) => falhas.push(`erro na página: ${e.message}`));
await pagina.exposeFunction('__violacaoCsp', (texto) => violacoes.push(texto));
await pagina.addInitScript(() => {
  document.addEventListener('securitypolicyviolation', (e) => {
    window.__violacaoCsp(`${e.violatedDirective} bloqueou ${e.blockedURI || 'inline'}`);
  });
});

await pagina.goto(url, { waitUntil: 'networkidle' });
// Rola a página inteira para carregar as imagens de todas as seções.
await pagina.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 600) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 50));
  }
});
await pagina.waitForLoadState('networkidle');

if ((await pagina.locator('#contact form').count()) !== 1) falhas.push('o formulário de contato não apareceu');
const fontes = await pagina.evaluate(async () => {
  await document.fonts.ready;
  return ['Inter', 'JetBrains Mono'].filter((f) => !document.fonts.check(`16px "${f}"`));
});
if (fontes.length) falhas.push(`fontes do site não carregaram: ${fontes.join(', ')}`);
const quebradas = await pagina.evaluate(() =>
  [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
);
if (quebradas.length) falhas.push(`imagens que não carregaram: ${quebradas.join(', ')}`);
for (const v of new Set(violacoes)) falhas.push(`violação da CSP: ${v}`);

await navegador.close();
if (falhas.length) {
  for (const f of falhas) console.error(`FALHA: ${f}`);
  process.exit(1);
}
console.log(`verificar-cabecalhos.mjs: ${url} sem violação da CSP; formulário, fontes e imagens carregaram.`);
