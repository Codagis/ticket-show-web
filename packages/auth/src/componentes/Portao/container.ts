'use client';

import { useEffect, type ReactNode } from 'react';

import { caminhoAtual } from '../../logica/retorno';
import { useSession } from '../../logica/useSession';
import type { ValorSessao } from '../../tipos';

export interface PortaoProps {
  permitir: (sessao: ValorSessao) => boolean;
  children: ReactNode;
  carregando?: ReactNode;
  semPermissao?: ReactNode;
}

export type SituacaoPortao = 'aguardando' | 'erro' | 'negado' | 'liberado';

function situacaoDe(sessao: ValorSessao, permitir: PortaoProps['permitir']): SituacaoPortao {
  if (sessao.status === 'erro') {
    return 'erro';
  }
  if (sessao.status !== 'autenticado') {
    return 'aguardando';
  }
  if (permitir(sessao)) {
    return 'liberado';
  }
  return 'negado';
}

export function usePortao({ permitir }: Pick<PortaoProps, 'permitir'>) {
  const sessao = useSession();
  const { status, entrar } = sessao;

  useEffect(() => {
    if (status === 'anonimo') {
      void entrar(caminhoAtual());
    }
  }, [status, entrar]);

  return {
    situacao: situacaoDe(sessao, permitir),
    tentarDeNovo: () => {
      void entrar(caminhoAtual());
    },
  };
}
