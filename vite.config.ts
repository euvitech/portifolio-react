/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // O EmailJS já está configurado na Vercel com variáveis REACT_APP_ (herança do CRA).
  envPrefix: ["VITE_", "REACT_APP_"],
  // O CV em PDF é importado como arquivo estático.
  assetsInclude: ["**/*.pdf"],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
  },
});
