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

export type Contato = { rotulo: string; valor: string; href: string };

type Perfil = { contatos: { telefone: string; whatsapp: string; email: string; instagram: { usuario: string; url: string } } };
type Link = { rede: string; url: string };

const NOME_DA_REDE: Record<string, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  behance: 'Behance',
  dribbble: 'Dribbble',
  youtube: 'YouTube',
  site: 'Site',
};

// "https://www.linkedin.com/in/fulana/" vira "linkedin.com/in/fulana": mais curto de ler na lista.
const legivel = (url: string) =>
  url
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');

/**
 * Lista de contatos do design (BL-58): e-mail, WhatsApp, as redes do conteúdo na ordem dele e o
 * Instagram por último. O Instagram vem de perfil.contatos; o dos links não se repete.
 */
export function listaDeContatos(perfil: Perfil, links: readonly Link[]): Contato[] {
  const { email, telefone, whatsapp, instagram } = perfil.contatos;
  return [
    { rotulo: 'E-mail', valor: email, href: `mailto:${email}` },
    { rotulo: 'WhatsApp', valor: telefone, href: whatsapp },
    ...links
      .filter((l) => l.rede !== 'instagram')
      .map((l) => ({ rotulo: NOME_DA_REDE[l.rede] ?? l.rede, valor: legivel(l.url), href: l.url })),
    { rotulo: 'Instagram', valor: instagram.usuario, href: instagram.url },
  ];
}
