import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import "./App.css";
import App from "./App";
import { aplicarTema, temaGuardado } from "./components/layout/tema";

// Aplica a escolha guardada antes de montar, para não piscar o tema claro.
const guardado = temaGuardado();
if (guardado) aplicarTema(guardado);

const raiz = document.getElementById("root");
if (!raiz) throw new Error("Elemento #root não encontrado no index.html");

ReactDOM.createRoot(raiz).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
