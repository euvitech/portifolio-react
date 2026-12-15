import { useConteudo } from './content/conteudo';
import Home from './components/home/Home';
import About from './components/about/About';
import Skills from './components/skills/Skills';
import Services from './components/services/Services';
import Qualification from './components/qualification/Qualification';
import Contact from './components/contact/Contact';
import Projetos from './components/projetos/Projetos';

/** As seções do site, na ordem, respeitando as que a aparência desliga. O App e a prévia do painel (BL-19) usam esta. */
export default function ConteudoDoSite() {
  const { secoes } = useConteudo().aparencia;
  return (
    <>
      <Home />
      {secoes.sobre && <About />}
      {secoes.habilidades && <Skills />}
      {secoes.servicos && <Services />}
      {secoes.trajetoria && <Qualification />}
      {secoes.projetos && <Projetos />}
      {secoes.contato && <Contact />}
    </>
  );
}
