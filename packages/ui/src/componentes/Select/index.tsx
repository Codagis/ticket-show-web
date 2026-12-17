import type { ReactNode, SelectHTMLAttributes } from 'react';

import { Campo } from '../Campo';
import { useSelect, type SelectOption } from './container';
import './style.css';

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: ReactNode;
  options: SelectOption[];
  hint?: ReactNode;
  error?: string | undefined;
  placeholder?: string;
};

export function Select({ label, options, hint, error, placeholder, id, className, ...props }: SelectProps) {
  const { campoId, descricao, invalido, classe } = useSelect({ id, hint, error, className });
  return (
    <Campo id={campoId} label={label} hint={hint} error={error}>
      <select id={campoId} className={classe} aria-invalid={invalido} aria-describedby={descricao} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opcao) => (
          <option key={opcao.value} value={opcao.value}>
            {opcao.label}
          </option>
        ))}
      </select>
    </Campo>
  );
}
