import { cx } from '../../logica/cx';

export type TagTone = 'neutral' | 'muted' | 'info' | 'success' | 'warning' | 'danger' | 'purple';

export function useTag({ tone, className }: { tone: TagTone; className?: string | undefined }) {
  return { classe: cx('ts-tag', `ts-tag--${tone}`, className) };
}
