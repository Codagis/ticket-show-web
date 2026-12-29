import { RequireRole } from '@ticketshow/auth';
import { Navigate, type RouteObject } from 'react-router';

import { LayoutDoPainel } from './componentes/LayoutDoPainel';
import AcessoRestrito from './paginas/AcessoRestrito';
import EmConstrucao from './paginas/EmConstrucao';

export const ROTAS: RouteObject[] = [
  {
    path: '/',
    element: (
      <RequireRole papeis={['admin']} semPermissao={<AcessoRestrito />}>
        <LayoutDoPainel />
      </RequireRole>
    ),
    children: [
      { index: true, element: <EmConstrucao titulo="Visão geral" /> },
      { path: 'moderacao', element: <EmConstrucao titulo="Moderação de eventos" /> },
      { path: 'organizadores', element: <EmConstrucao titulo="Organizadores" /> },
      { path: 'locais', element: <EmConstrucao titulo="Mapas de locais" /> },
      { path: 'pedidos', element: <EmConstrucao titulo="Pedidos e reembolsos" /> },
      { path: 'leads', element: <EmConstrucao titulo="Leads" /> },
      { path: 'gateway', element: <EmConstrucao titulo="Pagamentos e gateway" /> },
      { path: 'emails', element: <EmConstrucao titulo="E-mails transacionais" /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
];
