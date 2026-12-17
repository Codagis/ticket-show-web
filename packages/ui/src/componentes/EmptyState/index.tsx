import type { ReactNode } from 'react';

import { useEmptyState } from './container';
import './style.css';

export function EmptyState({ title, text, action }: { title: string; text?: ReactNode; action?: ReactNode }) {
  const { temTexto } = useEmptyState(text);
  return (
    <div className="ts-vazio">
      <strong>{title}</strong>
      {temTexto && <span className="ts-vazio__texto">{text}</span>}
      {action}
    </div>
  );
}
