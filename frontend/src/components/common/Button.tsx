import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md';
  children?: ReactNode;
}

export function Button({ variant = 'secondary', size = 'md', className = '', children, type = 'button', ...rest }: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2';
  const variants: Record<Variant, string> = {
    primary: 'bg-accent text-accent-ink hover:opacity-90',
    secondary: 'border border-border bg-surface text-ink hover:bg-bg-secondary',
    ghost: 'text-secondary hover:bg-surface',
    danger: 'bg-red-600 text-white hover:opacity-90',
  };
  const sizes: Record<string, string> = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
  };
  return (
    <button type={type} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
}
