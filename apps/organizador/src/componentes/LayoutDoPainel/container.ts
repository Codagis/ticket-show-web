import { useSession } from '@ticketshow/auth';
import { useCallback } from 'react';

import { itensPermitidos } from '../../areas';

export function useLayoutDoPainel() {
  const { areas, usuario, sair } = useSession();
  const aoSair = useCallback(() => {
    void sair();
  }, [sair]);
  return {
    marca: 'Ticket Show · Organizador',
    nomeDoUsuario: usuario?.nome ?? '',
    itens: itensPermitidos(areas).map((item) => ({ ...item, exato: item.rota === '/' })),
    aoSair,
  };
}
