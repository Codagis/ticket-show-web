import { auth } from '@/auth/servidor';

export function POST(pedido: Request) {
  return auth.sair(pedido);
}
