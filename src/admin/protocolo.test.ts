import { describe, expect, it } from 'vitest';
import { LIMITE_UPLOAD, checarArquivo, tiposAceitos } from './protocolo';

/* O painel recusa o arquivo antes de enviar, com o mesmo motivo que a API daria (BL-18). */

const arquivo = (type: string, size = 10) => ({ type, size });

describe('checarArquivo', () => {
  it('aceita imagem PNG, JPG e WebP como capa', () => {
    for (const tipo of ['image/png', 'image/jpeg', 'image/webp']) expect(checarArquivo('projetos', arquivo(tipo))).toBeNull();
  });

  it('recusa tipo não permitido dizendo o que enviar', () => {
    expect(checarArquivo('projetos', arquivo('image/gif'))).toBe('envie uma imagem PNG, JPG ou WebP');
    expect(checarArquivo('projetos', arquivo(''))).toBe('envie uma imagem PNG, JPG ou WebP');
    expect(checarArquivo('cv', arquivo('image/png'))).toBe('envie o CV em PDF');
  });

  it('recusa arquivo acima do limite dizendo o tamanho e o limite', () => {
    expect(LIMITE_UPLOAD).toBe(8 * 1024 * 1024);
    expect(checarArquivo('projetos', arquivo('image/png', LIMITE_UPLOAD))).toBeNull();
    expect(checarArquivo('projetos', arquivo('image/png', 9.5 * 1024 * 1024))).toBe('o arquivo tem 9,5 MB; o limite é 8 MB');
  });

  it('dá a lista de tipos para o campo de arquivo', () => {
    expect(tiposAceitos('projetos')).toBe('image/png,image/jpeg,image/webp');
    expect(tiposAceitos('cv')).toBe('application/pdf');
  });
});
