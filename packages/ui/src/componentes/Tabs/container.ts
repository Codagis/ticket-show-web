import { useId, type KeyboardEvent, type ReactNode } from 'react';

export type TabItem = { id: string; label: string };

type Entrada = { tabs: TabItem[]; onChange: (id: string) => void; children?: ReactNode };

export function useTabs({ tabs, onChange, children }: Entrada) {
  const base = useId();
  function tecla(evento: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const total = tabs.length;
    const destinos: Record<string, number> = {
      ArrowRight: (indice + 1) % total,
      ArrowLeft: (indice - 1 + total) % total,
      Home: 0,
      End: total - 1,
    };
    const destino = destinos[evento.key];
    const aba = destino === undefined ? undefined : tabs[destino];
    if (destino === undefined || !aba) {
      return;
    }
    evento.preventDefault();
    onChange(aba.id);
    evento.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[destino]?.focus();
  }

  return { base, temPainel: children !== undefined, tecla };
}
