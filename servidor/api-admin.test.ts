// @vitest-environment node
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { conteudoFicticio } from '../src/test/conteudo-ficticio';
import { CABECALHO_ADMIN, criarApiAdmin, nomeSeguro, tipoDoArquivo } from './api-admin';

/*
 * A API do painel roda num servidor HTTP de verdade, numa pasta temporária com conteúdo
 * fictício. Nada aqui toca o src/content/portfolio.json real.
 */

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBPVP8 ')]);
const PDF = Buffer.from('%PDF-1.7\nfalso');

let raiz: string;
let servidor: http.Server;
let porta: number;
let arquivoConteudo: string;
let originalConteudo: string;

type Resposta = { status: number; corpo: string; json: () => unknown; cabecalhos: http.IncomingHttpHeaders };

function pedir(
  metodo: string,
  caminho: string,
  { corpo, cabecalhos = {} }: { corpo?: string | Buffer; cabecalhos?: Record<string, string | undefined> } = {},
): Promise<Resposta> {
  const padrao: Record<string, string | undefined> = {
    Host: `127.0.0.1:${porta}`,
    Origin: `http://127.0.0.1:${porta}`,
    [CABECALHO_ADMIN]: '1',
  };
  const todos = { ...padrao, ...cabecalhos };
  const headers = Object.fromEntries(Object.entries(todos).filter(([, v]) => v !== undefined)) as Record<string, string>;
  return new Promise((resolver, rejeitar) => {
    const req = http.request({ host: '127.0.0.1', port: porta, method: metodo, path: caminho, headers }, (res) => {
      const partes: Buffer[] = [];
      res.on('data', (p: Buffer) => partes.push(p));
      res.on('end', () => {
        const texto = Buffer.concat(partes).toString('utf8');
        resolver({ status: res.statusCode ?? 0, corpo: texto, json: () => JSON.parse(texto), cabecalhos: res.headers });
      });
    });
    req.on('error', rejeitar);
    if (corpo !== undefined) req.write(corpo);
    req.end();
  });
}

const json = (valor: unknown) => ({
  corpo: JSON.stringify(valor),
  cabecalhos: { 'Content-Type': 'application/json' },
});

const enviar = (pasta: string, nome: string, bytes: Buffer, tipo = 'application/octet-stream') =>
  pedir('POST', `/api/admin/upload?pasta=${encodeURIComponent(pasta)}&nome=${encodeURIComponent(nome)}`, {
    corpo: bytes,
    cabecalhos: { 'Content-Type': tipo },
  });

beforeEach(async () => {
  raiz = await mkdtemp(path.join(tmpdir(), 'api-admin-'));
  await mkdir(path.join(raiz, 'src/content'), { recursive: true });
  for (const pasta of ['perfil', 'projetos', 'cv']) await mkdir(path.join(raiz, 'public/uploads', pasta), { recursive: true });
  arquivoConteudo = path.join(raiz, 'src/content/portfolio.json');
  originalConteudo = `${JSON.stringify(conteudoFicticio, null, 2)}\n`;
  await writeFile(arquivoConteudo, originalConteudo);

  const api = criarApiAdmin({ raiz, limiteJson: 64 * 1024, limiteUpload: 1024 });
  servidor = http.createServer((req, res) =>
    api(req, res, () => {
      res.statusCode = 299;
      res.end('seguiu para o Vite');
    }),
  );
  await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
  porta = (servidor.address() as AddressInfo).port;
});

afterEach(async () => {
  await new Promise((ok) => servidor.close(ok));
  await rm(raiz, { recursive: true, force: true });
});

const conteudoNoDisco = () => readFile(arquivoConteudo, 'utf8');

describe('GET /api/admin/conteudo', () => {
  it('devolve o conteúdo salvo, sem cache', async () => {
    const r = await pedir('GET', '/api/admin/conteudo');
    expect(r.status).toBe(200);
    expect(r.cabecalhos['content-type']).toMatch(/^application\/json/);
    expect(r.cabecalhos['cache-control']).toBe('no-store');
    expect(r.json()).toEqual(conteudoFicticio);
  });

  it('aceita GET sem Origin (o navegador não manda Origin em GET da mesma origem)', async () => {
    const r = await pedir('GET', '/api/admin/conteudo', { cabecalhos: { Origin: undefined } });
    expect(r.status).toBe(200);
  });
});

describe('PUT /api/admin/conteudo', () => {
  it('grava conteúdo válido, formatado e com quebra de linha no fim', async () => {
    const novo = structuredClone(conteudoFicticio);
    novo.perfil.nome = 'Beltrana de Tal';
    const r = await pedir('PUT', '/api/admin/conteudo', json(novo));
    expect(r.status).toBe(200);
    expect(r.json()).toEqual({ ok: true });
    const salvo = await conteudoNoDisco();
    expect(salvo).toBe(`${JSON.stringify(novo, null, 2)}\n`);
    // Gravação atômica: não sobra arquivo temporário na pasta.
    expect(await readdir(path.dirname(arquivoConteudo))).toEqual(['portfolio.json']);
  });

  it('recusa conteúdo que não passa no schema, com o motivo, e não grava', async () => {
    const invalido = structuredClone(conteudoFicticio);
    invalido.perfil.bio = '';
    const r = await pedir('PUT', '/api/admin/conteudo', json(invalido));
    expect(r.status).toBe(422);
    const { erros } = r.json() as { erros: string[] };
    expect(erros.some((e) => e.startsWith('perfil.bio:'))).toBe(true);
    expect(await conteudoNoDisco()).toBe(originalConteudo);
  });

  it('recusa JSON quebrado e não grava', async () => {
    const r = await pedir('PUT', '/api/admin/conteudo', { corpo: '{"perfil":', cabecalhos: { 'Content-Type': 'application/json' } });
    expect(r.status).toBe(400);
    expect(await conteudoNoDisco()).toBe(originalConteudo);
  });

  it('exige Content-Type application/json', async () => {
    const r = await pedir('PUT', '/api/admin/conteudo', { corpo: JSON.stringify(conteudoFicticio), cabecalhos: { 'Content-Type': 'text/plain' } });
    expect(r.status).toBe(415);
    expect(await conteudoNoDisco()).toBe(originalConteudo);
  });

  it('recusa corpo maior que o limite', async () => {
    const r = await pedir('PUT', '/api/admin/conteudo', { corpo: 'x'.repeat(65 * 1024), cabecalhos: { 'Content-Type': 'application/json' } });
    expect(r.status).toBe(413);
    expect(await conteudoNoDisco()).toBe(originalConteudo);
  });
});

describe('proteção contra acesso de fora (CSRF e DNS rebinding)', () => {
  const tentativas: Array<[string, Record<string, string | undefined>]> = [
    ['sem o cabeçalho do painel', { [CABECALHO_ADMIN]: undefined }],
    ['com o cabeçalho do painel errado', { [CABECALHO_ADMIN]: 'sim' }],
    ['com Origin externa', { Origin: 'https://site-malicioso.exemplo' }],
    ['com Origin local de outra porta', { Origin: 'http://127.0.0.1:1' }],
    ['sem Origin', { Origin: undefined }],
    ['com Origin "null"', { Origin: 'null' }],
    ['com Host que não é local', { Host: 'painel.exemplo:80', Origin: 'http://painel.exemplo:80' }],
    ['vindo de outro site (Sec-Fetch-Site)', { 'Sec-Fetch-Site': 'cross-site' }],
  ];

  it.each(tentativas)('PUT %s dá 403 e não grava', async (_, cabecalhos) => {
    const novo = structuredClone(conteudoFicticio);
    novo.perfil.nome = 'Invasora';
    const r = await pedir('PUT', '/api/admin/conteudo', {
      corpo: JSON.stringify(novo),
      cabecalhos: { 'Content-Type': 'application/json', ...cabecalhos },
    });
    expect(r.status).toBe(403);
    expect(await conteudoNoDisco()).toBe(originalConteudo);
  });

  it('GET sem o cabeçalho do painel dá 403', async () => {
    const r = await pedir('GET', '/api/admin/conteudo', { cabecalhos: { [CABECALHO_ADMIN]: undefined } });
    expect(r.status).toBe(403);
  });

  it('GET com Origin externa dá 403', async () => {
    const r = await pedir('GET', '/api/admin/conteudo', { cabecalhos: { Origin: 'https://site-malicioso.exemplo' } });
    expect(r.status).toBe(403);
  });

  it('aceita localhost e [::1] como Host local', async () => {
    for (const host of [`localhost:${porta}`, `[::1]:${porta}`]) {
      const r = await pedir('GET', '/api/admin/conteudo', { cabecalhos: { Host: host, Origin: `http://${host}` } });
      expect(r.status, host).toBe(200);
    }
  });

  it('upload sem o cabeçalho do painel dá 403 e não grava', async () => {
    const r = await pedir('POST', '/api/admin/upload?pasta=projetos&nome=capa.png', {
      corpo: PNG,
      cabecalhos: { [CABECALHO_ADMIN]: undefined },
    });
    expect(r.status).toBe(403);
    expect(await readdir(path.join(raiz, 'public/uploads/projetos'))).toEqual([]);
  });

  it('nunca responde com cabeçalhos de CORS', async () => {
    const r = await pedir('GET', '/api/admin/conteudo');
    expect(r.cabecalhos['access-control-allow-origin']).toBeUndefined();
  });
});

describe('POST /api/admin/upload', () => {
  it('salva a imagem em public/uploads/<pasta> com nome seguro e devolve o caminho do conteúdo', async () => {
    const r = await enviar('projetos', 'Capa Nova Ação!.PNG', PNG, 'image/png');
    expect(r.status).toBe(201);
    expect(r.json()).toEqual({ caminho: '/uploads/projetos/capa-nova-acao.png' });
    expect(await readFile(path.join(raiz, 'public/uploads/projetos/capa-nova-acao.png'))).toEqual(PNG);
  });

  it('não sobrescreve: um nome repetido ganha número', async () => {
    await enviar('perfil', 'foto.jpg', JPG);
    const r = await enviar('perfil', 'foto.jpg', JPG);
    expect(r.json()).toEqual({ caminho: '/uploads/perfil/foto-2.jpg' });
  });

  it('usa a extensão do conteúdo real, não a do nome', async () => {
    const r = await enviar('projetos', 'capa.png', WEBP);
    expect(r.json()).toEqual({ caminho: '/uploads/projetos/capa.webp' });
  });

  it('aceita PDF só na pasta cv', async () => {
    expect((await enviar('cv', 'Meu CV.pdf', PDF)).json()).toEqual({ caminho: '/uploads/cv/meu-cv.pdf' });
    expect((await enviar('perfil', 'cv.pdf', PDF)).status).toBe(415);
    expect((await enviar('cv', 'foto.png', PNG)).status).toBe(415);
  });

  it('recusa arquivo que não é imagem nem PDF, mesmo com nome de imagem', async () => {
    const r = await enviar('projetos', 'capa.png', Buffer.from('<script>alert(1)</script>'), 'image/png');
    expect(r.status).toBe(415);
    expect(await readdir(path.join(raiz, 'public/uploads/projetos'))).toEqual([]);
  });

  it.each(['../../src/content', 'outra', '', 'projetos/../cv'])('recusa a pasta "%s"', async (pasta) => {
    const r = await enviar(pasta, 'capa.png', PNG);
    expect(r.status).toBe(400);
  });

  it('não deixa o nome sair da pasta', async () => {
    const r = await enviar('projetos', '../../../src/content/portfolio.png', PNG);
    expect(r.status).toBe(201);
    expect(r.json()).toEqual({ caminho: '/uploads/projetos/portfolio.png' });
    expect(await conteudoNoDisco()).toBe(originalConteudo);
  });

  it('recusa arquivo maior que o limite', async () => {
    const r = await enviar('projetos', 'grande.png', Buffer.concat([PNG, Buffer.alloc(2048)]));
    expect(r.status).toBe(413);
    expect(await readdir(path.join(raiz, 'public/uploads/projetos'))).toEqual([]);
  });

  it('recusa upload vazio', async () => {
    const r = await enviar('projetos', 'vazio.png', Buffer.alloc(0));
    expect(r.status).toBe(400);
  });
});

describe('rotas', () => {
  it('rota desconhecida da API dá 404', async () => {
    expect((await pedir('GET', '/api/admin/segredos')).status).toBe(404);
  });

  it('método errado dá 405 com os métodos aceitos', async () => {
    const r = await pedir('DELETE', '/api/admin/conteudo');
    expect(r.status).toBe(405);
    expect(r.cabecalhos.allow).toBe('GET, PUT');
    expect((await pedir('GET', '/api/admin/upload')).cabecalhos.allow).toBe('POST');
  });

  it('o que não é da API segue para o Vite', async () => {
    expect((await pedir('GET', '/')).status).toBe(299);
    expect((await pedir('GET', '/api/administrar')).status).toBe(299);
  });
});

describe('tipoDoArquivo', () => {
  it('reconhece pelos primeiros bytes', () => {
    expect(tipoDoArquivo(PNG)).toBe('png');
    expect(tipoDoArquivo(JPG)).toBe('jpg');
    expect(tipoDoArquivo(WEBP)).toBe('webp');
    expect(tipoDoArquivo(PDF)).toBe('pdf');
    expect(tipoDoArquivo(Buffer.from('GIF89a'))).toBeNull();
    expect(tipoDoArquivo(Buffer.alloc(0))).toBeNull();
  });
});

describe('nomeSeguro', () => {
  it('fica só com letras minúsculas sem acento, números e hífens', () => {
    expect(nomeSeguro('Capa Nova Ação!.PNG')).toBe('capa-nova-acao');
    expect(nomeSeguro('../../etc/passwd')).toBe('passwd');
    expect(nomeSeguro('C:\\temp\\foto final.jpg')).toBe('foto-final');
    expect(nomeSeguro('.env')).toBe('arquivo');
    expect(nomeSeguro('???')).toBe('arquivo');
    expect(nomeSeguro('a'.repeat(200))).toHaveLength(60);
  });
});
