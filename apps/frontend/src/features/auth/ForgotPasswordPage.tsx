import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../shared/api';
import { useT } from '../../shared/i18n';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';
import { AuthLayout } from './AuthLayout';

export const ForgotPasswordPage = () => {
  const dict = useT();
  const t = dict.auth;
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={t.forgotTitle}
      footer={
        <Link to="/login" style={{ color: 'var(--gold)' }}>
          {t.backToSignIn}
        </Link>
      }
    >
      {sent ? (
        <p role="status" className="text-sm leading-relaxed">
          {t.resetSent(email.trim())}
        </p>
      ) : (
        <form onSubmit={send} noValidate className="space-y-5">
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {t.forgotHelp}
          </p>
          <Input
            label={t.email}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error && (
            <p role="alert" className="text-xs" style={{ color: '#f87171' }}>
              {dict.error(error)}
            </p>
          )}
          <Button type="submit" loading={loading} className="w-full" size="lg">
            {t.sendLink}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
};
