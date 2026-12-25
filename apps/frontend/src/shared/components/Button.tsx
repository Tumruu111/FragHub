import type { FC, ButtonHTMLAttributes } from 'react';

type Variant = 'gold' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const styles: Record<Variant, React.CSSProperties> = {
  gold: {
    background: 'var(--gold)',
    color: '#14110d',
    fontWeight: 500,
  },
  outline: {
    background: 'transparent',
    color: 'var(--gold)',
    border: '1px solid var(--border-gold)',
  },
  ghost: { background: 'transparent', color: 'var(--text-muted)' },
  danger: {
    background: 'transparent',
    color: '#f87171',
    border: '1px solid rgba(248,113,113,0.3)',
  },
};

const sizes: Record<Size, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-sm',
  lg: 'px-9 py-4 text-base',
};

export const Button: FC<ButtonProps> = ({
  variant = 'gold',
  size = 'md',
  loading,
  disabled,
  className = '',
  children,
  style,
  ...props
}) => (
  <button
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center gap-2 transition enabled:hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed ${sizes[size]} ${className}`}
    style={{ ...styles[variant], ...style }}
    {...props}
  >
    {loading && (
      <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
    )}
    {children}
  </button>
);
