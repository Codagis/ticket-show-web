'use client';

import { AuthProvider } from '@ticketshow/auth';

import { useSessao, type SessaoProps } from './container';
import './style.css';

export default function Sessao({ children }: SessaoProps) {
  const { adaptador } = useSessao();
  return <AuthProvider adaptador={adaptador}>{children}</AuthProvider>;
}
