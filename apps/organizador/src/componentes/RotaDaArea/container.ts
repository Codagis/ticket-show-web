import { useSession, type Area } from '@ticketshow/auth';
import type { ReactNode } from 'react';

import { primeiraRotaPermitida } from '../../areas';

export interface RotaDaAreaProps {
  area: Area;
  children: ReactNode;
}

export function useRotaDaArea() {
  const { areas } = useSession();
  return { destino: primeiraRotaPermitida(areas) };
}
