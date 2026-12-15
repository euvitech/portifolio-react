import { useId, useMemo, useState, type FormEvent } from 'react';
import emailjs from '@emailjs/browser';
import { useConteudo } from '../../content/conteudo';
import { CAMPOS_VAZIOS, configuracaoEmailjs, listaDeContatos, validarContato, type Campos, type Erros } from './contato';
import Secao from '../layout/Secao';

type Estado = 'parado' | 'enviando' | 'enviado' | 'erro';

const Contact = () => {
  const { perfil, links } = useConteudo();
  const config = useMemo(() => configuracaoEmailjs(import.meta.env), []);
  const [campos, setCampos] = useState<Campos>(CAMPOS_VAZIOS);
  const [erros, setErros] = useState<Erros>({});
  const [estado, setEstado] = useState<Estado>('parado');
  const id = useId();

  const atualizar = (campo: keyof Campos) => (e: { target: { value: string } }) =>
    setCampos((atual) => ({ ...atual, [campo]: e.target.value }));

  const enviarMensagem = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!config || estado === 'enviando') return;

    const achados = validarContato(campos);
    setErros(achados);
    if (Object.keys(achados).length > 0) return;

    setEstado('enviando');
    try {
      await emailjs.send(
        config.servico,
        config.modelo,
        { name: campos.nome.trim(), email: campos.email.trim(), project: campos.projeto.trim() },
        config.chavePublica,
      );
      // Só limpa depois que o envio deu certo; se falhar, o que foi digitado continua lá.
      setCampos(CAMPOS_VAZIOS);
      setEstado('enviado');
    } catch {
      setEstado('erro');
    }
  };

  const idCampo = (campo: keyof Campos) => `${id}-${campo}`;
  const erroDoCampo = (campo: keyof Campos) =>
    erros[campo] ? (
      <span id={`${idCampo(campo)}-erro`} className="text-[0.8125rem] text-erro">
        {erros[campo]}
      </span>
    ) : null;
  const descricao = (campo: keyof Campos) => (erros[campo] ? `${idCampo(campo)}-erro` : undefined);

  const rotulo = 'font-titulo text-[0.75rem] tracking-[0.16em] text-apoio uppercase';
  const campo =
    'rounded-[8px] border border-borda-campo bg-fundo px-13 font-texto text-[0.9375rem] text-texto placeholder:text-apoio';
  const aviso = 'rounded-[13px] border border-linha bg-fundo p-13 text-[0.875rem] text-apoio';

  const formulario = (
    <form
      noValidate
      onSubmit={enviarMensagem}
      className="flex flex-col gap-13 rounded-[21px] border border-linha bg-superficie p-34"
    >
      {!config && (
        <p role="status" className={aviso}>
          O envio pelo formulário está indisponível no momento. Use o e-mail ou o WhatsApp ao lado.
        </p>
      )}

      <div className="flex flex-col gap-8">
        <label htmlFor={idCampo('nome')} className={rotulo}>
          Nome
        </label>
        <input
          id={idCampo('nome')}
          type="text"
          name="name"
          autoComplete="name"
          className={`${campo} min-h-[3rem]`}
          placeholder="Seu nome"
          value={campos.nome}
          onChange={atualizar('nome')}
          aria-invalid={erros.nome ? 'true' : undefined}
          aria-describedby={descricao('nome')}
        />
        {erroDoCampo('nome')}
      </div>

      <div className="flex flex-col gap-8">
        <label htmlFor={idCampo('email')} className={rotulo}>
          E-mail
        </label>
        <input
          id={idCampo('email')}
          type="email"
          name="email"
          autoComplete="email"
          className={`${campo} min-h-[3rem]`}
          placeholder="voce@empresa.com"
          value={campos.email}
          onChange={atualizar('email')}
          aria-invalid={erros.email ? 'true' : undefined}
          aria-describedby={descricao('email')}
        />
        {erroDoCampo('email')}
      </div>

      <div className="flex flex-col gap-8">
        <label htmlFor={idCampo('projeto')} className={rotulo}>
          Mensagem
        </label>
        <textarea
          id={idCampo('projeto')}
          name="project"
          rows={4}
          className={`${campo} resize-y py-13`}
          placeholder="Conte sobre a vaga ou o projeto"
          value={campos.projeto}
          onChange={atualizar('projeto')}
          aria-invalid={erros.projeto ? 'true' : undefined}
          aria-describedby={descricao('projeto')}
        />
        {erroDoCampo('projeto')}
      </div>

      {estado === 'enviado' && (
        <p role="status" className={aviso}>
          Mensagem enviada. Obrigado pelo contato.
        </p>
      )}
      {estado === 'erro' && (
        <p role="alert" className={`${aviso} border-erro text-erro`}>
          Não foi possível enviar sua mensagem. Seus dados continuam aqui; tente de novo em instantes.
        </p>
      )}

      <button
        type="submit"
        disabled={!config || estado === 'enviando'}
        className="mt-8 min-h-[3rem] cursor-pointer rounded-full border-0 bg-destaque font-titulo text-[0.8125rem] tracking-[0.14em] text-sobre-destaque uppercase disabled:cursor-not-allowed disabled:opacity-60"
      >
        {estado === 'enviando' ? 'Enviando…' : 'Enviar mensagem'}
      </button>
    </form>
  );

  return (
    <Secao secao="contato" titulo="Vamos conversar?" lateral={formulario}>
      <p className="max-w-[32.5rem] text-corpo text-apoio">Escreva sobre a vaga ou o projeto. Respondo por e-mail ou WhatsApp.</p>
      <ul aria-label="Contatos" className="flex flex-col text-[0.9375rem]">
        {listaDeContatos(perfil, links).map((c) => (
          <li key={c.rotulo}>
            <a
              href={c.href}
              className="flex min-h-alvo flex-wrap items-center justify-between gap-x-13 border-b border-linha py-13 text-texto hover:text-destaque"
            >
              <span className="font-titulo text-[0.75rem] tracking-[0.16em] text-apoio uppercase">{c.rotulo}</span>
              <span className="break-all">{c.valor}</span>
            </a>
          </li>
        ))}
      </ul>
    </Secao>
  );
};

export default Contact;
