import { describe, expect, it } from "vitest";
import { avaliar, eCodigo, eTeste } from "./exigir-testes-no-pr.mjs";

describe("exigir-testes-no-pr (BL-04)", () => {
  it("classifica código e teste", () => {
    expect(eCodigo("src/components/work/Works.tsx")).toBe(true);
    expect(eCodigo("src/main.tsx")).toBe(true);
    expect(eCodigo("src/App.test.tsx")).toBe(false);
    expect(eCodigo("src/test/setup.ts")).toBe(false);
    expect(eCodigo("src/vite-env.d.ts")).toBe(false);
    expect(eCodigo("README.md")).toBe(false);
    // A API do painel (BL-16) também é código e precisa de teste.
    expect(eCodigo("servidor/api-admin.ts")).toBe(true);
    expect(eCodigo("servidor/api-admin.test.ts")).toBe(false);
    expect(eTeste("src/App.test.tsx")).toBe(true);
    expect(eTeste("scripts/exigir-testes-no-pr.test.ts")).toBe(true);
    expect(eTeste("src/test/setup.ts")).toBe(true);
    expect(eTeste("src/App.tsx")).toBe(false);
  });

  it("passa quando o PR muda código e teste", () => {
    const r = avaliar(["src/components/work/Works.tsx", "src/components/work/Works.test.tsx"], []);
    expect(r.ok).toBe(true);
  });

  it("falha quando o PR muda código sem mudar teste", () => {
    const r = avaliar(["src/components/work/Works.tsx", "README.md"], []);
    expect(r.ok).toBe(false);
    expect(r.codigo).toEqual(["src/components/work/Works.tsx"]);
    expect(r.mensagem).toMatch(/sem-teste-justificado/);
  });

  it("aceita código sem teste com o rótulo sem-teste-justificado", () => {
    const r = avaliar(["src/components/work/Works.tsx"], ["tipo: feature", "sem-teste-justificado"]);
    expect(r.ok).toBe(true);
  });

  it("passa quando o PR não muda código (só docs ou config)", () => {
    expect(avaliar(["README.md", ".github/workflows/ci.yml"], []).ok).toBe(true);
    expect(avaliar([], []).ok).toBe(true);
  });
});
