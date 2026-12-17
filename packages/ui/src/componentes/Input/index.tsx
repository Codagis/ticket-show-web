import type { InputHTMLAttributes } from 'react';

import { Campo } from '../Campo';
import type { CampoBaseProps } from '../Campo/container';
import { useInput } from './container';
import './style.css';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & CampoBaseProps;

export function Input({ label, hint, error, id, className, ...props }: InputProps) {
  const { campoId, descricao, invalido, classe } = useInput({ id, hint, error, className });
  return (
    <Campo id={campoId} label={label} hint={hint} error={error}>
      <input id={campoId} className={classe} aria-invalid={invalido} aria-describedby={descricao} {...props} />
    </Campo>
  );
}
