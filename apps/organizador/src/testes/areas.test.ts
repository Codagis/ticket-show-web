import { describe, expect, it } from 'vitest';

import { areasConhecidas, itemDaArea, itensPermitidos, ITENS_DO_MENU, primeiraRotaPermitida } from '../areas';

describe('áreas do painel', () => {
  it('o menu tem as oito áreas na ordem do card', () => {
    expect(ITENS_DO_MENU.map((item) => item.rotulo)).toEqual([
      'Visão geral',
      'Eventos',
      'Participantes',
      'Cupons',
      'Locais',
      'Check-in',
      'Financeiro',
      'Configurações',
    ]);
  });

  it('ignora áreas que o app não conhece e mantém a ordem do menu', () => {
    expect(areasConhecidas(['financeiro', 'relatorios', 'dashboard'])).toEqual(['dashboard', 'financeiro']);
    expect(areasConhecidas([])).toEqual([]);
  });

  it('mostra só os itens das áreas do papel', () => {
    expect(itensPermitidos(['checkin']).map((item) => item.rota)).toEqual(['/checkin']);
  });

  it('a primeira rota permitida leva o "Somente check-in" para o Check-in', () => {
    expect(primeiraRotaPermitida(['checkin'])).toBe('/checkin');
    expect(primeiraRotaPermitida(['financeiro', 'dashboard'])).toBe('/');
    expect(primeiraRotaPermitida([])).toBeUndefined();
  });

  it('acha o item de cada área', () => {
    expect(itemDaArea('locais').rota).toBe('/locais');
  });
});
