import { useEffect, useState } from 'react';
import { CalendarDays, ChevronDown, Layers } from 'lucide-react';
import { dailyActivity } from './activity';
import { Consistency, Summary } from './Charts';
import ActivityHeatmap from './ActivityHeatmap';
import {
  Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement, Filler, Tooltip,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Filler, Tooltip);

const demoId = '000000000000000000000004';
const userId = new URLSearchParams(window.location.search).get('userId') || demoId;
const api = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

function useHabits() {
  const [habits, setHabits] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(api + '/api/habits?userId=' + encodeURIComponent(userId), {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Unable to load habit history.');
        const records = await response.json();
        if (!controller.signal.aborted) {
          setHabits(records);
          setError('');
        }
      } catch (error) {
        if (!controller.signal.aborted) setError('Could not load activity. Check the API connection.');
      }
    }
    load();
    window.addEventListener('focus', load);
    return () => {
      controller.abort();
      window.removeEventListener('focus', load);
    };
  }, [attempt]);

  return { habits, error, retry: () => setAttempt(value => value + 1) };
}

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

export default function Dashboard() {
  const { habits, error, retry } = useHabits();
  const [selected, setSelected] = useState('');
  const [period, setPeriod] = useState('30');

  if (error) return <main role="alert">{error} <button onClick={retry}>Retry</button></main>;
  if (!habits) return <main role="status">Loading activity…</main>;
  if (!habits.length) return <main>No habits yet. Create a habit to start tracking your activity.</main>;
  return (
    <main>
      <Analytics habits={habits} selected={selected} setSelected={setSelected}
        period={period} setPeriod={setPeriod} />
    </main>
  );
}
