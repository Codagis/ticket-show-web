import type { MouseEvent, ReactNode } from 'react';

export interface PanelItem {
  href: string;
  label: string;
  exact?: boolean;
}

export interface PanelLayoutProps {
  brand: string;
  userName: string;
  items: readonly PanelItem[];
  currentPath: string;
  onNavigate: (href: string) => void;
  onSignOut: () => void;
  navLabel?: string;
  children: ReactNode;
}

export function itemAtual(item: PanelItem, caminho: string): boolean {
  if (item.exact) {
    return caminho === item.href;
  }
  return caminho === item.href || caminho.startsWith(`${item.href}/`);
}

export function cliqueSimples(evento: MouseEvent): boolean {
  return evento.button === 0 && !evento.metaKey && !evento.ctrlKey && !evento.shiftKey && !evento.altKey;
}

export function usePanelLayout(items: readonly PanelItem[], currentPath: string, onNavigate: (href: string) => void) {
  return {
    links: items.map((item) => ({
      href: item.href,
      label: item.label,
      atual: itemAtual(item, currentPath) ? ('page' as const) : undefined,
      aoClicar: (evento: MouseEvent) => {
        if (!cliqueSimples(evento)) {
          return;
        }
        evento.preventDefault();
        onNavigate(item.href);
      },
    })),
  };
}
