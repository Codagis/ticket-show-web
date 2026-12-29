import type { Area } from '@ticketshow/auth';

export interface ItemDoMenu {
  area: Area;
  rota: string;
  rotulo: string;
}

export const ITENS_DO_MENU: readonly ItemDoMenu[] = [
  { area: 'dashboard', rota: '/', rotulo: 'Visão geral' },
  { area: 'eventos', rota: '/eventos', rotulo: 'Eventos' },
  { area: 'participantes', rota: '/participantes', rotulo: 'Participantes' },
  { area: 'cupons', rota: '/cupons', rotulo: 'Cupons' },
  { area: 'locais', rota: '/locais', rotulo: 'Locais' },
  { area: 'checkin', rota: '/checkin', rotulo: 'Check-in' },
  { area: 'financeiro', rota: '/financeiro', rotulo: 'Financeiro' },
  { area: 'configuracoes', rota: '/configuracoes', rotulo: 'Configurações' },
];

export function areasConhecidas(valores: readonly string[]): Area[] {
  return ITENS_DO_MENU.filter((item) => valores.includes(item.area)).map((item) => item.area);
}

export function itensPermitidos(areas: readonly Area[]): ItemDoMenu[] {
  return ITENS_DO_MENU.filter((item) => areas.includes(item.area));
}

export function primeiraRotaPermitida(areas: readonly Area[]): string | undefined {
  return itensPermitidos(areas)[0]?.rota;
}

export function itemDaArea(area: Area): ItemDoMenu {
  const item = ITENS_DO_MENU.find((candidato) => candidato.area === area);
  if (!item) {
    throw new Error(`Área sem item no menu: ${area}`);
  }
  return item;
}
