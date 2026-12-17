import { cx } from '../../logica/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'sm';

export function classesDoBotao(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra?: string): string {
  return cx('ts-botao', `ts-botao--${variant}`, size === 'sm' && 'ts-botao--sm', extra);
}

export function useButton({ variant, size, className }: { variant: ButtonVariant; size: ButtonSize; className?: string | undefined }) {
  return { classe: classesDoBotao(variant, size, className) };
}
