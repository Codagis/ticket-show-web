import { describe, expect, it, vi } from 'vitest';

import { criarClienteApi } from '../cliente';
import { ErroApi } from '../erros';

type Caminhos = {
  '/v1/eventos': { get: { responses: { 200: { content: { 'application/json': { total: number } } } } } };
  '/v1/pedidos': { post: { requestBody: { content: { 'application/json': { lote: string } } }; responses: { 201: { content: { 'application/json': { id: string } } } } } };
  '/v1/pedidos/{id}/reembolsos': { post: { parameters: { path: { id: string } }; responses: { 201: { content: { 'application/json': { ok: boolean } } } } } };
  '/v1/eventos/{id}/favoritar': { post: { parameters: { path: { id: string } }; responses: { 204: { content?: never } } } };
};

function json(corpo: unknown, status = 200, tipo = 'application/json'): Response {
  return new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': tipo } });
}

function preparar(respostas: Response[], obterToken?: () => string | null) {
  const pedidos: Request[] = [];
  const base = vi.fn((entrada: RequestInfo | URL) => {
    pedidos.push(entrada as Request);
    return Promise.resolve(respostas.shift() ?? json({ total: 0 }));
  });
  const cliente = criarClienteApi<Caminhos>({ baseUrl: 'http://api.test', fetch: base as typeof fetch, obterToken, esperar: () => Promise.resolve() });
  return { cliente, pedidos, base };
}

describe('cabeçalhos', () => {
  it('envia X-Request-Id e o token do auth', async () => {
    const { cliente, pedidos } = preparar([json({ total: 3 })], () => 'token-abc');
    const { data } = await cliente.GET('/v1/eventos');
    expect(data?.total).toBe(3);
    expect(pedidos[0]?.headers.get('X-Request-Id')).toMatch(/^[0-9a-f-]{36}$/);
    expect(pedidos[0]?.headers.get('Authorization')).toBe('Bearer token-abc');
    expect(pedidos[0]?.headers.get('Idempotency-Key')).toBeNull();
  });

  it('sem token, não manda Authorization', async () => {
    const { cliente, pedidos } = preparar([json({ total: 0 })], () => null);
    await cliente.GET('/v1/eventos');
    expect(pedidos[0]?.headers.has('Authorization')).toBe(false);
  });

  it('põe Idempotency-Key no POST de pedido e de reembolso, não em outros POST', async () => {
    const { cliente, pedidos } = preparar([json({ id: 'p1' }, 201), json({ ok: true }, 201), new Response(null, { status: 204 })]);
    await cliente.POST('/v1/pedidos', { body: { lote: 'l1' } });
    await cliente.POST('/v1/pedidos/{id}/reembolsos', { params: { path: { id: 'p1' } } });
    await cliente.POST('/v1/eventos/{id}/favoritar', { params: { path: { id: 'e1' } } });
    expect(pedidos[0]?.headers.get('Idempotency-Key')).toMatch(/^[0-9a-f-]{36}$/);
    expect(pedidos[1]?.headers.get('Idempotency-Key')).toMatch(/^[0-9a-f-]{36}$/);
    expect(pedidos[2]?.headers.has('Idempotency-Key')).toBe(false);
  });

  it('mantém a chave de idempotência escolhida por quem chama', async () => {
    const { cliente, pedidos } = preparar([json({ id: 'p1' }, 201)]);
    await cliente.POST('/v1/pedidos', { body: { lote: 'l1' }, headers: { 'Idempotency-Key': 'chave-do-checkout' } });
    expect(pedidos[0]?.headers.get('Idempotency-Key')).toBe('chave-do-checkout');
  });
});

describe('erros viram ErroApi', () => {
  it('problem+json com fields e traceId', async () => {
    const problema = { status: 400, code: 'VALIDACAO', title: 'Dados inválidos', detail: 'Corrija os campos.', fields: { email: 'E-mail inválido.' }, traceId: 't1' };
    const { cliente } = preparar([json(problema, 400, 'application/problem+json')]);
    const erro = await cliente.GET('/v1/eventos').catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    const erroApi = erro as ErroApi;
    expect(erroApi.code).toBe('VALIDACAO');
    expect(erroApi.status).toBe(400);
    expect(erroApi.detail).toBe('Corrija os campos.');
    expect(erroApi.porCampo('email')).toBe('E-mail inválido.');
    expect(erroApi.porCampo('nome')).toBeUndefined();
    expect(erroApi.traceId).toBe('t1');
    expect(erroApi.temCodigo('VALIDACAO', 'LOTE_MUDOU')).toBe(true);
  });

  it('resposta de erro sem problem+json vira RESPOSTA_INVALIDA', async () => {
    const { cliente } = preparar([new Response('<html>Bad gateway</html>', { status: 500 })]);
    const erro = (await cliente.GET('/v1/eventos').catch((e: unknown) => e)) as ErroApi;
    expect(erro.code).toBe('RESPOSTA_INVALIDA');
    expect(erro.status).toBe(500);
  });

  it('falha de rede vira REDE_INDISPONIVEL', async () => {
    const base = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')));
    const cliente = criarClienteApi<Caminhos>({ baseUrl: 'http://api.test', fetch: base as typeof fetch });
    const erro = (await cliente.GET('/v1/eventos').catch((e: unknown) => e)) as ErroApi;
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro.code).toBe('REDE_INDISPONIVEL');
    expect(erro.status).toBe(0);
  });
});

describe('repetição', () => {
  it('GET repete em 502/503/504 e para no sucesso', async () => {
    const { cliente, base } = preparar([json({}, 503), json({}, 502), json({ total: 1 })]);
    const { data } = await cliente.GET('/v1/eventos');
    expect(base).toHaveBeenCalledTimes(3);
    expect(data?.total).toBe(1);
  });

  it('GET desiste depois de 2 repetições', async () => {
    const { cliente, base } = preparar([json({}, 504), json({}, 504), json({}, 504)]);
    await expect(cliente.GET('/v1/eventos')).rejects.toBeInstanceOf(ErroApi);
    expect(base).toHaveBeenCalledTimes(3);
  });

  it('GET não repete em 500 nem em 4xx', async () => {
    const { cliente, base } = preparar([json({ code: 'ERRO_INTERNO', traceId: 't' }, 500)]);
    await expect(cliente.GET('/v1/eventos')).rejects.toBeInstanceOf(ErroApi);
    expect(base).toHaveBeenCalledTimes(1);
  });

  it('POST nunca repete, nem em 503', async () => {
    const { cliente, base } = preparar([json({}, 503)]);
    await expect(cliente.POST('/v1/pedidos', { body: { lote: 'l1' } })).rejects.toBeInstanceOf(ErroApi);
    expect(base).toHaveBeenCalledTimes(1);
  });
});
