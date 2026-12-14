// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import type { ConfigEnv, ViteDevServer } from 'vite';
import { pluginAdmin } from './plugin-admin';

/* O plugin só existe no `vite --mode admin` (dev server). No build, em nenhum modo. */

const ambiente = (command: ConfigEnv['command'], mode: string): ConfigEnv => ({ command, mode, isPreview: false });

describe('pluginAdmin', () => {
  it('só se aplica ao servidor de desenvolvimento em modo admin', () => {
    const { apply } = pluginAdmin();
    expect(typeof apply).toBe('function');
    const aplica = apply as (c: object, e: ConfigEnv) => boolean;
    expect(aplica({}, ambiente('serve', 'admin'))).toBe(true);
    expect(aplica({}, ambiente('serve', 'development'))).toBe(false);
    expect(aplica({}, ambiente('build', 'admin'))).toBe(false);
    expect(aplica({}, ambiente('build', 'production'))).toBe(false);
  });

  it('desliga o CORS do Vite no modo admin, para outra página local não passar do preflight', () => {
    const { config } = pluginAdmin();
    const resultado = (config as () => { server?: { cors?: unknown } })();
    expect(resultado.server?.cors).toBe(false);
  });

  it('pendura a API no servidor do Vite, na raiz do projeto', () => {
    const use = vi.fn();
    const servidor = { config: { root: '/tmp/projeto-ficticio' }, middlewares: { use } } as unknown as ViteDevServer;
    const { configureServer } = pluginAdmin();
    (configureServer as (s: ViteDevServer) => void)(servidor);
    expect(use).toHaveBeenCalledTimes(1);
    expect(typeof use.mock.calls[0][0]).toBe('function');
  });
});
