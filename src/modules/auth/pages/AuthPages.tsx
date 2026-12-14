import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Field } from '@/shared/ui';
import { routes } from '@/shared/config/routes';
import { useAuth } from '../context/useAuth';
import s from './AuthPage.module.scss';

type AuthMode = 'login' | 'register';

function AuthPage({ mode }: { mode: AuthMode }) {
  const { isAuthenticated, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const destination = (location.state as { from?: string } | null)?.from;
  const safeDestination = destination?.startsWith('/') && !destination.startsWith('//') ? destination : routes.home;

  if (isAuthenticated) return <Navigate to={safeDestination} replace />;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'register') await register({ username, email, password });
      else await login({ login: identity, password });
      void navigate(safeDestination, { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось войти в аккаунт.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className={s.wrap}>
      <div className={s.card}>
        <aside className={s.aside}>
          <span className={s.orbOne} />
          <span className={s.orbTwo} />
          <h2>Собирай то, что вдохновляет.</h2>
          <p>Твои идеи, любимые изображения и визуальные коллекции — в одном красивом месте.</p>
        </aside>
        <div className={s.formArea}>
          <span className="page-eyebrow">Добро пожаловать в Moodboard</span>
          <h1 className={s.title}>{mode === 'login' ? 'С возвращением!' : 'Создать аккаунт'}</h1>
          <p className={s.description}>
            {mode === 'login'
              ? 'Войди, чтобы сохранять идеи и создавать коллекции.'
              : 'Присоединяйся и начни собирать свою визуальную библиотеку.'}
          </p>
          <form className={s.form} onSubmit={(event) => void submit(event)}>
            {mode === 'register' && (
              <>
                <Field
                  label="Имя пользователя"
                  name="username"
                  autoComplete="username"
                  value={username}
                  required
                  minLength={3}
                  maxLength={30}
                  pattern="[A-Za-z0-9_]+"
                  placeholder="например, artlover"
                  onChange={(event) => setUsername(event.target.value)}
                />
                <Field
                  label="Электронная почта"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  required
                  placeholder="you@example.com"
                  onChange={(event) => setEmail(event.target.value)}
                />
              </>
            )}
            {mode === 'login' && (
              <Field
                label="Email или имя пользователя"
                name="identity"
                required
                value={identity}
                autoComplete="username"
                placeholder="you@example.com"
                onChange={(event) => setIdentity(event.target.value)}
              />
            )}
            <Field
              label="Пароль"
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={mode === 'register' ? 8 : undefined}
              required
              value={password}
              placeholder={mode === 'register' ? 'Минимум 8 символов' : 'Введите пароль'}
              onChange={(event) => setPassword(event.target.value)}
            />
            {error && <Alert>{error}</Alert>}
            <Button type="submit" disabled={busy} full>
              {busy ? 'Пожалуйста, подождите...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
            </Button>
          </form>
          <p className={s.foot}>
            {mode === 'login' ? 'Ещё нет аккаунта?' : 'Уже есть аккаунт?'}{' '}
            <Link to={mode === 'login' ? routes.register : routes.login} state={location.state}>
              {mode === 'login' ? 'Создать аккаунт' : 'Войти'}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export function LoginPage() {
  return <AuthPage mode="login" />;
}
export function RegisterPage() {
  return <AuthPage mode="register" />;
}
