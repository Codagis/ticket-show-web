import { describe, expect, it } from 'vitest';

import { gerarSlug, normalizarTexto } from './index';

describe('normalizarTexto', () => {
  it('tira acentos, junta espaços e põe em minúsculas', () => {
    expect(normalizarTexto('  São   João  da Barra ')).toBe('sao joao da barra');
    expect(normalizarTexto('AÇAÍ Ñandu Über')).toBe('acai nandu uber');
  });
});

describe('gerarSlug', () => {
  it.each([
    ['Festival de Verão 2027!', 'festival-de-verao-2027'],
    ['  Rock & Pop — Edição Especial  ', 'rock-pop-edicao-especial'],
    ['---', ''],
    ['Teatro: "O Auto da Compadecida"', 'teatro-o-auto-da-compadecida'],
  ])('%s vira %s', (valor, esperado) => {
    expect(gerarSlug(valor)).toBe(esperado);
  });
});
