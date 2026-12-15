import { useConteudo } from '../../content/conteudo';
import Secao from '../layout/Secao';
import Habilidades from './Habilidades';

/*
 * Sobre (BL-13, BL-56), como no design: à esquerda (1,618) o texto, um parágrafo por bloco
 * separado por linha em branco, e os números; à direita (1) as habilidades, se ligadas na Aparência.
 */
const About = () => {
  const { perfil, numeros, aparencia } = useConteudo();
  const paragrafos = perfil.sobre
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <Secao
      secao="sobre"
      titulo="Código com olho de designer"
      lateral={aparencia.secoes.habilidades ? <Habilidades /> : undefined}
    >
      {paragrafos.map((p) => (
        <p key={p} className="text-corpo text-apoio">
          {p}
        </p>
      ))}
      <ul aria-label="Em números" className="grid grid-cols-3 gap-13 pt-13">
        {numeros.map((n) => (
          <li key={n.titulo} className="rounded-[13px] border border-linha px-13 py-21">
            <p className="font-titulo text-[2.125rem] leading-none font-light text-texto">{n.valor}</p>
            <p className="mt-5 text-[0.8125rem] text-apoio">{n.titulo}</p>
          </li>
        ))}
      </ul>
    </Secao>
  );
};

export default About;
