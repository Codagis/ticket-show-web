import { criarClienteApi, criarQueryClient, type paths } from '@ticketshow/api';

import { auth } from './auth';
import { criarCarregarAreas, type CaminhosDoContexto } from './contexto';

export const cliente = criarClienteApi<paths & CaminhosDoContexto>({
  baseUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:8081',
  obterToken: () => auth.token(),
});

export const consultas = criarQueryClient();

export const carregarAreas = criarCarregarAreas(cliente, consultas);
