import React from 'react';
import ReactDOM from 'react-dom/client';
import Painel from './Painel';

/** Monta o painel no lugar do site. Só é importado pelo main.tsx no modo admin. */
export function montarPainel(raiz: HTMLElement) {
  document.title = 'Painel do portfólio';
  ReactDOM.createRoot(raiz).render(
    <React.StrictMode>
      <Painel />
    </React.StrictMode>,
  );
}
