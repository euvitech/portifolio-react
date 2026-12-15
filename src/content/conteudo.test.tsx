import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { conteudoFicticio } from '../test/conteudo-ficticio';
import { ConteudoProvider } from './conteudo';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const renderizar = () =>
  render(
    <ConteudoProvider conteudo={conteudoFicticio}>
      <App />
    </ConteudoProvider>,
  );

describe('o site mostra o que vem de useConteudo()', () => {
  it('perfil: nome, frase, bio, cidade, sobre e CV', () => {
    renderizar();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Fulana de Tal');
    expect(screen.getByText('Frase de destaque fictícia.')).toBeInTheDocument();
    expect(screen.getByText(/Cidade Fictícia · UF/)).toBeInTheDocument();
    expect(screen.getByText('Bio curta fictícia para o início.')).toBeInTheDocument();
    expect(screen.getByText('Texto fictício da seção sobre.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /baixar cv/i })).toHaveAttribute('href', '/uploads/cv/cv-ficticio.pdf');
    // As fotos saíram do início e do Sobre (ADRs 009 e 010): o design não tem foto.
    expect(screen.queryByRole('img', { name: /^Foto/ })).not.toBeInTheDocument();
  });

  it('nada do conteúdo real fica fixo nos componentes', () => {
    const { container } = renderizar();
    const texto = container.textContent ?? '';
    for (const real of [
      'Vinicius',
      'UnderShip',
      'IESB',
      'PhotoShop',
      'Desenvolvedor Front-End',
      'Site Perguntas Anônimas',
      '99133',
    ]) {
      expect(texto, `"${real}" ainda está fixo em algum componente`).not.toContain(real);
    }
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href') ?? '');
    expect(hrefs.filter((h) => /euvitech|vguard|991335512/.test(h))).toEqual([]);
  });

  it('redes sociais vêm dos links, sem href vazio', () => {
    const { container } = renderizar();
    expect(container.querySelector('a[href="https://github.com/fulana-ficticia"]')).not.toBeNull();
    expect(container.querySelector('a[href="https://linkedin.com/in/fulana-ficticia"]')).not.toBeNull();
    expect(container.querySelectorAll('a[href=""]')).toHaveLength(0);
  });

  it('números da seção sobre', () => {
    renderizar();
    const numeros = within(screen.getByRole('list', { name: 'Em números' }));
    expect(numeros.getByText('9')).toBeInTheDocument();
    expect(numeros.getByText('anos fictícios')).toBeInTheDocument();
    expect(numeros.getByText('+42')).toBeInTheDocument();
  });

  it('projetos: só os visíveis, na ordem do conteúdo, com a descrição (BL-65)', () => {
    renderizar();
    const titulos = screen.queryAllByRole('heading', { name: /^Projeto .* Fictício$/ }).map((h) => h.textContent);
    expect(titulos).toEqual(['Projeto Beta Fictício', 'Projeto Alfa Fictício']);
    expect(screen.getByText('Descrição fictícia do projeto alfa.')).toBeInTheDocument();
  });

  it('capa do projeto com texto alternativo descritivo', () => {
    renderizar();
    expect(screen.getByRole('img', { name: 'Capa do projeto Projeto Alfa Fictício' })).toHaveAttribute(
      'src',
      '/uploads/projetos/alfa.jpg',
    );
  });

  it('stack, habilidades e trajetória (BL-66)', () => {
    renderizar();
    expect(screen.getByRole('button', { name: 'Frente Fictícia' })).toBeInTheDocument();
    expect(screen.getByText('Capacidade Fictícia')).toBeInTheDocument();
    expect(screen.getByText('Ferramenta X')).toBeInTheDocument();
    expect(screen.getByText('Cargo Fictício')).toBeInTheDocument();
    expect(screen.getByText('Curso Fictício')).toBeInTheDocument();
  });

  it('em treinamento: os checkpoints do conteúdo (BL-67)', () => {
    renderizar();
    const secao = screen.getByRole('region', { name: 'Em treinamento' });
    expect(within(secao).getByRole('heading', { level: 3 })).toHaveTextContent('Checkpoint Agora Fictício');
    expect(within(secao).getByText('Passo B')).toBeInTheDocument();
  });

  it('contatos', () => {
    renderizar();
    const contato = screen.getByRole('region', { name: 'Vamos conversar?' });
    expect(within(contato).getByText('(00) 00000-0000')).toBeInTheDocument();
    expect(within(contato).getByText('fulana@exemplo.com')).toBeInTheDocument();
    expect(within(contato).getByText('@fulana.ficticia')).toBeInTheDocument();
    expect(contato.querySelector('a[href="mailto:fulana@exemplo.com"]')).not.toBeNull();
    expect(contato.querySelector('a[href="https://wa.me/0000000000000"]')).not.toBeNull();
  });

  it('sem provedor, o site usa o portfolio.json do repositório', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vinicius P.');
  });
});

describe('uma fonte de verdade', () => {
  const arquivos = (pasta: string): string[] =>
    readdirSync(join(raiz, pasta)).flatMap((nome) => {
      const caminho = join(pasta, nome);
      return statSync(join(raiz, caminho)).isDirectory() ? arquivos(caminho) : [caminho];
    });

  it('só src/content/conteudo.tsx importa o portfolio.json', () => {
    const importam = arquivos('src')
      .filter((a) => /\.(tsx?|jsx?)$/.test(a) && !/\.test\.tsx?$/.test(a))
      .filter((a) =>
        /from\s+["'][^"']*portfolio\.json["']|import\(["'][^"']*portfolio\.json/.test(readFileSync(join(raiz, a), 'utf8')),
      );
    expect(importam).toEqual(['src/content/conteudo.tsx']);
  });

  it('os dados antigos dentro dos componentes saíram (work/Data.tsx, Frontend, Backend, Design)', () => {
    const existentes = arquivos('src/components');
    for (const antigo of ['work/Data.tsx', 'skills/Frontend.tsx', 'skills/Backend.tsx', 'skills/Design.tsx']) {
      expect(existentes).not.toContain(`src/components/${antigo}`);
    }
  });

  it('depoimentos e Swiper continuam fora', () => {
    expect(arquivos('src/components').some((a) => /testimonial|depoimento/i.test(a))).toBe(false);
    const pacote = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    expect({ ...pacote.dependencies, ...pacote.devDependencies }).not.toHaveProperty('swiper');
  });
});
