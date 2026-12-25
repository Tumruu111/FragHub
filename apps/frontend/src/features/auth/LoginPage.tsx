import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../shared/api';
import { setToken } from '../../shared/auth';
import { useLang } from '../../shared/i18n';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';
import { AuthLayout } from './AuthLayout';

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
    <AuthLayout
      title={t.signInTitle}
      footer={
        <>
          {t.noAccount}{' '}
          <Link to="/register" style={{ color: 'var(--gold)' }}>
            {t.createOne}
          </Link>
        </>
      }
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
      <p className="text-center text-sm">
        <Link to="/forgot-password" style={{ color: 'var(--text-muted)' }}>
          {t.forgot}
        </Link>
      </p>
    </AuthLayout>
  );
};
