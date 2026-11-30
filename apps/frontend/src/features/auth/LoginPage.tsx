import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../shared/api';
import { setToken } from '../../shared/auth';
import { LanguageSwitch, useLang } from '../../shared/i18n';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { t: dict, chosen, adoptLang } = useLang();
  const t = dict.auth;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('All fields required.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        email,
        password,
        lang: chosen ?? undefined,
      });
      setToken(res.data.token);
      adoptLang(res.data.user.lang);
      navigate('/');
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Login failed.');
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
            {t.signInTitle}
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
            label={t.email}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label={t.password}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
          {error && (
            <p className="text-xs" style={{ color: '#f87171' }}>
              {dict.error(error)}
            </p>
          )}
          <Button
            onClick={handleLogin}
            loading={loading}
            className="w-full mt-2"
            size="lg"
          >
            {t.signIn}
          </Button>
        </div>
        <p
          className="text-center text-xs uppercase tracking-widest"
          style={{ color: 'var(--text-dim)' }}
        >
          {t.noAccount}{' '}
          <Link to="/register" style={{ color: 'var(--gold)' }}>
            {t.createOne}
          </Link>
        </p>
      </div>
    </div>
  );
};
