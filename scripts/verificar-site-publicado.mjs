// verificar-site-publicado.mjs (BL-22). Parte de navegador de scripts/verificar-site-publicado.sh.
/* global document */
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const url = process.argv[2];
const conteudo = JSON.parse(readFileSync(new URL('../src/content/portfolio.json', import.meta.url), 'utf8'));
const visiveis = conteudo.projetos.filter((/** @type {{visivel: boolean}} */ p) => p.visivel);
// No contêiner da Anthropic o Chromium já vem instalado nesta pasta; no CI o Playwright baixa o dele.
const executavel = existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const navegador = await chromium.launch(executavel ? { executablePath: executavel } : {});
const pagina = await navegador.newPage();
/** @type {string[]} */
const falhas = [];

await pagina.goto(`${url}/`, { waitUntil: 'networkidle' });
const h1 = (await pagina.locator('h1').first().textContent()) ?? '';
if (!h1.includes(conteudo.perfil.nome)) falhas.push(`h1 "${h1.trim()}" não tem o nome do perfil "${conteudo.perfil.nome}"`);

const secaoProjetos = pagina.locator('#portfolio');
if ((await secaoProjetos.count()) === 0) falhas.push('a seção #portfolio não apareceu');
else {
  const texto = (await secaoProjetos.textContent()) ?? '';
  for (const p of visiveis) if (!texto.includes(p.titulo)) falhas.push(`projeto visível "${p.titulo}" não aparece em #portfolio`);
}

const indisponivel = await pagina.getByText('O envio pelo formulário está indisponível').count();
if (indisponivel > 0) falhas.push('formulário de contato indisponível: configure REACT_APP_SERVICE_ID, REACT_APP_TEMPLATE_ID e REACT_APP_MAIL_PUBLIC_KEY na Vercel');

await pagina.goto(`${url}/admin`, { waitUntil: 'networkidle' });
const naoEncontrada = await pagina.getByRole('heading', { level: 1, name: 'Página não encontrada' }).count();
if (naoEncontrada === 0) falhas.push('/admin não mostra a página "Página não encontrada" do site (BL-15)');
const voltar = await pagina.getByRole('link', { name: 'Voltar ao início' }).getAttribute('href').catch(() => null);
if (naoEncontrada > 0 && voltar !== '/') falhas.push('a 404 não tem o link "Voltar ao início" para /');
const painel = await pagina.evaluate(() => document.body.textContent?.includes('Painel do portfólio') ?? false);
if (painel) falhas.push('/admin mostra o painel no site publicado');

await navegador.close();
for (const f of falhas) console.error(`FALHA: ${f}`);
if (falhas.length) process.exit(1);
console.log(`navegador: nome, ${visiveis.length} projetos visíveis, contato ligado e 404 em /admin conferidos.`);
