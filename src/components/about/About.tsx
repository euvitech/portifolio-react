import { useConteudo } from '../../content/conteudo';
import Secao from '../layout/Secao';

/*
 * Sobre (BL-13, BL-56, BL-66), como no design: à esquerda (1,618) o texto, um parágrafo por bloco
 * separado por linha em branco; à direita (1) os números em lista. As habilidades foram para a Stack.
 */
const About = () => {
  const { perfil, numeros } = useConteudo();
  const paragrafos = perfil.sobre
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const lista = (
    <ul aria-label="Em números" className="flex h-full flex-col justify-end">
      {numeros.map((n) => (
        <li key={n.titulo} className="flex items-baseline gap-21 border-t border-linha py-21 last:border-b">
          <p className="w-89 shrink-0 font-titulo text-[2.625rem] leading-none font-light text-texto">{n.valor}</p>
          <p className="text-[0.9375rem] text-apoio">{n.titulo}</p>
        </li>
      ))}
    </ul>
  );

  return (
    <Secao secao="sobre" titulo="Código com olho de designer" lateral={lista}>
      {paragrafos.map((p) => (
        <p key={p} className="text-corpo text-apoio">
          {p}
        </p>
      ))}
    </Secao>
  );
};

export default About;
