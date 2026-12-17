import { formatarCentavos } from '@ticketshow/utils';

export type EventoResumo = {
  titulo: string;
  categoria: string;
  inicio: string;
  fuso?: string;
  local: string;
  cidade?: string;
  precoMinimoCentavos: number;
  esgotado: boolean;
  capaUrl?: string | null;
  tom?: string;
  vendendoRapido?: boolean;
  sessoes?: number;
};

export function dataDoCard(inicio: string, fuso = 'America/Sao_Paulo'): string {
  const partes = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: fuso,
  }).formatToParts(new Date(inicio));
  const parte = (tipo: Intl.DateTimeFormatPartTypes) => (partes.find((p) => p.type === tipo)?.value ?? '').replace('.', '').toUpperCase();
  return `${parte('weekday')}, ${parte('day')} ${parte('month')} · ${parte('hour')}:${parte('minute')}`;
}

function textoDoPreco(evento: EventoResumo): string {
  if (evento.esgotado) {
    return 'Esgotado · entre na lista de espera';
  }
  if (evento.precoMinimoCentavos > 0) {
    return `A partir de ${formatarCentavos(evento.precoMinimoCentavos)}`;
  }
  return 'Grátis';
}

export function useEventCard(evento: EventoResumo) {
  const outras = (evento.sessoes ?? 1) - 1;
  return {
    data: dataDoCard(evento.inicio, evento.fuso),
    preco: textoDoPreco(evento),
    local: evento.cidade ? `${evento.local} · ${evento.cidade}` : evento.local,
    outrasDatas: outras > 0 ? `+${outras} ${outras === 1 ? 'outra data' : 'outras datas'}` : '',
    capa: { backgroundColor: evento.tom ?? '#E0ECF5', backgroundImage: evento.capaUrl ? `url(${evento.capaUrl})` : undefined },
    mostrarVendendoRapido: Boolean(evento.vendendoRapido) && !evento.esgotado,
  };
}
