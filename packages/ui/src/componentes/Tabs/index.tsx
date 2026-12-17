import type { ReactNode } from 'react';

import { useTabs, type TabItem } from './container';
import './style.css';

export type TabsProps = {
  label: string;
  tabs: TabItem[];
  value: string;
  onChange: (id: string) => void;
  children?: ReactNode;
};

/** Abas com navegação por setas, Home e End (padrão WAI-ARIA); o conteúdo da aba ativa vai em children. */
export function Tabs({ label, tabs, value, onChange, children }: TabsProps) {
  const { base, temPainel, tecla } = useTabs({ tabs, onChange, children });
  return (
    <div className="ts-tabs">
      <div role="tablist" aria-label={label} className="ts-tabs__lista">
        {tabs.map((aba, indice) => (
          <button
            key={aba.id}
            type="button"
            role="tab"
            id={`${base}-aba-${aba.id}`}
            aria-selected={aba.id === value}
            aria-controls={temPainel ? `${base}-painel` : undefined}
            tabIndex={aba.id === value ? 0 : -1}
            onClick={() => onChange(aba.id)}
            onKeyDown={(evento) => tecla(evento, indice)}
            className="ts-tabs__aba"
          >
            {aba.label}
          </button>
        ))}
      </div>
      {temPainel && (
        <div role="tabpanel" id={`${base}-painel`} aria-labelledby={`${base}-aba-${value}`} tabIndex={0} className="ts-tabs__painel">
          {children}
        </div>
      )}
    </div>
  );
}
