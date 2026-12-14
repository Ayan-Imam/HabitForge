import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { CalendarDays, Check, ChevronRight, Command, Flame, Plus, X } from 'lucide-react';
import HabitIcon from './HabitIcon';
import './Today.css';

function HabitRow({ habit, busy, onCheck, onSelect }) {
  const completed = habit.completionHistory.length > 0;
  const weekly = habit.frequency === 'weekly';
  return (
    <div className="habit-row">
      <button className="check-in" disabled={busy || completed} data-completed={completed}
        onClick={() => onCheck(habit)} aria-label={(completed ? 'Completed ' : 'Check in for ') + habit.title}>
        <span>{completed && <Check size={15} strokeWidth={3} />}</span>
      </button>
      <button className="open-habit" onClick={() => onSelect(habit)} aria-label={'View ' + habit.title + ' details'}>
        <HabitIcon name={habit.icon} size={19} />
        <span className="habit-label">
          <strong>{habit.title}</strong>
          <small><i style={{ backgroundColor: habit.color }} />{weekly ? 'Weekly' : 'Daily'}</small>
        </span>
        <span className="run"><Flame size={16} />{habit.streak} {weekly ? 'wk' : 'd'}</span>
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function Results({ query, habits, onSelect, onCheck, busy, pro }) {
  const items = [];
  for (const habit of habits) {
    if (!habit.completionHistory.length) {
      items.push({ label: 'Check off ' + habit.title, icon: <Check />, onClick: onCheck, habit });
    }
    items.push({
      label: habit.title + (pro ? ' · Details & month grid' : ' · Details'),
      icon: <CalendarDays />, onClick: onSelect, habit,
    });
  }
  const matches = items.filter(item => item.label.toLowerCase().includes(query));
  if (!matches.length) return <p className="empty" role="status">No matching commands.</p>;
  return matches.map(({ label, icon, onClick, habit }) => (
    <button key={habit._id + label} className="result" disabled={busy} onClick={() => onClick(habit)}>
      {icon}{label}<ChevronRight />
    </button>
  ));
}

export default function Today({ habits, atLimit, busy, pro, onNew, onCheck, onSelect }) {
  const [query, setQuery] = useState('');
  const search = useRef(null);
  const value = query.trim().toLowerCase();

  useEffect(() => {
    function shortcut(event) {
      if (event.key !== '/' || event.target === search.current || event.ctrlKey || event.metaKey ||
          event.altKey || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      search.current.focus();
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);

  return (
    <section className="today panel" aria-label="Habit commands">
      <div className="panel-heading">
        <h2>Today</h2>
        {atLimit ? <Link className="primary" to="/upgrade">Upgrade for more</Link> :
          <button className="primary" onClick={onNew}><Plus size={17} />New habit</button>}
      </div>
      <div className="command">
        <Command size={17} />
        <input ref={search} type="text" value={query} onChange={event => setQuery(event.target.value)}
          aria-label="Find a habit or command" placeholder="Find a habit or type a command"
          onKeyDown={event => { if (event.key === 'Escape') setQuery(''); }} />
        {query ? <button aria-label="Clear search" onClick={() => { setQuery(''); search.current.focus(); }}>
          <X size={17} /></button> : <kbd>/</kbd>}
      </div>
      {value ? <Results query={value} habits={habits} pro={pro} onSelect={onSelect} busy={busy}
        onCheck={habit => { setQuery(''); onCheck(habit); }} /> :
        habits.map(habit => <HabitRow key={habit._id} habit={habit} busy={busy} onCheck={onCheck} onSelect={onSelect} />)}
      {!value && !habits.length && <p className="empty">No habits yet. Create a habit to start tracking your activity.</p>}
    </section>
  );
}
