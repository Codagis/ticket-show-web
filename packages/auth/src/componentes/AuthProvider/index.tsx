'use client';

import { ContextoSessao } from '../../logica/contexto';
import { useAuthProvider, type AuthProviderProps } from './container';
import './style.css';

export function AuthProvider(props: AuthProviderProps) {
  const { valor } = useAuthProvider(props);
  return <ContextoSessao.Provider value={valor}>{props.children}</ContextoSessao.Provider>;
}

export type { AuthProviderProps };
