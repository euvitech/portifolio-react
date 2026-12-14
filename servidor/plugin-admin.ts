import type { Plugin } from 'vite';
import { criarApiAdmin } from './api-admin.ts';

/**
 * Plugin do modo admin (BL-16, ADR-003). Só existe no servidor de desenvolvimento com
 * `--mode admin` (`npm run admin`); em `vite build`, de qualquer modo, ele nem é aplicado.
 */
export function pluginAdmin(): Plugin {
  return {
    name: 'portfolio-admin',
    apply: (_config, { command, mode }) => command === 'serve' && mode === 'admin',
    // O CORS padrão do Vite libera o preflight de qualquer origem local (outra porta, outro app)
    // e roda antes da API. Sem ele, o navegador barra outra página antes de a chamada chegar aqui.
    config: () => ({ server: { cors: false } }),
    configureServer(servidor) {
      servidor.middlewares.use(criarApiAdmin({ raiz: servidor.config.root }));
    },
  };
}
