import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import "./App.css";
import Raiz from "./Raiz";
import { aplicarTema, temaGuardado } from "./components/layout/tema";

// Aplica a escolha guardada antes de montar, para não piscar o tema claro.
const guardado = temaGuardado();
if (guardado) aplicarTema(guardado);

const raiz = document.getElementById("root");
if (!raiz) throw new Error("Elemento #root não encontrado no index.html");

// O painel só existe em `npm run admin` (ADR-003). No build de produção MODE é "production",
// a condição vira falsa e o Vite descarta o import: o código do painel não entra em dist/
// (scripts/verificar-build-vercel.sh confere).
if (import.meta.env.MODE === "admin" && window.location.pathname.startsWith("/admin")) {
  import("./admin/montar").then(({ montarPainel }) => montarPainel(raiz));
} else {
  ReactDOM.createRoot(raiz).render(
    <React.StrictMode>
      <Raiz caminho={window.location.pathname} />
    </React.StrictMode>,
  );
}
