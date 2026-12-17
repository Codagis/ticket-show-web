import type { ReactNode } from 'react';

import { cx } from '../classes';

export type KpiProps = {
  name: string;
  value: ReactNode;
  sub?: ReactNode;
  subTone?: 'muted' | 'success' | 'danger' | 'warning';
};

const tons = { muted: 'text-muted', success: 'text-success', danger: 'text-danger', warning: 'text-warning' };

export function Kpi({ name, value, sub, subTone = 'muted' }: KpiProps) {
  return (
    <div className="flex flex-col gap-1.5 rounded-card border border-line bg-surface p-[18px]">
      <span className="text-[13px] text-muted">{name}</span>
      <strong className="font-display text-[26px]">{value}</strong>
      {sub && <span className={cx('text-xs', tons[subTone])}>{sub}</span>}
    </div>
  );
}
