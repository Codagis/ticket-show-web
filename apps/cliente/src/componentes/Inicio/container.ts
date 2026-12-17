import { formatarCentavos } from '@ticketshow/utils';

export function useInicio() {
  return {
    titulo: 'Ticket Show',
    texto: `Esqueleto do site público. Ingressos a partir de ${formatarCentavos(2990)}.`,
  };
}
