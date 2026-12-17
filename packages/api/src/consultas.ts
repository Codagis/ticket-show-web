import { QueryClient } from '@tanstack/react-query';

/**
 * QueryClient com os padrões do projeto. A repetição já é feita pelo cliente (só GET e 502/503/504), por isso o
 * TanStack Query não repete por conta própria.
 */
export function criarQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 30_000, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  });
}
