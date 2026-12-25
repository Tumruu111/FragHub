import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../shared/api';
import { useLang } from '../../shared/i18n';
import { Input } from '../../shared/components/Input';
import { Button } from '../../shared/components/Button';
import { AuthLayout } from './AuthLayout';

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
    <AuthLayout
      title={t.createTitle}
      footer={
        <>
          {t.haveAccount}{' '}
          <Link to="/login" style={{ color: 'var(--gold)' }}>
            {t.signIn}
          </Link>
        </>
      }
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
    </AuthLayout>
  );
};
