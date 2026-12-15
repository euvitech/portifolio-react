import { z } from 'zod';

// Sem JIT: o zod não testa Function(""), e a CSP do site (sem 'unsafe-eval') não acusa violação (BL-23).
z.config({ jitless: true });

/*
 * Schema do conteúdo do portfólio (ADR-002). O site, o painel (BL-16 em diante) e os testes
 * usam este mesmo schema; campo novo entra aqui primeiro, com teste.
 */

const texto = (campo: string) => z.string().trim().min(1, `${campo} não pode ficar vazio`);

const https = z
  .string()
  .trim()
  .regex(/^https:\/\/\S+$/, 'o link precisa começar com https://');

/** Arquivo salvo pelo painel em public/uploads/ ou imagem externa em https. */
const arquivo = z
  .string()
  .trim()
  .regex(/^(\/uploads\/[\w./-]+|https:\/\/\S+)$/, 'use um arquivo em /uploads/ ou um link https://')
  .refine((c) => !c.includes('..'), 'o caminho não pode subir de pasta (..)');

const perfil = z.object({
  nome: texto('o nome'),
  funcao: texto('a função'),
  frase: texto('a frase de destaque').max(120, 'no máximo 120 caracteres'),
  bio: texto('a bio').max(280, 'no máximo 280 caracteres'),
  local: texto('a cidade').max(40, 'no máximo 40 caracteres'),
  sobre: texto('o texto sobre').max(600, 'no máximo 600 caracteres'),
  foto: arquivo,
  fotoSobre: arquivo,
  cv: arquivo,
  contatos: z.object({
    telefone: texto('o telefone'),
    whatsapp: https,
    email: z.email('e-mail inválido'),
    instagram: z.object({ usuario: texto('o usuário'), url: https }),
  }),
});

const link = z.object({
  rede: z.enum(['github', 'linkedin', 'instagram', 'behance', 'dribbble', 'youtube', 'site'], {
    error: 'rede desconhecida',
  }),
  url: https,
});

const projeto = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'o id deve ter só letras minúsculas, números e hífens'),
  titulo: texto('o título'),
  // Uma linha no card do carrossel (BL-65); opcional para o painel criar projeto sem ela.
  descricao: z.string().trim().max(90, 'no máximo 90 caracteres').optional(),
  categoria: z.enum(['web', 'design'], { error: 'a categoria deve ser web ou design' }),
  link: https,
  capa: arquivo,
  visivel: z.boolean(),
  ordem: z.int('a ordem deve ser um número inteiro').nonnegative('a ordem não pode ser negativa'),
});

/** Ano (AAAA) ou ano e mês (AAAA-MM). Ordena como texto, então a lista sai em ordem de data. */
const inicio = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'o início deve ser AAAA ou AAAA-MM, como 2021-10');

const experiencia = z.object({
  tipo: z.enum(['trabalho', 'educacao'], { error: 'o tipo deve ser trabalho ou educacao' }),
  cargo: texto('o cargo ou curso'),
  instituicao: texto('a empresa ou instituição'),
  // Texto que o site mostra (ex.: "10/2021 - 08/2022"); a ordem vem de `inicio`.
  periodo: texto('o período'),
  inicio,
});

const capacidade = z.object({
  titulo: texto('o título').max(40, 'no máximo 40 caracteres'),
  texto: texto('o texto').max(120, 'no máximo 120 caracteres'),
});

/**
 * Frente da seção Stack (BL-66): o nome vira a aba, e o grupo de `habilidades` com o mesmo nome
 * tem as tecnologias destacadas no radar. Grupo que não existe só não destaca nada: o painel pode
 * renomear um grupo sem travar o salvamento.
 */
const frente = z.object({
  nome: texto('o nome da frente').max(24, 'no máximo 24 caracteres'),
  grupo: texto('o grupo de habilidades'),
  capacidades: z.array(capacidade).min(1, 'a frente precisa de uma capacidade').max(4, 'no máximo 4 capacidades'),
});

/**
 * Checkpoint da curva "Em treinamento" (BL-67). A posição na lista é a etapa: 0 Base, 1 Agora,
 * 2 Em seguida e 3 Meta. O status vira a etiqueta do card e a linha de log.
 */
const checkpoint = z.object({
  status: texto('o status').max(24, 'no máximo 24 caracteres'),
  titulo: texto('o título').max(48, 'no máximo 48 caracteres'),
  texto: texto('o texto').max(200, 'no máximo 200 caracteres'),
  itens: z
    .array(texto('o item').max(32, 'no máximo 32 caracteres'))
    .min(1, 'o checkpoint precisa de um item')
    .max(6, 'no máximo 6 itens'),
  proximos: z
    .array(texto('o próximo passo').max(48, 'no máximo 48 caracteres'))
    .min(1, 'o checkpoint precisa de um próximo passo')
    .max(3, 'no máximo 3 próximos passos'),
});

const habilidade = z.object({
  grupo: texto('o nome do grupo'),
  itens: z.array(z.object({ nome: texto('o nome'), nivel: texto('o nível') })).min(1, 'o grupo precisa de uma habilidade'),
});

// Na ordem da página (BL-54). Serviços saiu do site e do conteúdo (ADR-008); um arquivo antigo
// com "servicos" ainda passa, e o campo é descartado.
export const SECOES = ['projetos', 'sobre', 'habilidades', 'aprendizado', 'trajetoria', 'contato'] as const;

const aparencia = z.object({
  temaPadrao: z.enum(['claro', 'escuro', 'sistema'], { error: 'use claro, escuro ou sistema' }),
  secoes: z.object(Object.fromEntries(SECOES.map((s) => [s, z.boolean()])) as Record<(typeof SECOES)[number], z.ZodBoolean>),
  animacaoLogo: z.boolean(),
  barraDeComando: z.boolean(),
});

const semRepetir = <T extends { id: string }>(itens: T[], ctx: z.RefinementCtx) => {
  const vistos = new Set<string>();
  for (const { id } of itens) {
    if (vistos.has(id)) ctx.addIssue({ code: 'custom', message: `id repetido: "${id}"` });
    vistos.add(id);
  }
};

export const conteudoSchema = z.object({
  perfil,
  links: z.array(link),
  numeros: z.array(
    z.object({
      titulo: texto('o rótulo').max(24, 'no máximo 24 caracteres'),
      valor: texto('o valor').max(6, 'no máximo 6 caracteres'),
    }),
  ),
  projetos: z.array(projeto).superRefine(semRepetir),
  experiencias: z.array(experiencia),
  habilidades: z.array(habilidade),
  stack: z.object({ frentes: z.array(frente) }),
  aprendizado: z.object({
    checkpoints: z.array(checkpoint).length(4, 'a curva tem 4 checkpoints: base, agora, em seguida e meta'),
  }),
  aparencia,
});

export type Conteudo = z.infer<typeof conteudoSchema>;
export type Projeto = Conteudo['projetos'][number];

export type ResultadoValidacao =
  { ok: true; erros: []; conteudo: Conteudo } | { ok: false; erros: string[]; conteudo?: undefined };

/** Texto do portfolio.json como o painel grava: 2 espaços e quebra de linha no fim. */
export function formatarConteudo(conteudo: Conteudo): string {
  return `${JSON.stringify(conteudo, null, 2)}\n`;
}

/** Valida qualquer valor e devolve as mensagens como "caminho.do.campo: motivo". */
export function validarConteudo(dados: unknown): ResultadoValidacao {
  const resultado = conteudoSchema.safeParse(dados);
  if (resultado.success) return { ok: true, erros: [], conteudo: resultado.data };
  const erros = resultado.error.issues.map((i) => `${i.path.length ? i.path.join('.') : 'conteúdo'}: ${i.message}`);
  return { ok: false, erros };
}
