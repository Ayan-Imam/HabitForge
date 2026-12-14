import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { useResource } from '../api';
import { CalendarDays, ChevronDown, Layers } from 'lucide-react';
import { dailyActivity } from './activity';
import { Consistency, Summary } from './Charts';
import ActivityHeatmap from './ActivityHeatmap';
import {
  Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement, Filler, Tooltip,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Filler, Tooltip);

function Filter({ icon: Icon, label, value, onChange, children }) {
  return (
    <label className="filter">
      <Icon size={17} />
      <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
        {children}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}

function Analytics({ habits, selected, setSelected, period, setPeriod, dark }) {
  const habit = habits.find(item => item._id === selected);
  const activity = dailyActivity(habit ? [habit] : habits, new Date());
  const days = activity.slice(-period);

  return (
    <>
      <div className="toolbar">
        <h1>Analytics</h1>
        <div className="filters">
          <Filter icon={Layers} label="Habit" value={habit?._id || ''} onChange={setSelected}>
            <option value="">All habits</option>
            {habits.map(item => <option key={item._id} value={item._id}>{item.title}</option>)}
          </Filter>
          <Filter icon={CalendarDays} label="Time range" value={period} onChange={setPeriod}>
            {[7, 30, 90].map(n => <option key={n} value={n}>Last {n} days</option>)}
          </Filter>
        </div>
      </div>
      <Summary days={days} />
      <Consistency days={days} dark={dark} />
      <ActivityHeatmap days={activity} />
    </>
  );
}

export default function Dashboard({ account, dark }) {
  const { data: habits, error, refresh } = useResource(account, 'analytics');
  const [params, setParams] = useSearchParams();
  const [period, setPeriod] = useState(account === 'demo' ? '90' : '30');

  if (error?.status === 403) return <Navigate to="/upgrade" replace />;
  if (error) return <p role="alert">{error.message} <button onClick={refresh}>Retry</button></p>;
  if (!habits) return <p role="status">Loading activity…</p>;
  if (!habits.length) return <p>No habits yet. Create a habit to start tracking your activity.</p>;

  return (
    <Analytics habits={habits} selected={params.get('habit')}
      setSelected={id => setParams(id ? { habit: id } : {}, { replace: true })}
      period={period} setPeriod={setPeriod} dark={dark} />
  );
}
