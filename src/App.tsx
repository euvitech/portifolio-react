import "./App.css"
import { useConteudo } from './content/conteudo'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Home from './components/home/Home'
import About from './components/about/About'
import Skills from './components/skills/Skills'
import Services from './components/services/Services'
import Qualification from './components/qualification/Qualification'
import Contact from './components/contact/Contact'
import Projetos from './components/projetos/Projetos'

const App = () => {
    const { secoes } = useConteudo().aparencia;
    return (
        <>
            <a
                href="#conteudo"
                className="sr-only focus:not-sr-only focus:fixed focus:top-8 focus:left-8 focus:z-50 focus:rounded-full focus:bg-destaque focus:px-21 focus:py-13 focus:font-titulo focus:text-sobre-destaque"
            >
                Pular para o conteúdo
            </a>
            <Header />
            <main id="conteudo" className="main" tabIndex={-1}>
                <Home />
                {secoes.sobre && <About />}
                {secoes.habilidades && <Skills />}
                {secoes.servicos && <Services />}
                {secoes.trajetoria && <Qualification />}
                {secoes.projetos && <Projetos />}
                {secoes.contato && <Contact />}
            </main>
            <Footer />
        </>
    )
}

export default App
