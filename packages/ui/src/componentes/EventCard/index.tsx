import type { ElementType, ReactNode } from 'react';

import { Tag } from '../Tag';
import { useEventCard, type EventoResumo } from './container';
import './style.css';

type LinkProps = { href: string; className?: string; children: ReactNode };

export type EventCardProps = {
  evento: EventoResumo;
  href: string;
  link?: ElementType<LinkProps>;
};

/** Card de evento: capa com a categoria, data em destaque, local e preço. link permite usar o Link do Next/React Router. */
export function EventCard({ evento, href, link: Link = 'a' }: EventCardProps) {
  const { data, preco, local, outrasDatas, capa, mostrarVendendoRapido } = useEventCard(evento);
  return (
    <Link href={href} className="ts-evento">
      <div className="ts-evento__capa" style={capa}>
        <Tag className="ts-evento__categoria">{evento.categoria}</Tag>
        {mostrarVendendoRapido && (
          <Tag tone="warning" className="ts-evento__selo">
            Vendendo rápido
          </Tag>
        )}
      </div>
      <div className="ts-evento__corpo">
        <span className="ts-evento__data">{data}</span>
        <strong className="ts-evento__titulo">{evento.titulo}</strong>
        <span className="ts-evento__local">{local}</span>
        {outrasDatas && <span className="ts-evento__datas">{outrasDatas}</span>}
        <span className="ts-evento__preco">{preco}</span>
      </div>
    </Link>
  );
}
