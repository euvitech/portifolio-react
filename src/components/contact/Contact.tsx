import { useId, useMemo, useState, type FormEvent } from 'react';
import emailjs from '@emailjs/browser';
import "./contact.css"
import { useConteudo } from "../../content/conteudo";
import { CAMPOS_VAZIOS, configuracaoEmailjs, validarContato, type Campos, type Erros } from './contato';

type Estado = 'parado' | 'enviando' | 'enviado' | 'erro';

const Contact = ()=> {
    const { perfil: { contatos } } = useConteudo();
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
      erros[campo] ? <span id={`${idCampo(campo)}-erro`} className="contact__form-erro">{erros[campo]}</span> : null;
    const descricao = (campo: keyof Campos) => (erros[campo] ? `${idCampo(campo)}-erro` : undefined);

    return(
        <section className="contact section" id="contact" aria-labelledby="contato-titulo">
            <h2 className="section__title" id="contato-titulo">Entre em contato</h2>
            <span className="section__subtitle">Contato</span>

            <div className="contact__container container grid">
                <div className="contact__content">
                    <h3 className="contact__title">Fale comigo</h3>

                    <div className="contact__info">
                        {[
                            { icone: "bx bxl-whatsapp", titulo: "Telefone/Whatsapp:", dado: contatos.telefone, href: contatos.whatsapp },
                            { icone: "bx bx-mail-send", titulo: "E-mail:", dado: contatos.email, href: `mailto:${contatos.email}` },
                            { icone: "bx bxl-instagram", titulo: "Direct:", dado: contatos.instagram.usuario, href: contatos.instagram.url },
                        ].map((card) => (
                            <div className="contact__card" key={card.titulo}>
                                <i className={`${card.icone} contact__card-icon`} aria-hidden="true"></i>
                                <h3 className="contact__card-title">{card.titulo}</h3>
                                <span className="contact__card-data">{card.dado}</span>
                                <a href={card.href} className="contact__button">Escreva-me <i className="bx bx-right-arrow-alt contact__button-icon" aria-hidden="true"></i></a>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="contact__content">
                    <h3 className="contact__title">Escreva-me seu projeto</h3>

                    {!config && (
                      <p role="status" className="contact__aviso">
                        O envio pelo formulário está indisponível no momento. Use o e-mail ou o WhatsApp ao lado.
                      </p>
                    )}

                    <form noValidate onSubmit={enviarMensagem} className="contact__form">
                            <div className="contact__form-div">
                                <label htmlFor={idCampo('nome')} className="contact__form-tag">Nome</label>

                                <input
                                 id={idCampo('nome')}
                                 type="text"
                                 name="name"
                                 autoComplete="name"
                                 className="contact__form-input"
                                 placeholder="Insira seu nome"
                                 value={campos.nome}
                                 onChange={atualizar('nome')}
                                 aria-invalid={erros.nome ? 'true' : undefined}
                                 aria-describedby={descricao('nome')}
                                />
                                {erroDoCampo('nome')}
                            </div>

                            <div className="contact__form-div">
                                <label htmlFor={idCampo('email')} className="contact__form-tag">E-mail</label>

                                <input
                                 id={idCampo('email')}
                                 type="email"
                                 name="email"
                                 autoComplete="email"
                                 className="contact__form-input"
                                 placeholder="Insira seu E-mail"
                                 value={campos.email}
                                 onChange={atualizar('email')}
                                 aria-invalid={erros.email ? 'true' : undefined}
                                 aria-describedby={descricao('email')}
                                />
                                {erroDoCampo('email')}
                            </div>

                            <div className="contact__form-div contact__form-area">
                                <label htmlFor={idCampo('projeto')} className="contact__form-tag">Projeto</label>

                                <textarea
                                id={idCampo('projeto')}
                                name="project"
                                cols={30}
                                rows={10}
                                className="contact__form-input"
                                placeholder="Escreva seu projeto"
                                value={campos.projeto}
                                onChange={atualizar('projeto')}
                                aria-invalid={erros.projeto ? 'true' : undefined}
                                aria-describedby={descricao('projeto')}
                                />
                                {erroDoCampo('projeto')}
                            </div>

                            {estado === 'enviado' && (
                              <p role="status" className="contact__aviso">Mensagem enviada. Obrigado pelo contato.</p>
                            )}
                            {estado === 'erro' && (
                              <p role="alert" className="contact__aviso contact__aviso--erro">
                                Não foi possível enviar sua mensagem. Seus dados continuam aqui; tente de novo em instantes.
                              </p>
                            )}

                            <button type="submit" className="button button--flex" disabled={!config || estado === 'enviando'}>
                                {estado === 'enviando' ? 'Enviando…' : 'Enviar mensagem'}
                                <svg
                                    className="button__icon"
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                    focusable="false"
                                    >
                                    <path
                                        d="M14.2199 21.9352C13.0399 21.9352 11.3699 21.1052 10.0499 17.1352L9.32988 14.9752L7.16988 14.2552C3.20988 12.9352 2.37988 11.2652 2.37988 10.0852C2.37988 8.91525 3.20988 7.23525 7.16988 5.90525L15.6599 3.07525C17.7799 2.36525 19.5499 2.57525 20.6399 3.65525C21.7299 4.73525 21.9399 6.51525 21.2299 8.63525L18.3999 17.1252C17.0699 21.1052 15.3999 21.9352 14.2199 21.9352ZM7.63988 7.33525C4.85988 8.26525 3.86988 9.36525 3.86988 10.0852C3.86988 10.8052 4.85988 11.9052 7.63988 12.8252L10.1599 13.6652C10.3799 13.7352 10.5599 13.9152 10.6299 14.1352L11.4699 16.6552C12.3899 19.4352 13.4999 20.4252 14.2199 20.4252C14.9399 20.4252 16.0399 19.4352 16.9699 16.6552L19.7999 8.16525C20.3099 6.62525 20.2199 5.36525 19.5699 4.71525C18.9199 4.06525 17.6599 3.98525 16.1299 4.49525L7.63988 7.33525Z"
                                        className="button__icon-traco"
                                    ></path>
                                    <path
                                        d="M10.11 14.7052C9.92005 14.7052 9.73005 14.6352 9.58005 14.4852C9.29005 14.1952 9.29005 13.7152 9.58005 13.4252L13.16 9.83518C13.45 9.54518 13.93 9.54518 14.22 9.83518C14.51 10.1252 14.51 10.6052 14.22 10.8952L10.64 14.4852C10.5 14.6352 10.3 14.7052 10.11 14.7052Z"
                                        className="button__icon-traco"
                                    ></path>
                                </svg>
                            </button>
                    </form>
                </div>
            </div>
        </section>
    )
}

export default Contact
