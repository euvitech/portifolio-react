import { useConteudo } from './content/conteudo';
import Home from './components/home/Home';
import About from './components/about/About';
import Skills from './components/skills/Skills';
import Qualification from './components/qualification/Qualification';
import Contact from './components/contact/Contact';
import Projetos from './components/projetos/Projetos';

/**
 * As seções do site na ordem do design (BL-54), respeitando as que a aparência desliga.
 * O App e a prévia do painel (BL-19) usam esta.
 */
export default function ConteudoDoSite() {
  const { secoes } = useConteudo().aparencia;
  return (
    <>
      <Home />
      {secoes.projetos && <Projetos />}
      {secoes.sobre && <About />}
      {secoes.habilidades && <Skills />}
      {secoes.trajetoria && <Qualification />}
      {secoes.contato && <Contact />}
    </>
  );
}
