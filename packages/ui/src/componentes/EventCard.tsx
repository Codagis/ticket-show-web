import type { ElementType, ReactNode } from 'react';

import { formatarCentavos } from '@ticketshow/utils';

import { cx, foco } from '../classes';
import { Tag } from './Tag';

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

type LinkProps = { href: string; className?: string; children: ReactNode };

export type EventCardProps = {
  evento: EventoResumo;
  href: string;
  link?: ElementType<LinkProps>;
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
  const parte = (tipo: Intl.DateTimeFormatPartTypes) =>
    (partes.find((p) => p.type === tipo)?.value ?? '').replace('.', '').toUpperCase();
  return `${parte('weekday')}, ${parte('day')} ${parte('month')} · ${parte('hour')}:${parte('minute')}`;
}

/** Card de evento: capa com a categoria, data em destaque, local e preço. link permite usar o Link do Next/React Router. */
export function EventCard({ evento, href, link: Link = 'a' }: EventCardProps) {
  const outras = (evento.sessoes ?? 1) - 1;
  const preco = evento.esgotado
    ? 'Esgotado · entre na lista de espera'
    : evento.precoMinimoCentavos > 0
      ? `A partir de ${formatarCentavos(evento.precoMinimoCentavos)}`
      : 'Grátis';
  return (
    <Link
      href={href}
      className={cx(
        'flex flex-col overflow-hidden rounded-card border border-line bg-surface text-left text-ink no-underline hover:border-[#B9B9C6]',
        foco,
      )}
    >
      <div
        className="relative h-[130px] bg-cover bg-center"
        style={{ backgroundColor: evento.tom ?? '#E0ECF5', backgroundImage: evento.capaUrl ? `url(${evento.capaUrl})` : undefined }}
      >
        <Tag className="absolute bottom-2.5 left-2.5 bg-surface text-ink">{evento.categoria}</Tag>
        {evento.vendendoRapido && !evento.esgotado && (
          <Tag tone="warning" className="absolute top-2.5 right-2.5">
            Vendendo rápido
          </Tag>
        )}
      </div>
      <div className="flex flex-col gap-1 px-3.5 pt-3 pb-3.5">
        <span className="text-xs font-bold text-accent">{dataDoCard(evento.inicio, evento.fuso)}</span>
        <strong className="text-[15px] leading-snug">{evento.titulo}</strong>
        <span className="text-[13px] text-muted">
          {evento.local}
          {evento.cidade ? ` · ${evento.cidade}` : ''}
        </span>
        {outras > 0 && (
          <span className="text-xs font-semibold text-accent">
            +{outras} {outras === 1 ? 'outra data' : 'outras datas'}
          </span>
        )}
        <span className="mt-1 text-sm font-semibold">{preco}</span>
      </div>
    </Link>
  );
}
