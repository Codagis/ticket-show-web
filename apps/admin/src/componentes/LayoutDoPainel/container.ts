import { useSession } from '@ticketshow/auth';
import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { ITENS_DO_MENU } from '../../menu';

export function useLayoutDoPainel() {
  const { usuario, sair } = useSession();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const aoSair = useCallback(() => {
    void sair();
  }, [sair]);
  const aoNavegar = useCallback(
    (rota: string) => {
      void navigate(rota);
    },
    [navigate],
  );
  return {
    marca: 'Ticket Show · Admin',
    nomeDoUsuario: usuario?.nome ?? '',
    itens: ITENS_DO_MENU.map((item) => ({ href: item.rota, label: item.rotulo, exact: item.rota === '/' })),
    caminho: pathname,
    aoNavegar,
    aoSair,
  };
}
