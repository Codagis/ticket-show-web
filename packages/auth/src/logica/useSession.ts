'use client';

import { useContext } from 'react';

import type { ValorSessao } from '../tipos';
import { ContextoSessao } from './contexto';

export function useSession(): ValorSessao {
  const valor = useContext(ContextoSessao);
  if (!valor) {
    throw new Error('useSession precisa estar dentro de <AuthProvider>.');
  }
  return valor;
}
