import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../../shared/api';
import { clearToken } from '../../shared/auth';
import { useT } from '../../shared/i18n';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';
import { AuthLayout } from './AuthLayout';

// Opened from the emailed link, which has the token after a #
export const ResetPasswordPage = () => {
  const dict = useT();
  const t = dict.auth;
  const token = useLocation().hash.slice(1);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      // Every earlier login has ended, this browser's too
      clearToken();
      setDone(true);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={t.resetTitle}
      footer={
        done ? (
          <Link to="/login" style={{ color: 'var(--gold)' }}>
            {t.signIn}
          </Link>
        ) : (
          <Link to="/forgot-password" style={{ color: 'var(--gold)' }}>
            {t.newLink}
          </Link>
        )
      }
    >
      {done ? (
        <p role="status" className="text-sm leading-relaxed">
          {t.resetDone}
        </p>
      ) : (
        <form onSubmit={save} noValidate className="space-y-5">
          <Input
            label={t.newPassword}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label={t.confirm}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {error && (
            <p role="alert" className="text-sm" style={{ color: '#f87171' }}>
              {dict.error(error)}
            </p>
          )}
          <Button type="submit" loading={loading} className="w-full" size="lg">
            {t.savePassword}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
};
