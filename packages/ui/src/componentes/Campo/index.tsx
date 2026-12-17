import type { ReactNode } from 'react';

import type { CampoBaseProps } from './container';
import './style.css';

export type CampoProps = CampoBaseProps & { id: string; children: ReactNode };

/** Moldura dos campos de formulário: rótulo ligado ao controle, dica e mensagem de erro. */
export function Campo({ id, label, hint, error, children }: CampoProps) {
  return (
    <div className="ts-campo">
      <label htmlFor={id} className="ts-campo__rotulo">
        {label}
      </label>
      {children}
      {hint && (
        <span id={`${id}-dica`} className="ts-campo__dica">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-erro`} className="ts-campo__erro">
          {error}
        </span>
      )}
    </div>
  );
}
