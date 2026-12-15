import { SVGS, type Caminho, type NomeDoIcone } from './svgs';

/**
 * Ícone decorativo em SVG (BL-24), do tamanho da letra e na cor do texto. O nome é o da classe
 * antiga da fonte (ex.: "uil-github-alt"); scripts/gerar-icones.mjs traz o desenho para svgs.ts.
 * Quem precisa de nome acessível é o botão ou link em volta, não o ícone.
 */
export default function Icone({ nome, className }: { nome: NomeDoIcone; className?: string }) {
  const caminhos: Caminho[] = SVGS[nome];
  return (
    <svg
      className={className ? `icone ${className}` : 'icone'}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {caminhos.map((c) => (
        <path key={c.d} d={c.d} fillRule={c.fillRule} clipRule={c.clipRule} />
      ))}
    </svg>
  );
}
