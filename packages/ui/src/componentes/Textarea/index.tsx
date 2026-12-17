import type { TextareaHTMLAttributes } from 'react';

import { Campo } from '../Campo';
import type { CampoBaseProps } from '../Campo/container';
import { useTextarea } from './container';
import './style.css';

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & CampoBaseProps;

export function Textarea({ label, hint, error, id, className, rows = 3, ...props }: TextareaProps) {
  const { campoId, descricao, invalido, classe } = useTextarea({ id, hint, error, className });
  return (
    <Campo id={campoId} label={label} hint={hint} error={error}>
      <textarea id={campoId} rows={rows} className={classe} aria-invalid={invalido} aria-describedby={descricao} {...props} />
    </Campo>
  );
}
