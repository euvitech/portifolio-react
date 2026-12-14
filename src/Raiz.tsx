import { useEffect } from 'react';
import App from './App';
import { useConteudo } from './content/conteudo';

/*
 * O site tem uma página só (BL-15). Qualquer outro endereço mostra a página "não encontrada".
 * Na Vercel, endereço inexistente recebe dist/404.html (cópia do index.html, ver vite.config.ts)
 * com status 404; este componente é o que aparece nela. Inclusive em /admin: o painel não é
 * publicado (ADR-003).
 */

export function ehRotaDoSite(caminho: string): boolean {
  return caminho === '' || caminho === '/' || caminho === '/index.html';
}

export default function Raiz({ caminho }: { caminho: string }) {
  return ehRotaDoSite(caminho) ? <App /> : <NaoEncontrada caminho={caminho} />;
}

function NaoEncontrada({ caminho }: { caminho: string }) {
  const { perfil } = useConteudo();

  useEffect(() => {
    const anterior = document.title;
    document.title = `Página não encontrada · ${perfil.nome}`;
    return () => {
      document.title = anterior;
    };
  }, [perfil.nome]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-fundo px-21 py-55 font-texto text-texto">
      <div className="flex max-w-xl flex-col items-start gap-21">
        <p className="font-titulo text-corpo uppercase tracking-widest text-destaque">Erro 404</p>
        <h1 className="font-texto text-titulo font-medium">Página não encontrada</h1>
        <p className="text-apoio">
          O endereço <code className="break-all font-titulo text-texto">{caminho}</code> não existe neste site.
        </p>
        <a
          href="/"
          className="inline-flex min-h-alvo items-center rounded-full bg-destaque px-21 font-titulo text-corpo uppercase tracking-wider text-sobre-destaque"
        >
          Voltar ao início
        </a>
      </div>
    </main>
  );
}
