import { criarAdaptadorSpa } from '@ticketshow/auth';

export const auth = criarAdaptadorSpa({
  autoridade: import.meta.env.VITE_KEYCLOAK_ISSUER ?? 'http://localhost:8181/realms/ticket-show',
  clientId: 'ticket-show-organizador',
  dominiosPermitidos: (import.meta.env.VITE_DOMINIOS_PERMITIDOS ?? '').split(',').filter(Boolean),
});
