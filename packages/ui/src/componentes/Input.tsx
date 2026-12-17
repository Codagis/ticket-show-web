import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';

import { campo, cx } from '../classes';

type CampoProps = { label: ReactNode; hint?: ReactNode; error?: string | undefined };

function Rotulo({ id, label, hint, error, children }: CampoProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-ink-soft">
        {label}
      </label>
      {children}
      {hint && (
        <span id={`${id}-dica`} className="text-xs text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-erro`} className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </div>
  );
}

function descritoPor(id: string, hint: ReactNode, error: string | undefined): string | undefined {
  const ids = [hint ? `${id}-dica` : '', error ? `${id}-erro` : ''].filter(Boolean).join(' ');
  return ids || undefined;
}

export type InputProps = InputHTMLAttributes<HTMLInputElement> & CampoProps;

export function Input({ label, hint, error, id, className, ...props }: InputProps) {
  const gerado = useId();
  const campoId = id ?? gerado;
  return (
    <Rotulo id={campoId} label={label} hint={hint} error={error}>
      <input
        id={campoId}
        className={cx(campo, className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={descritoPor(campoId, hint, error)}
        {...props}
      />
    </Rotulo>
  );
}

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & CampoProps;

export function Textarea({ label, hint, error, id, className, rows = 3, ...props }: TextareaProps) {
  const gerado = useId();
  const campoId = id ?? gerado;
  return (
    <Rotulo id={campoId} label={label} hint={hint} error={error}>
      <textarea
        id={campoId}
        rows={rows}
        className={cx(campo, 'resize-y py-2.5 leading-normal', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={descritoPor(campoId, hint, error)}
        {...props}
      />
    </Rotulo>
  );
}
