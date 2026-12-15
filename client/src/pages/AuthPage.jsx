import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight, Eye, EyeOff, UserRound } from 'lucide-react';
import { request, useResource } from '../api';
import './AuthPage.css';

function Credentials({ mode, onSuccess, needsPassword = true }) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const register = mode === 'register';
  const demo = mode === 'demo';

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      await request(null, 'auth/' + mode, { method: 'POST', body });
      onSuccess();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="credentials" onSubmit={submit}>
      {register && <label>Username
        <input name="username" autoComplete="username" required minLength={2} maxLength={40} placeholder="Your name" />
      </label>}
      {!demo && <label>Email address
        <input name="email" type="email" autoComplete={register ? 'email' : 'username'}
          required maxLength={254} placeholder="you@example.com" />
      </label>}
      {needsPassword && <div>
        <label htmlFor="access-password">{demo ? 'Demo password' : 'Password'}</label>
        <div className="secret-field">
          <input id="access-password" name="password" type={visible ? 'text' : 'password'}
            autoComplete={register ? 'new-password' : 'current-password'} required
            minLength={register ? 15 : 1} maxLength={demo ? undefined : 128}
            placeholder={register ? 'At least 15 characters' : 'Enter password'} />
          <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}>
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>
        {busy ? 'Please wait…' : demo ? 'Open demo' : register ? 'Create account' : 'Sign in'}
        <ArrowRight size={18} />
      </button>
    </form>
  );
}

function DemoForm({ onSuccess }) {
  const { data, error, refresh } = useResource(null, 'auth/demo');
  if (error) return <p role="alert">{error.message} <button onClick={refresh}>Retry</button></p>;
  if (!data) return <p role="status">Loading demo…</p>;
  return <Credentials mode="demo" onSuccess={onSuccess} needsPassword={data.passwordRequired} />;
}

export default function AuthPage({ onSuccess }) {
  const { pathname, state, search } = useLocation();
  const register = pathname === '/register';
  const demo = !register && new URLSearchParams(search).has('demo');

  return (
    <section className="auth-page">
      <div className="auth-art" aria-hidden="true">
        <img src="/anubis.png" alt="" />
      </div>
      <div className="auth-content">
        <p className="eyebrow">HabitForge {demo && ' / Demo'}</p>
        <h1>{register ? 'Start today' : demo ? 'Explore the demo' : 'Welcome back'}<em>.</em></h1>
        <p className="auth-intro">{demo ? 'Explore two shared profiles. Changes are visible to other visitors, so keep personal details out of the demo.'
          : register ? 'Create a free account to start tracking your own habits.'
          : 'Sign in to pick up where you left off.'}</p>
        {demo ? <DemoForm onSuccess={onSuccess} /> :
          <Credentials key={pathname} mode={register ? 'register' : 'login'} onSuccess={onSuccess} />}
        {!demo && <Link to="/login?demo" state={state} className="demo-link">
          <UserRound size={17} /> Sign in as demo user
        </Link>}
        <p className="auth-alt">{register || demo ?
          <Link to="/login" state={state}>Back to sign in</Link> :
          <>New to HabitForge? <Link to="/register" state={state}>Create account</Link></>}</p>
      </div>
    </section>
  );
}
