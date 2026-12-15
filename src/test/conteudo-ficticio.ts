import type { Conteudo } from '../content/schema';

/** Conteúdo fictício para testes: nada aqui é dado real. */
export const conteudoFicticio: Conteudo = {
  perfil: {
    nome: 'Fulana de Tal',
    funcao: 'Engenheira de Testes',
    frase: 'Frase de destaque fictícia.',
    bio: 'Bio curta fictícia para o início.',
    local: 'Cidade Fictícia · UF',
    sobre: 'Texto fictício da seção sobre.',
    foto: '/uploads/perfil/foto-ficticia.png',
    fotoSobre: '/uploads/perfil/sobre-ficticia.png',
    cv: '/uploads/cv/cv-ficticio.pdf',
    contatos: {
      telefone: '(00) 00000-0000',
      whatsapp: 'https://wa.me/0000000000000',
      email: 'fulana@exemplo.com',
      instagram: { usuario: '@fulana.ficticia', url: 'https://instagram.com/fulana.ficticia' },
    },
  },
  links: [
    { rede: 'github', url: 'https://github.com/fulana-ficticia' },
    { rede: 'linkedin', url: 'https://linkedin.com/in/fulana-ficticia' },
  ],
  numeros: [
    { titulo: 'anos fictícios', valor: '9' },
    { titulo: 'projetos fictícios', valor: '+42' },
  ],
  projetos: [
    {
      id: 'projeto-a',
      titulo: 'Projeto Alfa Fictício',
      descricao: 'Descrição fictícia do projeto alfa.',
      categoria: 'web',
      link: 'https://exemplo.com/alfa',
      capa: '/uploads/projetos/alfa.jpg',
      visivel: true,
      ordem: 2,
    },
    {
      id: 'projeto-b',
      titulo: 'Projeto Beta Fictício',
      descricao: 'Descrição fictícia do projeto beta.',
      categoria: 'design',
      link: 'https://exemplo.com/beta',
      capa: '/uploads/projetos/beta.jpg',
      visivel: true,
      ordem: 1,
    },
    {
      id: 'projeto-oculto',
      titulo: 'Projeto Oculto Fictício',
      categoria: 'web',
      link: 'https://exemplo.com/oculto',
      capa: '/uploads/projetos/oculto.jpg',
      visivel: false,
      ordem: 3,
    },
  ],
  experiencias: [
    { tipo: 'trabalho', cargo: 'Cargo Fictício', instituicao: 'Empresa Exemplo', periodo: '2020 - 2021', inicio: '2020' },
    { tipo: 'educacao', cargo: 'Curso Fictício', instituicao: 'Escola Exemplo', periodo: '2019 - Atual', inicio: '2019' },
  ],
  habilidades: [{ grupo: 'Grupo Fictício', itens: [{ nome: 'Ferramenta X', nivel: 'Avançado' }] }],
  stack: {
    frentes: [
      {
        nome: 'Frente Fictícia',
        grupo: 'Grupo Fictício',
        capacidades: [{ titulo: 'Capacidade Fictícia', texto: 'Texto fictício da capacidade.' }],
      },
    ],
  },
  aparencia: {
    temaPadrao: 'claro',
    secoes: { projetos: true, sobre: true, habilidades: true, trajetoria: true, contato: true },
    animacaoLogo: true,
    barraDeComando: true,
  },
};
