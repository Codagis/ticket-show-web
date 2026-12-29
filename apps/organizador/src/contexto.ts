import type { QueryClient } from '@tanstack/react-query';
import { ErroApi, type ClienteApi, type paths } from '@ticketshow/api';
import type { Area } from '@ticketshow/auth';

import { areasConhecidas } from './areas';

export interface ContextoDoOrganizador {
  organizador: { id: string; nome: string; status: string; documentosPendentes: number; reembolsosPedidos: number };
  papel: string;
  areas: string[];
  usuario: { nome: string; email: string };
}

interface SemParametros {
  query?: never;
  header?: never;
  path?: never;
  cookie?: never;
}

export interface CaminhosDoContexto {
  '/v1/org/contexto': {
    parameters: SemParametros;
    get: {
      parameters: SemParametros;
      requestBody?: never;
      responses: {
        200: { headers: Record<string, unknown>; content: { 'application/json': ContextoDoOrganizador } };
      };
    };
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
}

export type ClienteDoPainel = ClienteApi<paths & CaminhosDoContexto>;

export const CHAVE_DO_CONTEXTO = ['org', 'contexto'] as const;

export async function buscarContexto(cliente: ClienteDoPainel): Promise<ContextoDoOrganizador> {
  const { data } = await cliente.GET('/v1/org/contexto');
  if (!data) {
    throw new ErroApi({ status: 200, code: 'RESPOSTA_INVALIDA' });
  }
  return data;
}

export function criarCarregarAreas(cliente: ClienteDoPainel, consultas: QueryClient) {
  return async (): Promise<Area[]> => {
    try {
      const contexto = await consultas.fetchQuery({ queryKey: CHAVE_DO_CONTEXTO, queryFn: () => buscarContexto(cliente) });
      return areasConhecidas(contexto.areas);
    } catch (erro) {
      if (erro instanceof ErroApi && erro.temCodigo('AUTH_SEM_PERMISSAO')) {
        return [];
      }
      throw erro;
    }
  };
}
