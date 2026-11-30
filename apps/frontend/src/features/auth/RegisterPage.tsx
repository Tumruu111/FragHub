import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../shared/api';
import { LanguageSwitch, useLang } from '../../shared/i18n';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { t: dict, lang } = useLang();
  const t = dict.auth;
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) {
      setError('All fields required.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        lang,
      });
      navigate('/login');
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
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
            {t.createTitle}
          </p>
        </div>
        <div
          className="p-8 space-y-5"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
          }}
        >
          <Input
            label={t.name}
            placeholder={t.namePlaceholder}
            value={form.name}
            onChange={set('name')}
          />
          <Input
            label={t.email}
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={set('email')}
          />
          <Input
            label={t.password}
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={set('password')}
          />
          <Input
            label={t.confirm}
            type="password"
            placeholder="••••••••"
            value={form.confirm}
            onChange={set('confirm')}
          />
          {error && (
            <p className="text-xs" style={{ color: '#f87171' }}>
              {dict.error(error)}
            </p>
          )}
          <Button
            onClick={handleRegister}
            loading={loading}
            className="w-full mt-2"
            size="lg"
          >
            {t.create}
          </Button>
        </div>
        <p
          className="text-center text-xs uppercase tracking-widest"
          style={{ color: 'var(--text-dim)' }}
        >
          {t.haveAccount}{' '}
          <Link to="/login" style={{ color: 'var(--gold)' }}>
            {t.signIn}
          </Link>
        </p>
      </div>
    </div>
  );
};
