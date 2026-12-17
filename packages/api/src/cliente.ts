import createClient, { type Client, type Middleware } from 'openapi-fetch';

import { exigeIdempotencia, novaChaveDeIdempotencia } from './cabecalhos';
import { ErroApi } from './erros';
import type { paths } from './gerado/schema';
import { fetchComRepeticao, type OpcoesDeRepeticao } from './repeticao';

export type ClienteApi<Caminhos extends object = paths> = Client<Caminhos>;

export type OpcoesDoCliente = OpcoesDeRepeticao & {
  /** Ex.: http://localhost:8081 (as rotas do contrato já começam com /v1). */
  baseUrl: string;
  /** Token de acesso atual; vem do @ticketshow/auth (RNF-14). Sem token, a chamada vai sem Authorization. */
  obterToken?: (() => string | null | undefined | Promise<string | null | undefined>) | undefined;
  fetch?: typeof fetch;
};

function cabecalhos(obterToken: OpcoesDoCliente['obterToken']): Middleware {
  return {
    async onRequest({ request }) {
      if (!request.headers.has('X-Request-Id')) {
        request.headers.set('X-Request-Id', crypto.randomUUID());
      }
      if (!request.headers.has('Idempotency-Key') && exigeIdempotencia(request.method, new URL(request.url).pathname)) {
        request.headers.set('Idempotency-Key', novaChaveDeIdempotencia());
      }
      const token = await obterToken?.();
      if (token) {
        request.headers.set('Authorization', `Bearer ${token}`);
      }
      return request;
    },
    async onResponse({ response }) {
      if (!response.ok) {
        throw await ErroApi.deResposta(response);
      }
      return response;
    },
    onError({ error }) {
      if (error instanceof ErroApi) {
        return error;
      }
      return ErroApi.deFalhaDeRede();
    },
  };
}

/**
 * Cliente tipado pelo contrato: rotas, parâmetros, corpos e respostas vêm de src/gerado/schema.d.ts. Toda resposta
 * de erro vira exceção ErroApi (o `error` do openapi-fetch nunca chega preenchido), o que serve direto ao TanStack Query.
 */
export function criarClienteApi<Caminhos extends object = paths>({ baseUrl, obterToken, fetch: base = globalThis.fetch, ...repeticao }: OpcoesDoCliente): ClienteApi<Caminhos> {
  const cliente = createClient<Caminhos>({ baseUrl, fetch: fetchComRepeticao((...args) => base(...args), repeticao) });
  cliente.use(cabecalhos(obterToken));
  return cliente;
}
