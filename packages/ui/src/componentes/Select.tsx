import { useId, type ReactNode, type SelectHTMLAttributes } from 'react';

import { campo, cx } from '../classes';

export type SelectOption = { value: string; label: string };

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: ReactNode;
  options: SelectOption[];
  hint?: ReactNode;
  error?: string | undefined;
  placeholder?: string;
};

export function Select({ label, options, hint, error, placeholder, id, className, ...props }: SelectProps) {
  const gerado = useId();
  const campoId = id ?? gerado;
  const descricao = [hint ? `${campoId}-dica` : '', error ? `${campoId}-erro` : ''].filter(Boolean).join(' ');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={campoId} className="text-[13px] font-semibold text-ink-soft">
        {label}
      </label>
      <select
        id={campoId}
        className={cx(campo, 'cursor-pointer', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={descricao || undefined}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opcao) => (
          <option key={opcao.value} value={opcao.value}>
            {opcao.label}
          </option>
        ))}
      </select>
      {hint && (
        <span id={`${campoId}-dica`} className="text-xs text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${campoId}-erro`} className="text-xs font-medium text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
