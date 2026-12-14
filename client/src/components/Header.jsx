import { Link, NavLink } from 'react-router';
import { ChevronDown, Crown, LockKeyhole, Moon, Sun } from 'lucide-react';

export default function Header({ user, account, switchAccount, dark, toggleTheme }) {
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
          {user && <>
            <NavLink className="plan-link" to="/upgrade">
              <Crown size={15} />{user.isPremium ? 'Pro' : 'Upgrade'}
            </NavLink>
            <label className="identity" title={user.username + ' · Switch demo account'}>
              <span>{initials}</span>
              <select aria-label="Demo account" value={account} onChange={event => switchAccount(event.target.value)}>
                {user.accounts.map(item => <option key={item.key} value={item.key}>{item.username}</option>)}
              </select>
              <ChevronDown size={15} />
            </label>
          </>}
        </div>
      </div>
    </header>
  );
}
