export type KpiTone = 'muted' | 'success' | 'danger' | 'warning';

export function useKpi(subTone: KpiTone) {
  return { classeSub: `ts-kpi__sub ts-kpi__sub--${subTone}` };
}
