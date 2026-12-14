/*
 * Regras do formulário de contato (BL-14), sem React e sem EmailJS: testáveis sozinhas.
 * Os nomes dos campos (name, email, project) são os que o modelo de e-mail do EmailJS usa.
 */

export type Campos = { nome: string; email: string; projeto: string };
export type Erros = Partial<Record<keyof Campos, string>>;

export const CAMPOS_VAZIOS: Campos = { nome: '', email: '', projeto: '' };

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarContato(campos: Campos): Erros {
  const erros: Erros = {};
  const nome = campos.nome.trim();
  const email = campos.email.trim();
  const projeto = campos.projeto.trim();

  if (!nome) erros.nome = 'Informe seu nome.';

  if (!email) erros.email = 'Informe seu e-mail.';
  else if (!email.includes('@')) erros.email = 'Falta o @ no e-mail.';
  else if (!FORMATO_EMAIL.test(email)) erros.email = 'Confira o e-mail, como nome@exemplo.com.';

  if (!projeto) erros.projeto = 'Escreva sua mensagem.';

  return erros;
}

export type ConfiguracaoEmailjs = { servico: string; modelo: string; chavePublica: string };

type Ambiente = Record<string, string | undefined>;

/**
 * Chaves do EmailJS vêm só das variáveis de ambiente (.env.local ou Vercel), nunca do código.
 * Sem alguma delas, devolve null e o formulário fica desligado em vez de quebrar.
 */
export function configuracaoEmailjs(ambiente: Ambiente): ConfiguracaoEmailjs | null {
  const servico = ambiente.REACT_APP_SERVICE_ID?.trim();
  const modelo = ambiente.REACT_APP_TEMPLATE_ID?.trim();
  const chavePublica = ambiente.REACT_APP_MAIL_PUBLIC_KEY?.trim();
  if (!servico || !modelo || !chavePublica) return null;
  return { servico, modelo, chavePublica };
}
