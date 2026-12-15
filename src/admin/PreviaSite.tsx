import type { MouseEvent, ReactNode } from 'react';
import { ConteudoProvider } from '../content/conteudo';
import type { Conteudo } from '../content/schema';
import { aparelhoEscuro } from '../components/layout/tema';

/**
 * Prévia ao vivo: as seções de verdade do site, lendo o rascunho em vez do arquivo salvo,
 * no tema padrão do conteúdo. Links da prévia não navegam (sairiam do painel sem salvar).
 */
export default function PreviaSite({ conteudo, children }: { conteudo: Conteudo; children: ReactNode }) {
  const { temaPadrao } = conteudo.aparencia;
  const tema = temaPadrao === 'sistema' ? (aparelhoEscuro() ? 'escuro' : 'claro') : temaPadrao;
  const naoNavegar = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('a')) e.preventDefault();
  };

  return (
    <section
      aria-label="Prévia do site"
      className="overflow-hidden rounded-md border border-linha lg:sticky lg:top-21 lg:self-start"
    >
      <p className="border-b border-linha bg-superficie px-13 py-8 font-titulo text-nota uppercase tracking-wider text-apoio">
        Prévia no tema {tema}
      </p>
      <div data-tema={tema} onClickCapture={naoNavegar} className="max-h-[80vh] overflow-auto bg-fundo text-texto">
        <ConteudoProvider conteudo={conteudo}>{children}</ConteudoProvider>
      </div>
    </section>
  );
}
