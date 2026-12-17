import { describe, expect, it } from 'vitest';

import { formatarCentavos } from './dinheiro';

describe('formatarCentavos', () => {
  it('formata centavos em reais no padrão brasileiro', () => {
    expect(formatarCentavos(123456)).toBe('R$\u00a01.234,56');
  });

  it('recusa valores que não são centavos inteiros', () => {
    expect(() => formatarCentavos(10.5)).toThrow('inteiro');
  });
});
