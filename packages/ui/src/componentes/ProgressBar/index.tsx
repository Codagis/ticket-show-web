import { useProgressBar } from './container';
import './style.css';

export type ProgressBarProps = { value: number; max: number; label: string };

export function ProgressBar({ value, max, label }: ProgressBarProps) {
  const { largura } = useProgressBar({ value, max });
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="ts-progresso">
      <span className="ts-progresso__parte" style={{ width: largura }} />
    </div>
  );
}
