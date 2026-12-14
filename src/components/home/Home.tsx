import "./home.css"
import Social from './Social'
import Data from './Data'
import ScrollDown from './ScrollDown'
import { useConteudo } from "../../content/conteudo"

const Home = () => {
    const { perfil } = useConteudo();
    return(
        <section className="home section" id="home">
            <div className="home__container container grid">
                <div className="home__content grid">
                    <Social />
                    <div
                        className="home__img"
                        role="img"
                        aria-label={`Foto de perfil de ${perfil.nome}`}
                        style={{ backgroundImage: `url(${perfil.foto})` }}
                    ></div>
                    <Data />
                </div>
                <ScrollDown />
            </div>
        </section>
    )
}

export default Home
