import { criarClienteApi, criarQueryClient, ErroApi, type paths } from '@ticketshow/api';
import { describe, expect, it, vi } from 'vitest';

import { buscarContexto, criarCarregarAreas, type CaminhosDoContexto, type ContextoDoOrganizador } from '../contexto';

const contexto: ContextoDoOrganizador = {
  organizador: { id: 'o1', nome: 'Produtora Aurora', status: 'ATIVO', documentosPendentes: 0, reembolsosPedidos: 2 },
  papel: 'Somente check-in',
  areas: ['checkin'],
  usuario: { nome: 'Rafa Lima', email: 'rafa@demo.com' },
};

function json(corpo: unknown, status = 200) {
  return new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } });
}

function clienteCom(resposta: () => Response) {
  const fetchFalso = vi.fn((pedido: Request) => {
    void pedido;
    return Promise.resolve(resposta());
  });
  const cliente = criarClienteApi<paths & CaminhosDoContexto>({
    baseUrl: 'http://api.teste',
    obterToken: () => 'tk',
    fetch: fetchFalso as unknown as typeof fetch,
    tentativas: 0,
  });
  return { cliente, fetchFalso };
}

describe('contexto do organizador', () => {
  it('chama GET /v1/org/contexto com o token e devolve as áreas do papel', async () => {
    const { cliente, fetchFalso } = clienteCom(() => json(contexto));

    const areas = await criarCarregarAreas(cliente, criarQueryClient())();

    expect(areas).toEqual(['checkin']);
    const pedido = fetchFalso.mock.calls[0]?.[0];
    expect(pedido?.method).toBe('GET');
    expect(pedido?.url).toBe('http://api.teste/v1/org/contexto');
    expect(pedido?.headers.get('Authorization')).toBe('Bearer tk');
  });

  it('guarda o contexto no cache do TanStack Query', async () => {
    const { cliente, fetchFalso } = clienteCom(() => json(contexto));
    const carregar = criarCarregarAreas(cliente, criarQueryClient());

    await carregar();
    await carregar();

    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });

  it('quem não é da equipe (403 AUTH_SEM_PERMISSAO) fica sem áreas', async () => {
    const { cliente } = clienteCom(() =>
      json({ status: 403, code: 'AUTH_SEM_PERMISSAO', detail: 'Sem permissão.', traceId: 't1' }, 403),
    );

    await expect(criarCarregarAreas(cliente, criarQueryClient())()).resolves.toEqual([]);
  });

  it('outros erros da API sobem como ErroApi', async () => {
    const { cliente } = clienteCom(() => json({ status: 500, code: 'ERRO_INTERNO', detail: 'Falhou.', traceId: 't2' }, 500));

    const erro: unknown = await criarCarregarAreas(cliente, criarQueryClient())().catch((motivo: unknown) => motivo);

    expect(erro).toBeInstanceOf(ErroApi);
    expect((erro as ErroApi).code).toBe('ERRO_INTERNO');
  });

  it('resposta sem corpo vira RESPOSTA_INVALIDA', async () => {
    const { cliente } = clienteCom(() => new Response(null, { status: 204 }));

    await expect(buscarContexto(cliente)).rejects.toMatchObject({ code: 'RESPOSTA_INVALIDA' });
  });
});
