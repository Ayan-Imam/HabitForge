import { useState } from 'react';
import { request } from '../api';
import { Link, NavLink, useNavigate } from 'react-router';
import { ChevronDown, LogOut, Crown, LockKeyhole, Moon, Sun } from 'lucide-react';

export default function Header({ user, refresh, dark, toggleTheme }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function changeSession(key) {
    setMessage('');
    setBusy(true);
    try {
      await request(user._id, key ? 'auth/switch' : 'auth/logout', {
        method: 'POST', body: key ? { key } : {},
      });
      refresh();
      navigate(key ? '/dashboard' : '/login', { replace: true });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  const initials = user?.username.split(' ').map(word => word[0]).join('').slice(0, 2);
  const lock = user && !user.isPremium && <LockKeyhole size={13} aria-label="Pro only" />;

  return (
    <header>
      <div className="bar">
        <Link className="brand" to="/">
          <img src={process.env.PUBLIC_URL + '/anubis.png'} width="48" height="72" alt="" />HabitForge
        </Link>
        <nav aria-label="Main">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/analytics">Analytics{lock}</NavLink>
          <NavLink to="/export">Export{lock}</NavLink>
        </nav>
        <div className="profile">
          <button className="theme" onClick={toggleTheme} aria-label={dark ? 'Use light theme' : 'Use dark theme'}>
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          {!user ? <Link className="plan-link" to="/login">Sign in</Link> : <>
            <NavLink className="plan-link" to="/upgrade">
              <Crown size={15} />{user.isPremium ? 'Pro' : 'Upgrade'}
            </NavLink>
            {user.demoAccount ? <label className="identity" title={user.username + ' · Switch demo account'}>
              <span>{initials}</span>
              <select aria-label="Demo account" disabled={busy} value={user.demoAccount} onChange={event => changeSession(event.target.value)}>
                {user.accounts.map(item => <option key={item.key} value={item.key}>{item.username}</option>)}
              </select>
              <ChevronDown size={15} />
            </label> : <span className="identity" title={user.username}><span>{initials}</span></span>}
            <button className="sign-out" disabled={busy} onClick={() => changeSession()}
              title={'Sign out of ' + user.username} aria-label="Sign out"><LogOut size={19} /></button>
          </>}
        </div>
      </div>
      {message && <p role="alert">{message}</p>}
    </header>
  );
}
