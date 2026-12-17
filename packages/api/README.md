# @ticketshow/api

Cliente HTTP tipado da API (RNF-13), gerado do contrato OpenAPI do `ticket-show-ms`.

## Como usar

```ts
import { criarClienteApi, criarQueryClient, ErroApi } from '@ticketshow/api';

export const api = criarClienteApi({
  baseUrl: import.meta.env.VITE_API_URL, // dev: http://localhost:8081
  obterToken: () => sessao.token,          // vem do @ticketshow/auth (RNF-14)
});
export const queryClient = criarQueryClient(); // usar no <QueryClientProvider> do app
```

Chamada (sempre num `container.ts`, ver as normas):

```ts
const { data } = await api.GET('/v1/eventos/{id}', { params: { path: { id } } });
```

Rotas, parâmetros, corpo e resposta vêm do contrato: rota ou campo que não existe **não compila**.

## O que o cliente faz sozinho

| O quê | Como |
|---|---|
| `Authorization: Bearer …` | Do `obterToken`; sem token, vai sem o cabeçalho |
| `X-Request-Id` | Um UUID por requisição (o mesmo nas repetições) |
| `Idempotency-Key` | Em `POST /v1/pedidos` e em POST de `pagamentos`, `reembolsos`, `saques` e `chargebacks` (REGRAS §5.2). Para a repetição do usuário não cobrar duas vezes, gere a chave uma vez por intenção com `novaChaveDeIdempotencia()` e passe sempre a mesma: `headers: comIdempotencia(chave)` |
| Erros | Toda resposta não-2xx vira exceção `ErroApi` (`status`, `code`, `title`, `detail`, `fields`, `traceId`, `porCampo(nome)`, `temCodigo(...)`). Sem `problem+json`: `RESPOSTA_INVALIDA`; sem rede: `REDE_INDISPONIVEL` |
| Repetição | Só `GET` e só em 502/503/504: até 2 repetições (300 ms, 900 ms). O `criarQueryClient` desliga a repetição do TanStack Query para não repetir duas vezes |

## Hooks por recurso

Cada card que criar endpoints acrescenta os hooks do recurso em `src/recursos/<recurso>.ts` (ex.: `useEvento(id)`,
`useCriarPedido()`), com `useQuery`/`useMutation` e as chaves de cache do recurso, exportados no `src/index.ts`.

## Atualizar o contrato

```bash
pnpm --filter @ticketshow/api atualizar-contrato                       # da API local (http://localhost:8081/v1/openapi.json)
pnpm --filter @ticketshow/api exec node scripts/contrato.mjs baixar ../../../ticket-show-ms/target/openapi.json
pnpm --filter @ticketshow/api gerar                                    # gera src/gerado/schema.d.ts
```

Os tipos são gerados sem comentários (norma do projeto); a descrição de cada campo está no contrato e no Swagger
(`/v1/docs`). `openapi/openapi.json` e `src/gerado/schema.d.ts` ficam no repositório (o build não depende da API no ar). O `test`
falha se os tipos gerados não baterem com o contrato.
