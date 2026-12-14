import { afterEach, describe, expect, it } from 'vitest';
import { aplicarTema, guardarTema, temaGuardado, temaInicial } from './tema';

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.tema;
});

describe('temaInicial', () => {
  it.each([
    [null, 'claro', true, 'claro'],
    [null, 'escuro', false, 'escuro'],
    [null, 'sistema', true, 'escuro'],
    [null, 'sistema', false, 'claro'],
    ['escuro', 'claro', false, 'escuro'],
    ['claro', 'escuro', true, 'claro'],
    ['roxo', 'escuro', false, 'escuro'],
  ] as const)('guardado %s, padrão %s, aparelho escuro %s → %s', (guardado, padrao, aparelhoEscuro, esperado) => {
    expect(temaInicial(guardado, padrao, aparelhoEscuro)).toBe(esperado);
  });
});

describe('guardar e aplicar', () => {
  it('guarda a escolha no navegador e lê de volta', () => {
    expect(temaGuardado()).toBeNull();
    guardarTema('escuro');
    expect(localStorage.getItem('tema')).toBe('escuro');
    expect(temaGuardado()).toBe('escuro');
  });

  it('ignora valor estranho guardado', () => {
    localStorage.setItem('tema', '<script>');
    expect(temaGuardado()).toBeNull();
  });

  it('aplica no data-tema do <html>', () => {
    aplicarTema('escuro');
    expect(document.documentElement.dataset.tema).toBe('escuro');
  });
});
