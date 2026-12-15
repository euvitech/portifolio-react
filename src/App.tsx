import './App.css';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import ConteudoDoSite from './ConteudoDoSite';

const App = () => (
  <>
    <a
      href="#conteudo"
      className="sr-only focus:not-sr-only focus:fixed focus:top-8 focus:left-8 focus:z-50 focus:rounded-full focus:bg-destaque focus:px-21 focus:py-13 focus:font-titulo focus:text-sobre-destaque"
    >
      Pular para o conteúdo
    </a>
    <Header />
    <main id="conteudo" className="main" tabIndex={-1}>
      <ConteudoDoSite />
    </main>
    <Footer />
  </>
);

export default App;
