import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowUpRight, Award, Check, Circle, Flame, Plus, X } from 'lucide-react';
import StreakBadges from '../components/StreakBadges';
import { request, useResource } from '../api';

export default function HabitsPage({ account, user, refreshAccount }) {
  const { data: habits, error, refresh } = useResource(account, 'habits');
  const [creating, setCreating] = useState(false);
  const [unlocked, setUnlocked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function save(path, body) {
    setBusy(true);
    setMessage('');
    try {
      const result = await request(account, path, { method: 'POST', body });
      if (result.unlockedBadge) {
        setUnlocked(result.unlockedBadge);
        refreshAccount({ background: true });
      }
      setCreating(false);
      refresh();
    } catch (failure) {
      setMessage(failure.message);
      if (failure.status === 409 || failure.status === 403) refresh();
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p role="alert">{error.message} <button onClick={refresh}>Retry</button></p>;
  if (!habits) return <p role="status">Loading habits…</p>;

  const atLimit = !user.isPremium && habits.length >= user.freeLimit;
  const done = habits.filter(habit => habit.completionHistory.length).length;

  return (
    <>
      <div className="toolbar">
        <h1>My habits</h1>
        {atLimit ? <Link className="primary" to="/upgrade">Upgrade for more</Link> :
          <button className="primary" onClick={() => setCreating(true)} disabled={creating}>
            <Plus size={18} />New habit
          </button>}
      </div>
      {creating && !atLimit && (
        <form className="panel new-habit" onSubmit={event => {
          event.preventDefault();
          save('habits', Object.fromEntries(new FormData(event.currentTarget)));
        }}>
          <input name="title" required placeholder="Habit name" aria-label="Habit name" />
          <select name="frequency" aria-label="Frequency">
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
          <input type="color" name="color" aria-label="Habit color" defaultValue="#6455ed" />
          <button type="button" disabled={busy} onClick={() => setCreating(false)}>Cancel</button>
          <button className="primary" disabled={busy}>Create</button>
        </form>
      )}
      {message && <p role="alert">{message}</p>}
      {unlocked && (
        <div className="badge-notice" role="status">
          <Award size={22} />
          <strong>You earned the {unlocked}-day streak badge!</strong>
          <button onClick={() => setUnlocked(null)} aria-label="Dismiss badge notification"><X size={18} /></button>
        </div>
      )}
      {user.badges && <StreakBadges badges={user.badges} habits={habits} />}
      <section className="panel habit-list">
        <div className="panel-heading">
          <h2>Today</h2><span>{done} of {habits.length} complete</span>
        </div>
        <progress value={done} max={habits.length || 1} aria-label="Habits completed today" />
        {!habits.length && <p>No habits yet. Create a habit to start tracking your activity.</p>}
        {habits.map(habit => {
          const completed = habit.completionHistory.length > 0;
          return (
            <div className="habit-row" key={habit._id}>
              <button className="check-in" style={{ color: habit.color }}
                disabled={completed || busy} onClick={() => save('habits/' + habit._id + '/check-in')}
                aria-label={(completed ? 'Completed ' : 'Check in for ') + habit.title}>
                {completed ? <Check /> : <Circle />}
              </button>
              <div>
                <strong>{habit.title}</strong>
                <p>{habit.frequency === 'weekly' ? 'Weekly' : 'Daily'} · {habit.completionCount} check-ins</p>
              </div>
              <span><Flame size={16} />{habit.streak} {habit.frequency === 'weekly' ? 'week' : 'day'} streak</span>
              {user.isPremium && <Link aria-label={'View analytics for ' + habit.title}
                to={'/analytics?habit=' + habit._id}><ArrowUpRight size={20} /></Link>}
            </div>
          );
        })}
      </section>
      {!user.isPremium && <div className="panel usage">
        <div><h2>Free plan</h2><p>{habits.length} habits · Free includes up to {user.freeLimit}.</p></div>
        <Link to="/upgrade">Explore Pro <ArrowUpRight size={16} /></Link>
      </div>}
    </>
  );
}
