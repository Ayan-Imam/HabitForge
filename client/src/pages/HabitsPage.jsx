import { useState } from 'react';
import { format } from 'date-fns';
import { Link } from 'react-router';
import { ArrowUpRight, Award, X, Zap } from 'lucide-react';
import StreakBadges from '../components/StreakBadges';
import StreakRings from '../components/StreakRings';
import HabitDetails from '../components/HabitDetails';
import NewHabit from '../components/NewHabit';
import Today from '../components/Today';
import { request, useResource } from '../api';
import './HabitsPage.css';

export default function HabitsPage({ account, user, refreshAccount }) {
  const { data: habits, error, refresh } = useResource(account, 'habits');
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState(null);
  const [unlocked, setUnlocked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function save(path, body) {
    setBusy(true);
    setMessage('');
    try {
      const result = await request(account, path, { method: 'POST', body });
      if (result.unlockedBadge) setUnlocked(result.unlockedBadge);
      setCreating(false);
      refresh({ background: true });
      refreshAccount({ background: true });
    } catch (failure) {
      setMessage(failure.message);
      if (failure.status === 409 || failure.status === 403) {
        refresh({ background: true });
        refreshAccount({ background: true });
      }
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p role="alert">{error.message} <button onClick={refresh}>Retry</button></p>;
  if (!habits) return <p role="status">Loading habits…</p>;

  const atLimit = !user.isPremium && habits.length >= user.freeLimit;
  const done = habits.filter(habit => habit.completionHistory.length).length;
  const active = habits.find(habit => habit._id === selected);
  const showForm = creating && !atLimit;
  const select = habit => setSelected(habit._id);

  return (
    <>
      {message && !showForm && <p role="alert">{message}</p>}
      {unlocked && (
        <div className="badge-notice" role="status">
          <Award size={22} />
          <strong>You earned the {unlocked}-day streak badge!</strong>
          <button onClick={() => setUnlocked(null)} aria-label="Dismiss badge notification"><X size={18} /></button>
        </div>
      )}
      <div className="dashboard">
        <section className="momentum">
          <p className="eyebrow">{format(new Date(), 'EEEE, MMMM d')}</p>
          <h1>Momentum<span>.</span></h1>
          <div className="day-summary">
            <strong>{done && done === habits.length ? 'Day complete' : done + ' of ' + habits.length + ' complete'}</strong>
            {Number.isFinite(user.xp) && <>
              <span>Level {user.level}</span>
              <span><Zap size={15} />{user.xp.toLocaleString()} XP</span>
            </>}
          </div>
          <StreakRings habits={habits} onSelect={select} />
        </section>
        <Today habits={habits} pro={user.isPremium} busy={busy} atLimit={atLimit}
          onNew={() => { setMessage(''); setCreating(true); }} onSelect={select}
          onCheck={habit => save('habits/' + habit._id + '/check-in')} />
      </div>
      {user.badges && <StreakBadges badges={user.badges} habits={habits} />}
      {!user.isPremium && <div className="panel usage">
        <div><h2>Free plan</h2><p>{habits.length} habits · Free includes up to {user.freeLimit}.</p></div>
        <Link to="/upgrade">Explore Pro <ArrowUpRight size={16} /></Link>
      </div>}
      {showForm && <NewHabit busy={busy} message={message}
        onDismiss={() => { setCreating(false); setMessage(''); }} onSave={body => save('habits', body)} />}
      {active && <HabitDetails user={user} account={account} habit={active} onDismiss={() => setSelected(null)} />}
    </>
  );
}
