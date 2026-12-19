import { auth } from '@/auth/servidor';

export function GET(pedido: Request) {
  return auth.callback(pedido);
}
