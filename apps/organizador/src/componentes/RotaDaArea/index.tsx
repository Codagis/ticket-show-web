import { RequireArea } from '@ticketshow/auth';
import { Navigate } from 'react-router';

import { useRotaDaArea, type RotaDaAreaProps } from './container';
import './style.css';

export function RotaDaArea({ area, children }: RotaDaAreaProps) {
  const { destino } = useRotaDaArea();
  return (
    <RequireArea area={area} semPermissao={destino && <Navigate to={destino} replace />}>
      {children}
    </RequireArea>
  );
}

export type { RotaDaAreaProps };
