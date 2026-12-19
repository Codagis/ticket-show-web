'use client';

import { useCallback, type ReactNode } from 'react';

import type { Papel, ValorSessao } from '../../tipos';

export interface RequireRoleProps {
  papeis: readonly Papel[];
  children: ReactNode;
  carregando?: ReactNode;
  semPermissao?: ReactNode;
}

export function useRequireRole(papeis: readonly Papel[]) {
  const permitir = useCallback((sessao: ValorSessao) => sessao.temPapel(...papeis), [papeis]);
  return { permitir };
}
