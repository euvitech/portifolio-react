import { afterEach, describe, expect, it, vi } from 'vitest';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import { ErroApi, enviarArquivo, lerConteudo, salvarConteudo } from './api';

/* Cliente do painel: sempre manda o cabeçalho próprio e transforma erro HTTP em mensagem. */

const resposta = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } });

afterEach(() => {
  vi.unstubAllGlobals();
});

function simular(...respostas: Response[]) {
  const fetch = vi.fn<typeof globalThis.fetch>();
  for (const r of respostas) fetch.mockResolvedValueOnce(r);
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

const cabecalhos = (chamada: Parameters<typeof fetch>) => new Headers(chamada[1]?.headers);

describe('lerConteudo', () => {
  it('lê da API com o cabeçalho do painel e valida o que chegou', async () => {
    const fetch = simular(resposta(200, conteudoFicticio));
    await expect(lerConteudo()).resolves.toEqual(conteudoFicticio);
    expect(fetch.mock.calls[0][0]).toBe('/api/admin/conteudo');
    expect(cabecalhos(fetch.mock.calls[0]).get('X-Portfolio-Admin')).toBe('1');
  });

  it('recusa conteúdo do disco que não passa no schema', async () => {
    simular(resposta(200, { perfil: {} }));
    await expect(lerConteudo()).rejects.toThrow(/portfolio\.json inválido/);
  });

  it('explica quando a API não existe (site fora do modo admin)', async () => {
    simular(new Response('não encontrado', { status: 404 }));
    await expect(lerConteudo()).rejects.toThrow(/npm run admin/);
  });
});

describe('salvarConteudo', () => {
  it('manda PUT em JSON com o cabeçalho do painel', async () => {
    const fetch = simular(resposta(200, { ok: true }));
    await salvarConteudo(conteudoFicticio);
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('/api/admin/conteudo');
    expect(init?.method).toBe('PUT');
    expect(cabecalhos(fetch.mock.calls[0]).get('Content-Type')).toBe('application/json');
    expect(cabecalhos(fetch.mock.calls[0]).get('X-Portfolio-Admin')).toBe('1');
    expect(JSON.parse(String(init?.body))).toEqual(conteudoFicticio);
  });

  it('devolve os erros do schema que a API mandou', async () => {
    simular(resposta(422, { erros: ['perfil.bio: a bio não pode ficar vazio'] }));
    const erro = await salvarConteudo(conteudoFicticio).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect((erro as ErroApi).status).toBe(422);
    expect((erro as ErroApi).erros).toEqual(['perfil.bio: a bio não pode ficar vazio']);
  });

  it('explica quando a API recusa o acesso', async () => {
    simular(resposta(403, { erro: 'acesso recusado' }));
    await expect(salvarConteudo(conteudoFicticio)).rejects.toThrow('acesso recusado');
  });
});

describe('enviarArquivo', () => {
  it('manda o arquivo cru com pasta e nome na URL e devolve o caminho', async () => {
    const fetch = simular(resposta(201, { caminho: '/uploads/projetos/capa.png' }));
    const arquivo = new File([new Uint8Array([1, 2, 3])], 'Capa Nova.png', { type: 'image/png' });
    await expect(enviarArquivo('projetos', arquivo)).resolves.toBe('/uploads/projetos/capa.png');
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('/api/admin/upload?pasta=projetos&nome=Capa+Nova.png');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe(arquivo);
    expect(cabecalhos(fetch.mock.calls[0]).get('X-Portfolio-Admin')).toBe('1');
  });

  it('explica o arquivo recusado pela API', async () => {
    simular(resposta(415, { erro: 'envie PNG, JPG ou WebP' }));
    const arquivo = new File(['x'], 'disfarcado.png', { type: 'image/png' });
    await expect(enviarArquivo('perfil', arquivo)).rejects.toThrow('envie PNG, JPG ou WebP');
  });

  it('recusa tipo não permitido antes de enviar (BL-18)', async () => {
    const fetch = simular();
    await expect(enviarArquivo('projetos', new File(['x'], 'a.gif', { type: 'image/gif' }))).rejects.toThrow(
      'envie uma imagem PNG, JPG ou WebP',
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it('recusa arquivo acima do limite antes de enviar (BL-18)', async () => {
    const fetch = simular();
    const grande = new File([new Uint8Array(9 * 1024 * 1024)], 'grande.png', { type: 'image/png' });
    await expect(enviarArquivo('projetos', grande)).rejects.toThrow('o arquivo tem 9,0 MB; o limite é 8 MB');
    expect(fetch).not.toHaveBeenCalled();
  });
});
