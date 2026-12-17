import type { ReactNode } from 'react';

export function EmptyState({ title, text, action }: { title: string; text?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-line bg-surface p-9 text-center">
      <strong>{title}</strong>
      {text && <span className="max-w-[420px] text-sm text-muted">{text}</span>}
      {action}
    </div>
  );
}
