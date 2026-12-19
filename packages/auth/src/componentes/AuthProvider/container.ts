'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { AdaptadorAuth, Area, Papel, StatusSessao, Usuario, ValorSessao } from '../../tipos';

export interface AuthProviderProps {
  adaptador: AdaptadorAuth;
  carregarAreas?: (token: string) => Promise<Area[]>;
  children: ReactNode;
}

interface Estado {
  status: StatusSessao;
  usuario: Usuario | null;
  areas: Area[];
}

const CARREGANDO: Estado = { status: 'carregando', usuario: null, areas: [] };
const ANONIMO: Estado = { status: 'anonimo', usuario: null, areas: [] };

async function montarEstado(
  adaptador: AdaptadorAuth,
  usuario: Usuario | null,
  carregarAreas: AuthProviderProps['carregarAreas'],
): Promise<Estado> {
  if (!usuario) {
    return ANONIMO;
  }
  const token = await adaptador.token();
  if (!carregarAreas || !token) {
    return { status: 'autenticado', usuario, areas: [] };
  }
  return { status: 'autenticado', usuario, areas: await carregarAreas(token) };
}

export function useAuthProvider({ adaptador, carregarAreas }: AuthProviderProps) {
  const [estado, setEstado] = useState<Estado>(CARREGANDO);

  useEffect(() => {
    let ativo = true;
    const aplicar = (usuario: Usuario | null) => {
      montarEstado(adaptador, usuario, carregarAreas).then(
        (novo) => {
          if (ativo) {
            setEstado(novo);
          }
        },
        () => {
          if (ativo) {
            setEstado({ status: 'erro', usuario: null, areas: [] });
          }
        },
      );
    };
    adaptador.carregar().then(aplicar, () => {
      if (ativo) {
        setEstado({ status: 'erro', usuario: null, areas: [] });
      }
    });
    const pararDeObservar = adaptador.observar?.(aplicar);
    return () => {
      ativo = false;
      pararDeObservar?.();
    };
  }, [adaptador, carregarAreas]);

  const entrar = useCallback((retorno?: string) => adaptador.entrar(retorno), [adaptador]);
  const sair = useCallback(() => adaptador.sair(), [adaptador]);
  const token = useCallback(() => adaptador.token(), [adaptador]);

  const valor = useMemo<ValorSessao>(
    () => ({
      ...estado,
      entrar,
      sair,
      token,
      temPapel: (...papeis: Papel[]) => papeis.some((papel) => estado.usuario?.papeis.includes(papel) ?? false),
      temArea: (area: Area) => estado.areas.includes(area),
    }),
    [estado, entrar, sair, token],
  );

  return { valor };
}
