export interface ItemDoMenu {
  rota: string;
  rotulo: string;
}

export const ITENS_DO_MENU: readonly ItemDoMenu[] = [
  { rota: '/', rotulo: 'Visão geral' },
  { rota: '/moderacao', rotulo: 'Moderação de eventos' },
  { rota: '/organizadores', rotulo: 'Organizadores' },
  { rota: '/locais', rotulo: 'Mapas de locais' },
  { rota: '/pedidos', rotulo: 'Pedidos e reembolsos' },
  { rota: '/leads', rotulo: 'Leads' },
  { rota: '/gateway', rotulo: 'Pagamentos e gateway' },
  { rota: '/emails', rotulo: 'E-mails transacionais' },
];
