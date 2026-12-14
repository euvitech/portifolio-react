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
