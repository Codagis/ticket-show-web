'use client';

import { useCallback, type ReactNode } from 'react';

import type { Area, ValorSessao } from '../../tipos';

export interface RequireAreaProps {
  area: Area;
  children: ReactNode;
  carregando?: ReactNode;
  semPermissao?: ReactNode;
}

export function useRequireArea(area: Area) {
  const permitir = useCallback(
    (sessao: ValorSessao) => sessao.temPapel('organizador') && sessao.temArea(area),
    [area],
  );
  return { permitir };
}
