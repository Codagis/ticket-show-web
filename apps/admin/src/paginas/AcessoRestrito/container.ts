import { useSession } from '@ticketshow/auth';
import { useCallback } from 'react';

export function useAcessoRestrito() {
  const { sair } = useSession();
  const aoSair = useCallback(() => {
    void sair();
  }, [sair]);
  return {
    titulo: 'Acesso restrito',
    texto: 'Esta área é só para a equipe da plataforma. Se você faz parte dela, entre com a sua conta de administrador.',
    aoSair,
  };
}
