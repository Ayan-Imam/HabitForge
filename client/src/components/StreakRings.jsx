import { useId } from 'react';
import HabitIcon from './HabitIcon';
import './StreakRings.css';

function RingArt({ habits, done }) {
  const id = useId();
  // Group very large lists across eight tracks so that the arcs remain legible.
  const count = Math.min(habits.length, 8) || 4;
  const tracks = Array.from({ length: count }, () => ({ total: 0, complete: 0 }));
  habits.forEach((habit, index) => {
    const track = tracks[index % count];
    track.total++;
    if (habit.completionHistory.length) track.complete++;
  });
  const width = Math.min(13, 53 / count);
  return (
    <svg viewBox="0 0 500 440" className="ring-art" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={id} x2=".86" y2="1">
          <stop stopColor="#ff8044" />
          <stop offset=".42" stopColor="#ff5625" />
          <stop offset=".8" stopColor="#ff4e1e" />
          <stop offset="1" stopColor="#ff763a" />
        </linearGradient>
      </defs>
      <g transform="translate(250 220)">
        <g className="dial" stroke="currentColor">
          <circle r="208" strokeWidth=".6" />
          <circle r="194" strokeWidth="5" pathLength="180" strokeDasharray=".11 .89" />
          <circle r="194" strokeWidth="9" pathLength="12" strokeDasharray=".014 .986" />
        </g>
        <g transform="rotate(-90)" strokeLinecap="round" strokeWidth={width}>
          {tracks.map(({ complete, total }, index) => {
            const radius = 174 - index * (96 / Math.max(3, count - 1));
            const filled = total ? complete / total : 0;
            return (
              <g key={index}>
                <circle r={radius} className="track" />
                <circle r={radius} className="arc" stroke={'url(#' + id + ')'}
                  opacity={1 - .32 * index / Math.max(1, count - 1)}
                  pathLength="100" strokeDasharray="100" strokeDashoffset={100 - 100 * filled} />
              </g>
            );
          })}
          {done > 0 && tracks[0].complete > 0 &&
            <circle r="174" stroke="#fff0e6" pathLength="100" strokeDasharray="3.6 100" />}
        </g>
      </g>
    </svg>
  );
}

export default function StreakRings({ habits, onSelect, preview = false }) {
  const done = habits.filter(habit => habit.completionHistory.length).length;
  const complete = habits.length > 0 && done === habits.length;
  return (
    <div className="rings" role="group" aria-label={preview ? 'Interactive habit preview' : 'Daily progress'}>
      <RingArt habits={habits} done={done} />
      {complete && <div className="flare" />}
      <div className="ring-result" role="status">
        {complete ? (
          <svg viewBox="0 0 56 52" aria-hidden="true">
            <path fill="currentColor" d="M2 26Q14 16 19 32Q39 0 54 4Q32 23 17 50Q11 28 2 26Z" />
          </svg>
        ) : <strong aria-hidden="true">{done}</strong>}
        <span>{done} / {habits.length} done</span>
      </div>
      {habits.slice(0, 4).map((habit, index) => {
        const checked = habit.completionHistory.length > 0;
        const action = preview ? 'Try ' + habit.title : habit.title + ' details';
        const units = habit.frequency === 'weekly' ? 'week' : 'day';
        return (
          <button key={habit._id} className={'ring-tag tag-' + index}
            aria-label={action + ', ' + habit.streak + ' ' + units + ' streak'}
            aria-pressed={preview ? checked : undefined} title={preview ? 'Toggle sample check-in' : action}
            onClick={() => onSelect(habit)}>
            <HabitIcon name={habit.icon} />
            <span>{habit.title}</span>
            <b>{habit.streak}</b>
          </button>
        );
      })}
    </div>
  );
}
