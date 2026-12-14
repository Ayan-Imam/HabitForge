import { Link } from 'react-router';
import { ArrowUpRight, Crown } from 'lucide-react';
import { useResource } from '../api';
import { bestStreak } from './activity';
import HabitDialog from './HabitDialog';
import MonthGrid from './MonthGrid';
import './HabitDetails.css';

function History({ habit, account }) {
  const { data, error, refresh } = useResource(account, 'analytics');
  if (error) return <p role="alert">{error.message} <button onClick={refresh}>Retry</button></p>;
  if (!data) return <p role="status">Loading history…</p>;
  const record = data.find(item => item._id === habit._id);
  if (!record) return <p>History unavailable.</p>;

  const best = bestStreak(record.completionHistory, habit.frequency);
  return (
    <>
      <p className="personal-best">
        Personal best <b>{best}</b>
        {habit.frequency === 'weekly' ? ' week' : ' day'}{best === 1 ? '' : 's'}
      </p>
      <MonthGrid history={record.completionHistory} />
      <Link className="detail-link" to={'/analytics?habit=' + habit._id}>
        View analytics <ArrowUpRight size={17} />
      </Link>
    </>
  );
}

export default function HabitDetails({ account, user, habit, onDismiss }) {
  const weekly = habit.frequency === 'weekly';
  return (
    <HabitDialog title={habit.title} onDismiss={onDismiss}>
      <div className="streak-detail">
        <strong>{habit.streak}</strong>
        <p className="eyebrow">{weekly ? 'Week' : 'Day'} streak</p>
        <p>{weekly ? 'Weekly' : 'Daily'} · {habit.completionCount} total {habit.completionCount === 1 ? 'check-in' : 'check-ins'}</p>
      </div>
      {user.isPremium
        ? <History habit={habit} account={account} />
        : <Link className="detail-link" to="/upgrade"><Crown size={17} /> Unlock monthly history with Pro</Link>}
    </HabitDialog>
  );
}
