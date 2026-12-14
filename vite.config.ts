/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { pluginAdmin } from "./servidor/plugin-admin.ts";

export default defineConfig({
  // pluginAdmin() só se aplica em `vite --mode admin` (servidor local); nunca no build.
  plugins: [react(), tailwindcss(), pluginAdmin()],
  // O EmailJS já está configurado na Vercel com variáveis REACT_APP_ (herança do CRA).
  envPrefix: ["VITE_", "REACT_APP_"],
  // O CV em PDF é importado como arquivo estático.
  assetsInclude: ["**/*.pdf"],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}", "servidor/**/*.ts", "scripts/**/*.mjs"],
      exclude: ["**/*.test.*", "src/test/**", "**/*.d.ts", "src/main.tsx", "src/admin/montar.tsx"],
      // Piso medido na BL-04, arredondado para baixo. Só sobe; nunca baixe para fazer o CI passar.
      thresholds: { statements: 91, branches: 83, functions: 92, lines: 93 },
    },
  },
});
