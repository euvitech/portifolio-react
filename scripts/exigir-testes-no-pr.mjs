#!/usr/bin/env node
// exigir-testes-no-pr.mjs (BL-04)
//
// Falha se o PR muda código (src/**/*.ts(x) e servidor/**/*.ts, fora de testes) sem mudar nenhum teste.
// Olha o PR inteiro: tudo desde que a branch saiu da base.
//
// Exceção: rótulo `sem-teste-justificado`, para mudança que não altera comportamento
// (comentário, renomear, mover arquivo). Explique o motivo na descrição do PR.
//
// Uso no CI:
//   node scripts/exigir-testes-no-pr.mjs --base origin/main --rotulos "a,b"

import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const ROTULO_EXCECAO = "sem-teste-justificado";

const TESTE = [/\.test\.(ts|tsx|mjs|js)$/, /^src\/test\//];
const CODIGO = [/^src\/.+\.(ts|tsx)$/, /^servidor\/.+\.ts$/];
const IGNORADOS = [/\.d\.ts$/];

/** @param {string} caminho */
export function eTeste(caminho) {
  return TESTE.some((p) => p.test(caminho));
}

/** @param {string} caminho */
export function eCodigo(caminho) {
  if (eTeste(caminho) || IGNORADOS.some((p) => p.test(caminho))) return false;
  return CODIGO.some((p) => p.test(caminho));
}

/**
 * @param {string[]} arquivos arquivos mudados no PR
 * @param {string[]} rotulos rótulos do PR
 * @returns {{ ok: boolean, codigo: string[], testes: string[], mensagem: string }}
 */
export function avaliar(arquivos, rotulos) {
  const codigo = arquivos.filter(eCodigo);
  const testes = arquivos.filter(eTeste);
  if (codigo.length === 0) {
    return { ok: true, codigo, testes, mensagem: "O PR não muda código do site." };
  }
  if (testes.length > 0) {
    return { ok: true, codigo, testes, mensagem: `Código e teste mudaram (${testes.length} arquivo(s) de teste).` };
  }
  if (rotulos.includes(ROTULO_EXCECAO)) {
    return { ok: true, codigo, testes, mensagem: `Sem teste, com o rótulo ${ROTULO_EXCECAO}: justifique na descrição do PR.` };
  }
  return {
    ok: false,
    codigo,
    testes,
    mensagem:
      "O PR muda código sem mudar teste:\n" +
      codigo.map((c) => `  - ${c}`).join("\n") +
      `\nEscreva o teste primeiro (TDD). Se a mudança não altera comportamento, use o rótulo ${ROTULO_EXCECAO}.`,
  };
}

/** @param {string[]} argv */
function lerArgs(argv) {
  const args = { base: "origin/main", rotulos: "" };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--base") args.base = argv[++i] ?? args.base;
    else if (argv[i] === "--rotulos") args.rotulos = argv[++i] ?? "";
  }
  return args;
}

function principal() {
  const { base, rotulos } = lerArgs(process.argv.slice(2));
  const saida = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" });
  const arquivos = saida.split("\n").map((l) => l.trim()).filter(Boolean);
  const lista = rotulos.split(",").map((r) => r.trim()).filter(Boolean);
  const r = avaliar(arquivos, lista);
  console.log(r.mensagem);
  process.exit(r.ok ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) principal();
