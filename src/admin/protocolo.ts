/*
 * Combinado entre o painel (navegador) e a API local (servidor/api-admin.ts), num lugar só.
 * Este arquivo não importa nada de Node: o painel e o servidor usam o mesmo.
 */

/** Cabeçalho que só o painel manda. Outro site não consegue mandá-lo sem CORS, que a API nunca libera. */
export const CABECALHO_ADMIN = 'X-Portfolio-Admin';

/** Pastas de public/uploads/ onde o painel pode gravar. */
export const PASTAS_UPLOAD = ['perfil', 'projetos', 'cv'] as const;
export type PastaUpload = (typeof PASTAS_UPLOAD)[number];

export const ROTA_CONTEUDO = '/api/admin/conteudo';
export const ROTA_UPLOAD = '/api/admin/upload';

/** Tamanho máximo de um envio. A API recusa acima disso; o painel avisa antes de enviar. */
export const LIMITE_UPLOAD = 8 * 1024 * 1024;

const IMAGENS = ['image/png', 'image/jpeg', 'image/webp'];
const TIPOS: Record<PastaUpload, { mime: string[]; mensagem: string }> = {
  perfil: { mime: IMAGENS, mensagem: 'envie uma imagem PNG, JPG ou WebP' },
  projetos: { mime: IMAGENS, mensagem: 'envie uma imagem PNG, JPG ou WebP' },
  cv: { mime: ['application/pdf'], mensagem: 'envie o CV em PDF' },
};

/** O que dizer quando o tipo do arquivo não serve para a pasta. */
export const mensagemTipo = (pasta: PastaUpload) => TIPOS[pasta].mensagem;

/** Valor do atributo accept do campo de arquivo. */
export const tiposAceitos = (pasta: PastaUpload) => TIPOS[pasta].mime.join(',');

const megabytes = (bytes: number) => (bytes / 1024 / 1024).toFixed(1).replace('.', ',');

/** Motivo para recusar o arquivo antes de enviar, ou null se ele pode seguir para a API. */
export function checarArquivo(pasta: PastaUpload, arquivo: { type: string; size: number }): string | null {
  if (!TIPOS[pasta].mime.includes(arquivo.type)) return TIPOS[pasta].mensagem;
  if (arquivo.size > LIMITE_UPLOAD)
    return `o arquivo tem ${megabytes(arquivo.size)} MB; o limite é ${LIMITE_UPLOAD / 1024 / 1024} MB`;
  return null;
}
