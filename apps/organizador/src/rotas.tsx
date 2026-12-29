import { RequireRole } from '@ticketshow/auth';
import { Navigate, type RouteObject } from 'react-router';

import { LayoutDoPainel } from './componentes/LayoutDoPainel';
import { RotaDaArea } from './componentes/RotaDaArea';
import EmConstrucao from './paginas/EmConstrucao';

export const ROTAS: RouteObject[] = [
  {
    path: '/',
    element: (
      <RequireRole papeis={['organizador']}>
        <LayoutDoPainel />
      </RequireRole>
    ),
    children: [
      { index: true, element: <RotaDaArea area="dashboard"><EmConstrucao titulo="Visão geral" /></RotaDaArea> },
      { path: 'eventos', element: <RotaDaArea area="eventos"><EmConstrucao titulo="Eventos" /></RotaDaArea> },
      { path: 'participantes', element: <RotaDaArea area="participantes"><EmConstrucao titulo="Participantes" /></RotaDaArea> },
      { path: 'cupons', element: <RotaDaArea area="cupons"><EmConstrucao titulo="Cupons" /></RotaDaArea> },
      { path: 'locais', element: <RotaDaArea area="locais"><EmConstrucao titulo="Locais" /></RotaDaArea> },
      { path: 'checkin', element: <RotaDaArea area="checkin"><EmConstrucao titulo="Check-in" /></RotaDaArea> },
      { path: 'financeiro', element: <RotaDaArea area="financeiro"><EmConstrucao titulo="Financeiro" /></RotaDaArea> },
      { path: 'configuracoes', element: <RotaDaArea area="configuracoes"><EmConstrucao titulo="Configurações" /></RotaDaArea> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
];
