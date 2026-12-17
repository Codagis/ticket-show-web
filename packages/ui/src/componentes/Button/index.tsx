import type { ButtonHTMLAttributes } from 'react';

import { useButton, type ButtonSize, type ButtonVariant } from './container';
import './style.css';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant = 'primary', size = 'md', type = 'button', className, ...props }: ButtonProps) {
  const { classe } = useButton({ variant, size, className });
  return <button type={type} className={classe} {...props} />;
}
