'use client';

import { criarAdaptadorBff } from '@ticketshow/auth';
import { useState, type ReactNode } from 'react';

export interface SessaoProps {
  children: ReactNode;
}

export function useSessao() {
  const [adaptador] = useState(() => criarAdaptadorBff());
  return { adaptador };
}
