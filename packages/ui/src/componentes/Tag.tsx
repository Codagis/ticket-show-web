import type { ReactNode } from 'react';

import { cx } from '../classes';

export type TagTone = 'neutral' | 'muted' | 'info' | 'success' | 'warning' | 'danger' | 'purple';

const tons: Record<TagTone, string> = {
  neutral: 'bg-soft text-ink-soft',
  muted: 'bg-soft text-muted',
  info: 'bg-info-bg text-info',
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
  purple: 'bg-purple-bg text-purple',
};

export function Tag({ tone = 'neutral', children, className }: { tone?: TagTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex h-6 items-center rounded-full px-[9px] text-xs font-semibold whitespace-nowrap',
        tons[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
