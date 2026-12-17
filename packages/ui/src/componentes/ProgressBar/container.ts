export function useProgressBar({ value, max }: { value: number; max: number }) {
  const parte = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return { largura: `${parte}%` };
}
