import type { Conteudo } from '../content/schema';
import { validarConteudo } from '../content/schema';
import { CABECALHO_ADMIN, ROTA_CONTEUDO, ROTA_UPLOAD, checarArquivo, type PastaUpload } from './protocolo';

/* Cliente da API local do painel (servidor/api-admin.ts). Só é carregado no modo admin. */

export class ErroApi extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly erros: string[] = [],
  ) {
    super(message);
    this.name = 'ErroApi';
  }
}

async function chamar(url: string, init: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(init.headers);
  headers.set(CABECALHO_ADMIN, '1');
  const resposta = await fetch(url, { ...init, headers, cache: 'no-store', credentials: 'same-origin' });
  if (resposta.ok) return resposta.json();
  if (resposta.status === 404) {
    throw new ErroApi('A API do painel não respondeu. Abra o painel com npm run admin.', 404);
  }
  const corpo = (await resposta.json().catch(() => ({}))) as { erro?: string; erros?: string[] };
  throw new ErroApi(corpo.erro ?? `A API respondeu com o código ${resposta.status}.`, resposta.status, corpo.erros ?? []);
}

export async function lerConteudo(): Promise<Conteudo> {
  const resultado = validarConteudo(await chamar(ROTA_CONTEUDO));
  if (!resultado.ok) throw new Error(`src/content/portfolio.json inválido:\n${resultado.erros.join('\n')}`);
  return resultado.conteudo;
}

export async function salvarConteudo(conteudo: Conteudo): Promise<void> {
  await chamar(ROTA_CONTEUDO, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(conteudo),
  });
}

/** Envia o arquivo cru; a API decide o nome final e devolve o caminho para o conteúdo (/uploads/...). */
export async function enviarArquivo(pasta: PastaUpload, arquivo: File): Promise<string> {
  // Recusa no navegador o que a API recusaria, sem mandar 8 MB à toa (BL-18).
  const motivo = checarArquivo(pasta, arquivo);
  if (motivo) throw new ErroApi(motivo, 0);
  const busca = new URLSearchParams({ pasta, nome: arquivo.name });
  const { caminho } = (await chamar(`${ROTA_UPLOAD}?${busca}`, {
    method: 'POST',
    headers: { 'Content-Type': arquivo.type || 'application/octet-stream' },
    body: arquivo,
  })) as { caminho: string };
  return caminho;
}
