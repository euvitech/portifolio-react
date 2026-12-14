import Work1 from "../../assets/work1.jpg"
import Work2 from "../../assets/work2.jpg"
import Work3 from "../../assets/work3.jpg"
import Work4 from "../../assets/work4.jpg"


export type Projeto = {
    id: number;
    image: string;
    title: string;
    category: string;
    link: string;
};

export const projectsData: Projeto[] = [
    {
        id: 1,
        image: Work1,
        title: 'Site Perguntas Anônimas',
        category: 'web',
        link: 'https://github.com/euvitech/site-perguntas-anonimas'
    },

    {
        id: 2,
        image: Work2,
        title: 'Código @euvitech',
        category: 'web',
        link: 'https://github.com/euvitech/portifolio-react'

    },

    {
        id: 3,
        image: Work3,
        title: 'UnderShip',
        category: 'web',
        link: 'https://github.com/euvitech/undership-3.0'

    },

    {
        id: 4,
        image: Work4,
        title: 'Portfólio Design',
        category: 'design',
        link: 'https://drive.google.com/drive/folders/1fdrtlqSMylTiYvmpikStgwhUG_qzWpW-?usp=sharing'

    }
];

export const projectsNav = [
    {
        name: 'Todos',
    },

    {
        name: 'Automatização',
    },

    {
        name: 'web',
    },

    {
        name: 'design',
    },
]