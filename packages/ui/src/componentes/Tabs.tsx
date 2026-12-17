import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

import { cx, foco } from '../classes';

export type TabItem = { id: string; label: string };

export type TabsProps = {
  label: string;
  tabs: TabItem[];
  value: string;
  onChange: (id: string) => void;
  children?: ReactNode;
};

/** Abas com navegação por setas, Home e End (padrão WAI-ARIA); o conteúdo da aba ativa vai em children. */
export function Tabs({ label, tabs, value, onChange, children }: TabsProps) {
  const base = useId();
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);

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
    botoes.current[destino]?.focus();
  }

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label={label} className="flex gap-1 rounded-input bg-soft p-[3px]">
        {tabs.map((aba, indice) => {
          const ativa = aba.id === value;
          return (
            <button
              key={aba.id}
              ref={(el) => {
                botoes.current[indice] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-aba-${aba.id}`}
              aria-selected={ativa}
              aria-controls={`${base}-painel`}
              tabIndex={ativa ? 0 : -1}
              onClick={() => onChange(aba.id)}
              onKeyDown={(evento) => tecla(evento, indice)}
              className={cx(
                'min-h-[34px] flex-1 cursor-pointer rounded-lg border-0 px-2 text-[13px] font-semibold',
                ativa ? 'bg-surface text-ink shadow-sm' : 'bg-transparent text-muted',
                foco,
              )}
            >
              {aba.label}
            </button>
          );
        })}
      </div>
      {children !== undefined && (
        <div role="tabpanel" id={`${base}-painel`} aria-labelledby={`${base}-aba-${value}`} tabIndex={0} className={foco}>
          {children}
        </div>
      )}
    </div>
  );
}
