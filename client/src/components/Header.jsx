import { NavLink } from 'react-router-dom';
import {
  ChartNoAxesColumn, ChevronDown, Crown, Download, Flame, ListChecks, LockKeyhole, Moon, Sun,
} from 'lucide-react';

export default function Header({ user, account, switchAccount, dark, toggleTheme }) {
  const initials = user.username.split(' ').map(word => word[0]).join('').slice(0, 2);
  const lock = !user.isPremium && <LockKeyhole size={13} aria-label="Pro only" />;

  return (
    <header>
      <div className="bar">
        <div className="brand"><span><Flame fill="white" size={24} /></span>HabitForge</div>
        <nav>
          <NavLink to="/habits"><ListChecks size={18} />My habits</NavLink>
          <NavLink to="/analytics"><ChartNoAxesColumn size={18} />Analytics{lock}</NavLink>
          <NavLink to="/export"><Download size={17} />Export{lock}</NavLink>
        </nav>
        <NavLink className="plan-link" to="/upgrade">
          <Crown size={16} />{user.isPremium ? 'Pro' : 'Upgrade'}
        </NavLink>
        <button className="theme" onClick={toggleTheme} aria-label={dark ? 'Use light theme' : 'Use dark theme'}>
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <label className="identity">
          <span>{initials}</span>
          <select aria-label="Demo account" value={account} onChange={event => switchAccount(event.target.value)}>
            {user.accounts.map(item => <option key={item.key} value={item.key}>{item.username}</option>)}
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
    </header>
  );
}
