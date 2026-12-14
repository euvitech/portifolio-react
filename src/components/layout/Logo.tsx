/** Logo @euvitech: círculo com quatro arcos, em linha, na cor de destaque. */
const Logo = ({ tamanho = 34, traco = 4 }: { tamanho?: number; traco?: number }) => (
    <svg width={tamanho} height={tamanho} viewBox="-4 -4 108 108" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth={traco} strokeLinecap="round">
            <circle cx="50" cy="50" r="47.5" />
            <path d="M0 2.5A47.5 47.5 0 0 1 0 97.5M100 2.5A47.5 47.5 0 0 0 100 97.5M2.5 0A47.5 47.5 0 0 0 97.5 0M2.5 100A47.5 47.5 0 0 1 97.5 100" />
        </g>
    </svg>
);

export default Logo;
