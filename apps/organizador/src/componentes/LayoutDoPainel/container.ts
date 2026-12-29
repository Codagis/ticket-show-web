import { useSession } from '@ticketshow/auth';
import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { itensPermitidos } from '../../areas';

export function useLayoutDoPainel() {
  const { areas, usuario, sair } = useSession();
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
    marca: 'Ticket Show · Organizador',
    nomeDoUsuario: usuario?.nome ?? '',
    itens: itensPermitidos(areas).map((item) => ({ href: item.rota, label: item.rotulo, exact: item.rota === '/' })),
    caminho: pathname,
    aoNavegar,
    aoSair,
  };
}
