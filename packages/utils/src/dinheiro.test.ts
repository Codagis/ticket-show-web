import { describe, expect, it } from 'vitest';

import { formatarCentavos, lerReais } from './index';

describe('formatarCentavos', () => {
  it.each([
    [123456, 'R$\u00a01.234,56'],
    [0, 'R$\u00a00,00'],
    [5, 'R$\u00a00,05'],
    [-4525, '-R$\u00a045,25'],
  ])('formata %i centavos como %s', (centavos, esperado) => {
    expect(formatarCentavos(centavos)).toBe(esperado);
  });

  it('recusa valores que não são centavos inteiros', () => {
    expect(() => formatarCentavos(10.5)).toThrow('inteiro');
  });
});

describe('lerReais', () => {
  it.each([
    ['R$ 1.234,56', 123456],
    ['R$\u00a045,25', 4525],
    ['1234,5', 123450],
    ['1.234', 123400],
    ['12', 1200],
    ['0,07', 7],
    [' r$ 10 ', 1000],
  ])('lê %s como %i centavos', (texto, esperado) => {
    expect(lerReais(texto)).toBe(esperado);
  });

  it('volta ao mesmo valor depois de formatar', () => {
    expect(lerReais(formatarCentavos(987654321))).toBe(987654321);
  });

  it.each(['', 'R$', '12,345', '1.23,00', '12.5', '-5,00', 'dez reais', '1,2,3'])('recusa %s', (texto) => {
    expect(() => lerReais(texto)).toThrow('Valor em reais inválido.');
  });

  it('recusa valor acima do inteiro seguro', () => {
    expect(() => lerReais('999999999999999999')).toThrow('grande demais');
  });
});
