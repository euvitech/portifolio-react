// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { formatarConteudo, validarConteudo } from './schema';
import { conteudoFicticio } from '../test/conteudo-ficticio';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const textoDoRepositorio = readFileSync(join(raiz, 'src/content/portfolio.json'), 'utf8');
const doRepositorio = JSON.parse(textoDoRepositorio);

/** Copia o conteúdo fictício e aplica uma alteração, para cada caso inválido. */
const com = (alterar: (c: typeof conteudoFicticio) => void) => {
  const copia = structuredClone(conteudoFicticio);
  alterar(copia);
  return copia;
};

describe('portfolio.json do repositório', () => {
  it('passa no schema', () => {
    const resultado = validarConteudo(doRepositorio);
    expect(resultado.erros).toEqual([]);
    expect(resultado.ok).toBe(true);
  });

  it('está no formato que o painel grava, para o diff de cada salvamento mostrar só o que mudou', () => {
    const resultado = validarConteudo(doRepositorio);
    if (!resultado.ok) throw new Error(resultado.erros.join('\n'));
    expect(textoDoRepositorio).toBe(formatarConteudo(resultado.conteudo));
  });

  it('todo arquivo local citado (foto, CV, capas) existe em public/', () => {
    const caminhos = JSON.stringify(doRepositorio).match(/"\/uploads\/[^"]+"/g) ?? [];
    expect(caminhos.length).toBeGreaterThan(0);
    for (const c of caminhos) {
      const arquivo = join(raiz, 'public', JSON.parse(c));
      expect(existsSync(arquivo), `${c} não existe em public/`).toBe(true);
    }
  });

  it('conta a história do CV: back-end, a vaga que busca e a cidade (BL-69)', () => {
    const { perfil } = doRepositorio;
    expect(perfil.nome).toBe('Vinicius P.');
    expect(perfil.funcao).toBe('Desenvolvedor Back-End');
    expect(perfil.frase).toMatch(/back-end/);
    for (const t of ['Java', 'Spring Boot', 'Python', 'Docker']) expect(perfil.frase + perfil.bio, t).toContain(t);
    expect(perfil.bio).toMatch(/estágio ou (de )?desenvolvedor júnior/);
    expect(perfil.local).toBe('Brasília · DF');
    expect(perfil.sobre).toContain('Engenharia de Software no UDF');
    expect(perfil.sobre.split('\n\n')).toHaveLength(2);
  });

  it('trajetória e números saem do CV (BL-69)', () => {
    expect(
      doRepositorio.experiencias.map((e: { tipo: string; instituicao: string; inicio: string }) => [
        e.tipo,
        e.instituicao,
        e.inicio,
      ]),
    ).toEqual([
      ['trabalho', 'ANVISA', '2026-09'],
      ['trabalho', 'UDF Centro Universitário', '2026-05'],
      ['trabalho', 'Rede Unike', '2022-10'],
      ['trabalho', 'UnderShip', '2021-01'],
      ['educacao', 'UDF Centro Universitário', '2024-08'],
    ]);
    expect(doRepositorio.numeros).toEqual([
      { titulo: 'experiências', valor: '4' },
      { titulo: 'certificados', valor: '3' },
      { titulo: 'formatura prevista', valor: '2028' },
    ]);
    expect(doRepositorio.projetos).toHaveLength(4);
    expect(doRepositorio.habilidades.map((g: { grupo: string }) => g.grupo)).toEqual([
      'Back-end',
      'Dados e infra',
      'Engenharia',
      'Front-end',
      'Design',
    ]);
  });

  it('não afirma o que o CV não confirma: IESB, front-end como função, TCC e IA (BL-69)', () => {
    const texto = JSON.stringify(doRepositorio);
    for (const fora of ['IESB', 'Desenvolvedor Front-End', 'TCC', 'Agentes de IA']) {
      expect(texto, `"${fora}" não está no CV`).not.toContain(fora);
    }
  });
});

describe('validarConteudo', () => {
  it('aceita o conteúdo fictício dos testes', () => {
    expect(validarConteudo(conteudoFicticio)).toEqual({ ok: true, erros: [], conteudo: expect.any(Object) });
  });

  it('serviços saíram do conteúdo (ADR-008): um arquivo antigo ainda vale, e o campo é descartado', () => {
    const antigo = {
      ...structuredClone(conteudoFicticio),
      servicos: [{ titulo: 'Serviço antigo', descricao: 'Descrição.', itens: [] }],
      aparencia: { ...conteudoFicticio.aparencia, secoes: { ...conteudoFicticio.aparencia.secoes, servicos: true } },
    };
    const resultado = validarConteudo(antigo);
    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(resultado.conteudo).not.toHaveProperty('servicos');
    expect(resultado.conteudo.aparencia.secoes).not.toHaveProperty('servicos');
  });

  it.each([
    ['nome vazio', (c: typeof conteudoFicticio) => (c.perfil.nome = '   '), 'perfil.nome: o nome não pode ficar vazio'],
    [
      'link de projeto sem https',
      (c: typeof conteudoFicticio) => (c.projetos[0].link = 'http://exemplo.com'),
      'projetos.0.link: o link precisa começar com https://',
    ],
    [
      'link de rede social sem https',
      (c: typeof conteudoFicticio) => (c.links[0].url = 'exemplo.com'),
      'links.0.url: o link precisa começar com https://',
    ],
    [
      'categoria de projeto fora de web/design',
      (c: typeof conteudoFicticio) => ((c.projetos[0] as { categoria: string }).categoria = 'jogos'),
      'projetos.0.categoria: a categoria deve ser web ou design',
    ],
    [
      'capa fora de /uploads/ e sem https',
      (c: typeof conteudoFicticio) => (c.projetos[0].capa = 'C:\\fotos\\capa.jpg'),
      'projetos.0.capa: use um arquivo em /uploads/ ou um link https://',
    ],
    [
      'bio com mais de 280 caracteres',
      (c: typeof conteudoFicticio) => (c.perfil.bio = 'a'.repeat(281)),
      'perfil.bio: no máximo 280 caracteres',
    ],
    [
      'frase de destaque com mais de 120 caracteres',
      (c: typeof conteudoFicticio) => (c.perfil.frase = 'a'.repeat(121)),
      'perfil.frase: no máximo 120 caracteres',
    ],
    [
      'cidade com mais de 40 caracteres',
      (c: typeof conteudoFicticio) => (c.perfil.local = 'a'.repeat(41)),
      'perfil.local: no máximo 40 caracteres',
    ],
    [
      'número com mais de 6 caracteres (não cabe na caixa)',
      (c: typeof conteudoFicticio) => (c.numeros[0].valor = '1234567'),
      'numeros.0.valor: no máximo 6 caracteres',
    ],
    [
      'e-mail inválido',
      (c: typeof conteudoFicticio) => (c.perfil.contatos.email = 'sem-arroba'),
      'perfil.contatos.email: e-mail inválido',
    ],
    [
      'tema padrão desconhecido',
      (c: typeof conteudoFicticio) => ((c.aparencia as { temaPadrao: string }).temaPadrao = 'roxo'),
      'aparencia.temaPadrao: use claro, escuro ou sistema',
    ],
    [
      'descrição de projeto com mais de 90 caracteres (BL-65)',
      (c: typeof conteudoFicticio) => (c.projetos[0].descricao = 'a'.repeat(91)),
      'projetos.0.descricao: no máximo 90 caracteres',
    ],
    [
      'frente da Stack sem nome (BL-66)',
      (c: typeof conteudoFicticio) => (c.stack.frentes[0].nome = ' '),
      'stack.frentes.0.nome: o nome da frente não pode ficar vazio',
    ],
    [
      'frente da Stack sem capacidade (BL-66)',
      (c: typeof conteudoFicticio) => (c.stack.frentes[0].capacidades = []),
      'stack.frentes.0.capacidades: a frente precisa de uma capacidade',
    ],
    [
      'frente da Stack com mais de 4 capacidades (BL-66)',
      (c: typeof conteudoFicticio) =>
        (c.stack.frentes[0].capacidades = Array.from({ length: 5 }, (_, i) => ({ titulo: `T${i}`, texto: 'Texto.' }))),
      'stack.frentes.0.capacidades: no máximo 4 capacidades',
    ],
    [
      'capacidade sem título (BL-66)',
      (c: typeof conteudoFicticio) => (c.stack.frentes[0].capacidades[0].titulo = ''),
      'stack.frentes.0.capacidades.0.titulo: o título não pode ficar vazio',
    ],
    [
      'capacidade com texto de mais de 120 caracteres (BL-66)',
      (c: typeof conteudoFicticio) => (c.stack.frentes[0].capacidades[0].texto = 'a'.repeat(121)),
      'stack.frentes.0.capacidades.0.texto: no máximo 120 caracteres',
    ],
    [
      'curva com 3 checkpoints (BL-67)',
      (c: typeof conteudoFicticio) => c.aprendizado.checkpoints.pop(),
      'aprendizado.checkpoints: a curva tem 4 checkpoints: base, agora, em seguida e meta',
    ],
    [
      'checkpoint sem status (BL-67)',
      (c: typeof conteudoFicticio) => (c.aprendizado.checkpoints[0].status = ' '),
      'aprendizado.checkpoints.0.status: o status não pode ficar vazio',
    ],
    [
      'checkpoint com título de mais de 48 caracteres (BL-67)',
      (c: typeof conteudoFicticio) => (c.aprendizado.checkpoints[1].titulo = 'a'.repeat(49)),
      'aprendizado.checkpoints.1.titulo: no máximo 48 caracteres',
    ],
    [
      'checkpoint com texto de mais de 200 caracteres (BL-67)',
      (c: typeof conteudoFicticio) => (c.aprendizado.checkpoints[1].texto = 'a'.repeat(201)),
      'aprendizado.checkpoints.1.texto: no máximo 200 caracteres',
    ],
    [
      'checkpoint sem itens (BL-67)',
      (c: typeof conteudoFicticio) => (c.aprendizado.checkpoints[2].itens = []),
      'aprendizado.checkpoints.2.itens: o checkpoint precisa de um item',
    ],
    [
      'checkpoint com mais de 6 itens (BL-67)',
      (c: typeof conteudoFicticio) => (c.aprendizado.checkpoints[2].itens = Array.from({ length: 7 }, (_, i) => `Item ${i}`)),
      'aprendizado.checkpoints.2.itens: no máximo 6 itens',
    ],
    [
      'item de checkpoint com mais de 32 caracteres (BL-67)',
      (c: typeof conteudoFicticio) => (c.aprendizado.checkpoints[0].itens[0] = 'a'.repeat(33)),
      'aprendizado.checkpoints.0.itens.0: no máximo 32 caracteres',
    ],
    [
      'checkpoint sem próximo passo (BL-67)',
      (c: typeof conteudoFicticio) => (c.aprendizado.checkpoints[3].proximos = []),
      'aprendizado.checkpoints.3.proximos: o checkpoint precisa de um próximo passo',
    ],
    [
      'checkpoint com mais de 3 próximos passos (BL-67)',
      (c: typeof conteudoFicticio) => (c.aprendizado.checkpoints[3].proximos = ['A', 'B', 'C', 'D']),
      'aprendizado.checkpoints.3.proximos: no máximo 3 próximos passos',
    ],
    [
      'próximo passo com mais de 48 caracteres (BL-67)',
      (c: typeof conteudoFicticio) => (c.aprendizado.checkpoints[3].proximos[0] = 'a'.repeat(49)),
      'aprendizado.checkpoints.3.proximos.0: no máximo 48 caracteres',
    ],
    [
      'dois projetos com o mesmo id',
      (c: typeof conteudoFicticio) => (c.projetos[1].id = c.projetos[0].id),
      'projetos: id repetido: "projeto-a"',
    ],
  ])('recusa %s com mensagem clara', (_caso, alterar, mensagem) => {
    const resultado = validarConteudo(com(alterar));
    expect(resultado.ok).toBe(false);
    expect(resultado.erros).toContain(mensagem);
  });

  it('recusa o que não é objeto, sem lançar exceção', () => {
    const resultado = validarConteudo('não é conteúdo');
    expect(resultado.ok).toBe(false);
    expect(resultado.erros.length).toBeGreaterThan(0);
  });
});

describe('experiências: início ordenável (BL-13)', () => {
  it.each([
    ['ano e mês', '2021-10'],
    ['só o ano', '2022'],
  ])('aceita início com %s', (_, inicio) => {
    const copia = com((c) => (c.experiencias[0].inicio = inicio));
    expect(validarConteudo(copia).ok).toBe(true);
  });

  it.each([
    ['formato brasileiro (mês/ano)', '10/2021'],
    ['mês que não existe', '2021-13'],
    ['texto livre', 'atual'],
    ['vazio', ''],
  ])('recusa início com %s', (_, inicio) => {
    const resultado = validarConteudo(com((c) => (c.experiencias[0].inicio = inicio)));
    expect(resultado.ok).toBe(false);
    expect(resultado.erros.some((e) => e.startsWith('experiencias.0.inicio:'))).toBe(true);
  });

  it('descrição de projeto é opcional e aceita até 90 caracteres (BL-65)', () => {
    expect(validarConteudo(com((c) => delete c.projetos[0].descricao)).ok).toBe(true);
    expect(validarConteudo(com((c) => (c.projetos[0].descricao = 'a'.repeat(90)))).ok).toBe(true);
  });

  it('o portfolio.json do repositório tem descrição em todo projeto visível (BL-65)', () => {
    const resultado = validarConteudo(JSON.parse(textoDoRepositorio));
    if (!resultado.ok) throw new Error(resultado.erros.join('\n'));
    for (const p of resultado.conteudo.projetos.filter((p) => p.visivel)) expect(p.descricao, p.id).toBeTruthy();
  });

  it('o portfolio.json do repositório liga cada frente da Stack a um grupo de habilidades, com 4 capacidades (BL-66)', () => {
    const resultado = validarConteudo(JSON.parse(textoDoRepositorio));
    if (!resultado.ok) throw new Error(resultado.erros.join('\n'));
    const grupos = resultado.conteudo.habilidades.map((h) => h.grupo);
    expect(resultado.conteudo.stack.frentes.length).toBeGreaterThan(0);
    for (const f of resultado.conteudo.stack.frentes) {
      expect(grupos, f.nome).toContain(f.grupo);
      expect(f.capacidades, f.nome).toHaveLength(4);
    }
  });

  it('o portfolio.json do repositório tem os 4 checkpoints da curva e liga a seção Agora (BL-67)', () => {
    const resultado = validarConteudo(JSON.parse(textoDoRepositorio));
    if (!resultado.ok) throw new Error(resultado.erros.join('\n'));
    expect(resultado.conteudo.aprendizado.checkpoints).toHaveLength(4);
    expect(resultado.conteudo.aparencia.secoes.aprendizado).toBe(true);
  });

  it('o portfolio.json do repositório tem início em toda experiência', () => {
    for (const e of doRepositorio.experiencias) {
      expect(typeof e.inicio, `${e.cargo} sem início`).toBe('string');
    }
  });
});
