import { describe, expect, it } from 'vitest';

import { FUSO_PADRAO, deCampoDataHora, formatarData, paraCampoDataHora } from './index';

const SHOW = '2026-12-20T00:00:00Z';

describe('formatarData', () => {
  it('mostra no fuso do evento, por padrão o de São Paulo', () => {
    expect(FUSO_PADRAO).toBe('America/Sao_Paulo');
    expect(formatarData(SHOW)).toBe('19/12/2026 às 21:00');
    expect(formatarData(SHOW, 'dataHora', 'America/Manaus')).toBe('19/12/2026 às 20:00');
    expect(formatarData(SHOW, 'dataHora', 'America/Noronha')).toBe('19/12/2026 às 22:00');
  });

  it.each([
    ['data', '19/12/2026'],
    ['hora', '21:00'],
    ['diaMes', '19/12'],
    ['curto', 'Sáb, 19/12 · 21h00'],
    ['porExtenso', 'Sábado, 19 de dezembro de 2026 · 21:00'],
  ] as const)('formato %s', (formato, esperado) => {
    expect(formatarData(new Date(SHOW), formato)).toBe(esperado);
  });

  it('usa o dia da semana do fuso do evento', () => {
    expect(formatarData('2026-12-21T02:30:00Z', 'curto')).toBe('Dom, 20/12 · 23h30');
    expect(formatarData('2026-12-21T02:30:00Z', 'curto', 'Europe/Lisbon')).toBe('Seg, 21/12 · 02h30');
  });

  it('recusa data inválida', () => {
    expect(() => formatarData('ontem')).toThrow('Data inválida.');
  });
});

describe('campo datetime-local no fuso do evento', () => {
  it('converte o instante para o valor do campo e volta', () => {
    expect(paraCampoDataHora(SHOW)).toBe('2026-12-19T21:00');
    expect(deCampoDataHora('2026-12-19T21:00')).toBe('2026-12-20T00:00:00.000Z');
    expect(deCampoDataHora('2026-12-19T21:00', 'America/Rio_Branco')).toBe('2026-12-20T02:00:00.000Z');
    expect(paraCampoDataHora(deCampoDataHora('2027-03-01T08:30', 'America/Cuiaba'), 'America/Cuiaba')).toBe('2027-03-01T08:30');
  });

  it.each(['', '2026-12-19', '2026-12-19 21:00', '2026-13-01T10:00', '2026-02-30T10:00', '2026-12-19T25:00'])(
    'recusa %s',
    (valor) => {
      expect(() => deCampoDataHora(valor)).toThrow('Data inválida.');
    },
  );
});
