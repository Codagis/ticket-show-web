import { useId, useRef, type ReactNode } from 'react';

import { useCaixaDeDialogo } from '../focaveis';
import { Button } from './Button';

export type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
};

export function Modal({ title, onClose, children, footer, width = 480 }: ModalProps) {
  const caixa = useRef<HTMLDivElement>(null);
  const tituloId = useId();
  useCaixaDeDialogo(caixa, onClose);
  return (
    <>
      <div aria-hidden="true" className="fixed inset-0 z-40 bg-ink/45" onClick={onClose} />
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        tabIndex={-1}
        style={{ width: `min(${width}px, 94vw)` }}
        className="fixed top-1/2 left-1/2 z-41 flex max-h-[94vh] -translate-x-1/2 -translate-y-1/2 flex-col gap-3.5 overflow-y-auto rounded-[18px] bg-surface p-[22px] shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between gap-2.5">
          <h2 id={tituloId} className="m-0 font-display text-[19px] font-bold">
            {title}
          </h2>
          <Button variant="secondary" size="sm" onClick={onClose} aria-label="Fechar">
            ✕
          </Button>
        </div>
        {children}
        {footer && <div className="mt-1 flex flex-wrap justify-end gap-2">{footer}</div>}
      </div>
    </>
  );
}
