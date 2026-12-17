import type { ButtonHTMLAttributes } from 'react';

import { cx, foco } from '../classes';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
};

const variantes: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white border-transparent',
  secondary: 'bg-surface text-ink border-line-strong',
  ghost: 'bg-transparent text-ink-soft border-transparent',
  danger: 'bg-surface text-danger border-danger-line',
};

export const classesDoBotao = (variant: ButtonVariant = 'primary', size: 'md' | 'sm' = 'md') =>
  cx(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-input border font-semibold no-underline',
    'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
    size === 'md' ? 'min-h-[42px] px-4 text-sm' : 'min-h-[34px] px-3 text-[13px]',
    variantes[variant],
    foco,
  );

export function Button({ variant = 'primary', size = 'md', type = 'button', className, ...props }: ButtonProps) {
  return <button type={type} className={cx(classesDoBotao(variant, size), className)} {...props} />;
}
