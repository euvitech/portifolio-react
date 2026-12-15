/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { copyFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import { pluginAdmin } from "./servidor/plugin-admin.ts";
import { pluginConteudoValido } from "./servidor/conteudo-no-build.ts";

/**
 * A Vercel responde com dist/404.html (status 404) a endereço que não existe, inclusive /admin.
 * É o próprio site: src/Raiz.tsx vê que o caminho não é o início e mostra "Página não encontrada" (BL-15).
 */
function pagina404(): Plugin {
  let saida = "dist";
  return {
    name: "portfolio:pagina-404",
    apply: "build",
    configResolved(config) {
      saida = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      await copyFile(join(saida, "index.html"), join(saida, "404.html"));
    },
  };
}

/**
 * Pré-carrega a foto e as fontes do início (BL-24). Os nomes têm hash do build, então o link é posto
 * no index.html depois que o Vite gera os arquivos. Só a Inter 400 latina, a do texto corrido: medido no
 * Lighthouse, mais fontes no preload disputam banda com a foto e atrasam a primeira pintura.
 */
export const FONTES_DO_INICIO = ["inter-latin-400-normal"];

function precarregarInicio(): Plugin {
  return {
    name: "portfolio:precarregar-inicio",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, contexto) {
        const arquivos = Object.keys(contexto.bundle ?? {}).filter((f) => f.endsWith(".woff2"));
        // A foto do início é o maior elemento da primeira tela (LCP); sem isto, só é pedida depois do JS.
        const conteudo = JSON.parse(readFileSync(resolve(import.meta.dirname, "src/content/portfolio.json"), "utf8")) as {
          perfil: { foto: string };
        };
        const foto = {
          tag: "link",
          attrs: { rel: "preload", href: conteudo.perfil.foto, as: "image", fetchpriority: "high" },
          injectTo: "head-prepend" as const,
        };
        return [foto, ...FONTES_DO_INICIO.flatMap((nome) => {
          const arquivo = arquivos.find((f) => f.includes(`${nome}-`));
          if (!arquivo) throw new Error(`precarregarInicio: o build não gerou a fonte ${nome}`);
          return [
            {
              tag: "link",
              attrs: { rel: "preload", href: `/${arquivo}`, as: "font", type: "font/woff2", crossorigin: "" },
              injectTo: "head-prepend" as const,
            },
          ];
        })];
      },
    },
  };
}

/**
 * Os cabeçalhos de segurança do vercel.json (BL-23), para o `vite preview` responder igual à Vercel:
 * assim `scripts/verificar-cabecalhos.sh --local` prova no CI que a CSP não quebra o site.
 */
function cabecalhosDaVercel(): Record<string, string> {
  const vercel = JSON.parse(readFileSync(resolve(import.meta.dirname, "vercel.json"), "utf8")) as {
    headers?: { source: string; headers: { key: string; value: string }[] }[];
  };
  const todas = vercel.headers?.find((r) => r.source === "/(.*)");
  return Object.fromEntries((todas?.headers ?? []).map((h) => [h.key, h.value]));
}

export default defineConfig({
  // pluginAdmin() só se aplica em `vite --mode admin` (servidor local); nunca no build.
  plugins: [react(), tailwindcss(), pluginAdmin(), pluginConteudoValido(), precarregarInicio(), pagina404()],
  // O EmailJS já está configurado na Vercel com variáveis REACT_APP_ (herança do CRA).
  envPrefix: ["VITE_", "REACT_APP_"],
  // O CV em PDF é importado como arquivo estático.
  assetsInclude: ["**/*.pdf"],
  preview: { headers: cabecalhosDaVercel() },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}", "servidor/**/*.ts", "scripts/**/*.mjs"],
      exclude: [
        "**/*.test.*",
        "src/test/**",
        "**/*.d.ts",
        "src/main.tsx",
        "src/admin/montar.tsx",
        // Rodam no Chromium (verificar-responsivo.sh e verificar-site-publicado.sh), não no Vitest.
        "scripts/verificar-responsivo.mjs",
        "scripts/verificar-site-publicado.mjs",
        "scripts/verificar-cabecalhos.mjs",
        "scripts/verificar-acessibilidade.mjs",
        "scripts/verificar-desempenho.mjs",
      ],
      // Piso medido na BL-04, arredondado para baixo. Só sobe; nunca baixe para fazer o CI passar.
      thresholds: { statements: 91, branches: 83, functions: 92, lines: 93 },
    },
  },
});
