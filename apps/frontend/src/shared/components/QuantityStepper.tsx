import { Minus, Plus } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useT } from '../i18n';

interface QuantityStepperProps {
  value: number;
  max: number;
  min?: number;
  onChange: (value: number) => void;
  size?: 'sm' | 'md';
}

export const QuantityStepper = ({
  value,
  max,
  min = 1,
  onChange,
  size = 'md',
}: QuantityStepperProps) => {
  const t = useT().cart;
  const box = size === 'sm' ? '2rem' : '2.75rem';
  const button = (disabled: boolean): CSSProperties => ({
    width: box,
    height: size === 'sm' ? box : '3.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    color: disabled ? 'var(--border)' : 'var(--text-muted)',
    cursor: disabled ? 'default' : 'pointer',
  });

  return (
    <div
      role="group"
      aria-label={t.quantity}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        alignSelf: 'flex-start',
        border: '1px solid var(--border)',
      }}
    >
      <button
        type="button"
        aria-label={t.decrease}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        style={button(value <= min)}
      >
        <Minus size={size === 'sm' ? 11 : 13} />
      </button>
      <span
        aria-live="polite"
        style={{
          minWidth: box,
          textAlign: 'center',
          fontSize: size === 'sm' ? '0.875rem' : '1rem',
          color: 'var(--text)',
        }}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label={t.increase}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        style={button(value >= max)}
      >
        <Plus size={size === 'sm' ? 11 : 13} />
      </button>
    </div>
  );
};
