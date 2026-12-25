import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LanguageSwitch } from '../../shared/i18n';

// The page around the sign-in, sign-up and password forms
export const AuthLayout = ({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) => (
  <div
    className="min-h-screen flex items-center justify-center px-4"
    style={{ background: 'var(--bg)' }}
  >
    <div
      className="absolute inset-0 opacity-5 pointer-events-none"
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, var(--gold) 0px, var(--gold) 1px, transparent 1px, transparent 80px), repeating-linear-gradient(90deg, var(--gold) 0px, var(--gold) 1px, transparent 1px, transparent 80px)',
      }}
    />
    <div className="absolute top-5 right-5 z-10">
      <LanguageSwitch />
    </div>
    <div className="relative w-full max-w-sm fade-up space-y-8">
      <div className="text-center space-y-3">
        <Link
          to="/"
          className="font-display text-3xl tracking-[0.3em]"
          style={{ color: 'var(--gold)' }}
        >
          VERITAS PARFUMS
        </Link>
        <p
          className="text-xs uppercase tracking-[0.3em]"
          style={{ color: 'var(--text-dim)' }}
        >
          {title}
        </p>
      </div>
      <div
        className="p-8 space-y-5"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
        }}
      >
        {children}
      </div>
      {footer && (
        <p
          className="text-center text-xs uppercase tracking-widest"
          style={{ color: 'var(--text-dim)' }}
        >
          {footer}
        </p>
      )}
    </div>
  </div>
);
