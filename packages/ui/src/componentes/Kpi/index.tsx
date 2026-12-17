import type { ReactNode } from 'react';

import { useKpi, type KpiTone } from './container';
import './style.css';

export type KpiProps = {
  name: string;
  value: ReactNode;
  sub?: ReactNode;
  subTone?: KpiTone;
};

export function Kpi({ name, value, sub, subTone = 'muted' }: KpiProps) {
  const { classeSub } = useKpi(subTone);
  return (
    <div className="ts-kpi">
      <span className="ts-kpi__nome">{name}</span>
      <strong className="ts-kpi__valor">{value}</strong>
      {sub && <span className={classeSub}>{sub}</span>}
    </div>
  );
}
