import { useId, useRef, type ReactNode } from 'react';

import { useCaixaDeDialogo } from '../focaveis';
import { Button } from './Button';

export type DrawerProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  subtitle?: ReactNode;
  tag?: ReactNode;
  header?: ReactNode;
};

/** Painel lateral de detalhes. Abas, se houver, vão em header (use o componente Tabs). */
export function Drawer({ title, onClose, children, subtitle, tag, header }: DrawerProps) {
  const caixa = useRef<HTMLDivElement>(null);
  const tituloId = useId();
  useCaixaDeDialogo(caixa, onClose);
  return (
    <>
      <div aria-hidden="true" className="fixed inset-0 z-30 bg-ink/45" onClick={onClose} />
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        tabIndex={-1}
        className="fixed top-0 right-0 bottom-0 z-31 flex w-[min(560px,100%)] flex-col bg-surface shadow-2xl outline-none"
      >
        <div className="flex flex-col gap-3 border-b border-line px-[22px] pt-[18px] pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id={tituloId} className="m-0 font-display text-xl font-bold">
                  {title}
                </h2>
                {tag}
              </div>
              {subtitle && <span className="text-[13px] text-muted">{subtitle}</span>}
            </div>
            <Button variant="secondary" size="sm" onClick={onClose} aria-label="Fechar detalhes">
              ✕
            </Button>
          </div>
          {header}
        </div>
        <div className="flex flex-1 flex-col gap-[18px] overflow-y-auto px-[22px] pt-[18px] pb-10">{children}</div>
      </div>
    </>
  );
}
