import { criarAuthServidor } from '@ticketshow/auth/servidor';

export const auth = criarAuthServidor({
  autoridade: process.env.KEYCLOAK_ISSUER ?? 'http://localhost:8181/realms/ticket-show',
  clientId: 'ticket-show-cliente',
  origem: process.env.TS_URL_CLIENTE ?? 'http://localhost:3000',
  segredo: process.env.AUTH_SEGREDO ?? '',
  dominiosPermitidos: (process.env.AUTH_DOMINIOS_PERMITIDOS ?? '').split(',').filter(Boolean),
});
