import { randomBytes } from 'node:crypto';
import { open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { formatarConteudo, validarConteudo } from '../src/content/schema.ts';
import { CABECALHO_ADMIN, PASTAS_UPLOAD, ROTA_CONTEUDO, ROTA_UPLOAD, type PastaUpload } from '../src/admin/protocolo.ts';

export { CABECALHO_ADMIN };

/*
 * API local do painel (BL-16, ADR-003). Só roda no `vite --mode admin`, pelo plugin-admin.ts.
 * Grava em dois lugares e em nenhum outro: src/content/portfolio.json e public/uploads/<pasta>/.
 *
 * Contra outro site aberto no mesmo navegador (CSRF) e contra DNS rebinding, toda chamada precisa:
 *   - do cabeçalho X-Portfolio-Admin: 1 (força preflight de CORS, que esta API nunca libera);
 *   - de Host local (localhost, 127.0.0.1 ou [::1]);
 *   - de Origin igual a http://<Host> (obrigatória fora do GET);
 *   - de Sec-Fetch-Site same-origin ou none, quando o navegador manda.
 */

type Proximo = (erro?: unknown) => void;
export type Middleware = (req: IncomingMessage, res: ServerResponse, next: Proximo) => void;

export interface OpcoesApi {
  /** Raiz do projeto (onde ficam src/ e public/). */
  raiz: string;
  /** Tamanho máximo do JSON do conteúdo, em bytes. */
  limiteJson?: number;
  /** Tamanho máximo de um arquivo enviado, em bytes. */
  limiteUpload?: number;
}

type Tipo = 'png' | 'jpg' | 'webp' | 'pdf';

const ACEITOS: Record<PastaUpload, Tipo[]> = { perfil: ['png', 'jpg', 'webp'], projetos: ['png', 'jpg', 'webp'], cv: ['pdf'] };
const MENSAGEM_TIPO: Record<PastaUpload, string> = {
  perfil: 'envie uma imagem PNG, JPG ou WebP',
  projetos: 'envie uma imagem PNG, JPG ou WebP',
  cv: 'envie o CV em PDF',
};

const HOST_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d{1,5})?$/;

class ErroHttp extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Reconhece o arquivo pelos primeiros bytes, não pelo nome nem pelo Content-Type. */
export function tipoDoArquivo(bytes: Uint8Array): Tipo | null {
  const comeca = (assinatura: number[], desde = 0) => assinatura.every((b, i) => bytes[desde + i] === b);
  const ascii = (texto: string) => [...texto].map((c) => c.charCodeAt(0));
  if (comeca([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (comeca([0xff, 0xd8, 0xff])) return 'jpg';
  if (comeca(ascii('RIFF')) && comeca(ascii('WEBP'), 8)) return 'webp';
  if (comeca(ascii('%PDF-'))) return 'pdf';
  return null;
}

/** Nome de arquivo sem pasta, sem extensão, sem acento: só a-z, 0-9 e hífen, até 60 letras. */
export function nomeSeguro(nome: string): string {
  const ultimo = nome.split(/[\\/]/).pop() ?? '';
  const ponto = ultimo.lastIndexOf('.');
  const base = ponto >= 0 ? ultimo.slice(0, ponto) : ultimo;
  const limpo = base
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
  return limpo || 'arquivo';
}

function motivoDeRecusa(req: IncomingMessage): string | null {
  const h = req.headers;
  if (h[CABECALHO_ADMIN.toLowerCase()] !== '1') return `falta o cabeçalho ${CABECALHO_ADMIN}`;
  const host = h.host ?? '';
  if (!HOST_LOCAL.test(host)) return 'o painel só atende em localhost';
  const origem = h.origin;
  if (origem === undefined) {
    if (req.method !== 'GET') return 'falta o cabeçalho Origin';
  } else if (origem !== `http://${host}`) {
    return 'a chamada veio de outra origem';
  }
  const site = h['sec-fetch-site'];
  if (site !== undefined && site !== 'same-origin' && site !== 'none') return 'a chamada veio de outro site';
  return null;
}

function responder(res: ServerResponse, status: number, corpo: unknown, extras: Record<string, string> = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  for (const [nome, valor] of Object.entries(extras)) res.setHeader(nome, valor);
  res.end(JSON.stringify(corpo));
}

/** Lê o corpo inteiro; passou do limite, descarta o resto e recusa com 413. */
function lerCorpo(req: IncomingMessage, limite: number): Promise<Buffer> {
  return new Promise((resolver, rejeitar) => {
    const partes: Buffer[] = [];
    let total = 0;
    let estourou = false;
    req.on('data', (parte: Buffer) => {
      total += parte.length;
      if (total > limite) {
        estourou = true;
        partes.length = 0;
        // Muito acima do limite: corta a conexão em vez de continuar lendo.
        if (total > limite * 4) req.destroy();
        return;
      }
      partes.push(parte);
    });
    req.on('end', () => (estourou ? rejeitar(new ErroHttp(413, 'o envio passou do tamanho máximo')) : resolver(Buffer.concat(partes))));
    req.on('error', rejeitar);
  });
}

async function gravarAtomico(arquivo: string, texto: string) {
  const temporario = `${arquivo}.${randomBytes(6).toString('hex')}.tmp`;
  try {
    await writeFile(temporario, texto, { flag: 'wx' });
    await rename(temporario, arquivo);
  } finally {
    await rm(temporario, { force: true });
  }
}

/** Cria o arquivo sem sobrescrever: nome.png, nome-2.png, nome-3.png… */
async function gravarSemSobrescrever(pasta: string, base: string, extensao: string, bytes: Buffer): Promise<string> {
  for (let n = 1; n < 1000; n++) {
    const nome = n === 1 ? `${base}.${extensao}` : `${base}-${n}.${extensao}`;
    try {
      const arquivo = await open(path.join(pasta, nome), 'wx');
      try {
        await arquivo.writeFile(bytes);
      } finally {
        await arquivo.close();
      }
      return nome;
    } catch (erro) {
      if ((erro as NodeJS.ErrnoException).code !== 'EEXIST') throw erro;
    }
  }
  throw new ErroHttp(409, 'já existem arquivos demais com esse nome');
}

export function criarApiAdmin({ raiz, limiteJson = 1024 * 1024, limiteUpload = 8 * 1024 * 1024 }: OpcoesApi): Middleware {
  const arquivoConteudo = path.join(raiz, 'src', 'content', 'portfolio.json');
  const pastaUploads = path.join(raiz, 'public', 'uploads');

  async function conteudo(req: IncomingMessage, res: ServerResponse) {
    if (req.method === 'GET') {
      const texto = await readFile(arquivoConteudo, 'utf8');
      responder(res, 200, JSON.parse(texto));
      return;
    }
    if (!/^application\/json\b/i.test(req.headers['content-type'] ?? '')) throw new ErroHttp(415, 'envie o conteúdo como application/json');
    const corpo = await lerCorpo(req, limiteJson);
    let dados: unknown;
    try {
      dados = JSON.parse(corpo.toString('utf8'));
    } catch {
      throw new ErroHttp(400, 'o corpo não é um JSON válido');
    }
    const resultado = validarConteudo(dados);
    if (!resultado.ok) {
      responder(res, 422, { erro: 'o conteúdo não passou na validação', erros: resultado.erros });
      return;
    }
    await gravarAtomico(arquivoConteudo, formatarConteudo(resultado.conteudo));
    responder(res, 200, { ok: true });
  }

  async function upload(req: IncomingMessage, res: ServerResponse, url: URL) {
    const pasta = url.searchParams.get('pasta') ?? '';
    if (!(PASTAS_UPLOAD as readonly string[]).includes(pasta)) throw new ErroHttp(400, `a pasta deve ser ${PASTAS_UPLOAD.join(', ')}`);
    const destino = pasta as PastaUpload;
    const bytes = await lerCorpo(req, limiteUpload);
    if (bytes.length === 0) throw new ErroHttp(400, 'o arquivo está vazio');
    const tipo = tipoDoArquivo(bytes);
    if (!tipo || !ACEITOS[destino].includes(tipo)) throw new ErroHttp(415, MENSAGEM_TIPO[destino]);
    const nome = await gravarSemSobrescrever(path.join(pastaUploads, destino), nomeSeguro(url.searchParams.get('nome') ?? ''), tipo, bytes);
    responder(res, 201, { caminho: `/uploads/${destino}/${nome}` });
  }

  const rotas: Record<string, { metodos: string[]; tratar: (req: IncomingMessage, res: ServerResponse, url: URL) => Promise<void> }> = {
    [ROTA_CONTEUDO]: { metodos: ['GET', 'PUT'], tratar: conteudo },
    [ROTA_UPLOAD]: { metodos: ['POST'], tratar: upload },
  };

  return (req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://painel.local');
    if (url.pathname !== '/api/admin' && !url.pathname.startsWith('/api/admin/')) {
      next();
      return;
    }
    const recusa = motivoDeRecusa(req);
    if (recusa) {
      req.resume();
      responder(res, 403, { erro: `acesso recusado: ${recusa}` });
      return;
    }
    const rota = rotas[url.pathname];
    if (!rota) {
      req.resume();
      responder(res, 404, { erro: 'rota desconhecida' });
      return;
    }
    if (!rota.metodos.includes(req.method ?? '')) {
      req.resume();
      responder(res, 405, { erro: 'método não aceito' }, { Allow: rota.metodos.join(', ') });
      return;
    }
    rota.tratar(req, res, url).catch((erro: unknown) => {
      if (erro instanceof ErroHttp) {
        req.resume();
        responder(res, erro.status, { erro: erro.message });
        return;
      }
      next(erro);
    });
  };
}
