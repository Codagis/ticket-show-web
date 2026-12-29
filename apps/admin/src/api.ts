import { criarClienteApi, criarQueryClient, type paths } from '@ticketshow/api';

import { auth } from './auth';

export const cliente = criarClienteApi<paths>({
  baseUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:8081',
  obterToken: () => auth.token(),
});

export const consultas = criarQueryClient();
