import { useEffect, useState } from 'react';
import {
  ArrowUpRight, CalendarDays, ChartNoAxesColumn, ChevronDown, Flame, Layers, ListChecks, Moon, Sun,
} from 'lucide-react';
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

function Header({ showHabits, setShowHabits, dark, toggleTheme }) {
  const demo = userId === demoId;
  return (
    <header>
      <div className="bar">
        <div className="brand"><span><Flame fill="white" size={24} /></span>HabitForge</div>
        <nav>
          <button aria-pressed={!showHabits} onClick={() => setShowHabits(false)}>
            <ChartNoAxesColumn size={18} />Analytics
          </button>
          <button aria-pressed={showHabits} onClick={() => setShowHabits(true)}>
            <ListChecks size={18} />My habits
          </button>
        </nav>
        <button className="theme" onClick={toggleTheme} aria-label={dark ? 'Use light theme' : 'Use dark theme'}>
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <div className="identity">
          <span>{demo ? 'DU' : 'HF'}</span>{demo ? 'Demo User' : 'My account'}
        </div>
      </div>
    </header>
  );
}

function HabitList({ habits, open }) {
  return (
    <>
      <h1>My habits</h1>
      <section className="panel habit-list">
        {habits.map(habit => (
          <button key={habit._id} onClick={() => open(habit._id)}>
            <i style={{ backgroundColor: habit.color }} />
            <strong>{habit.title}</strong>
            <span>{habit.completionHistory.length} check-ins</span>
            <span>{habit.streak} {habit.frequency === 'weekly' ? 'week' : 'day'} streak</span>
            <ArrowUpRight size={18} />
          </button>
        ))}
      </section>
    </>
  );
}

export default function Dashboard() {
  const { habits, error, retry } = useHabits();
  const [selected, setSelected] = useState('');
  const [period, setPeriod] = useState('30');

  const [showHabits, setShowHabits] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  function toggleTheme() {
    localStorage.setItem('theme', dark ? 'light' : 'dark');
    setDark(!dark);
  }

  function content() {
    if (error) return <p role="alert">{error} <button onClick={retry}>Retry</button></p>;
    if (!habits) return <p role="status">Loading activity…</p>;
    if (!habits.length) return <p>No habits yet. Create a habit to start tracking your activity.</p>;
    if (showHabits) {
      return <HabitList habits={habits} open={id => {
        setSelected(id);
        setShowHabits(false);
      }} />;
    }
    return (
      <Analytics habits={habits} selected={selected} setSelected={setSelected}
        period={period} setPeriod={setPeriod} dark={dark} />
    );
  }

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <Header showHabits={showHabits} setShowHabits={setShowHabits} dark={dark} toggleTheme={toggleTheme} />
      <main>{content()}</main>
    </div>
  );
}
