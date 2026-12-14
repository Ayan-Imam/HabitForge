import { Check, LockKeyhole } from 'lucide-react';

function Medal({ days, earned, index }) {
  const Status = earned ? Check : LockKeyhole;
  return (
    <li className="medal" data-color={index % 4} data-earned={earned}
      aria-label={days + ' days, ' + (earned ? 'earned' : 'locked')}>
      <div className="medal-face">
        <strong>{days}</strong>
        <span>days</span>
        <i><Status size={12} strokeWidth={3} /></i>
      </div>
    </li>
  );
}

export default function StreakBadges({ badges, habits }) {
  const { earned, next, interval } = badges;
  const leader = habits.reduce((best, habit) => {
    if (habit.frequency !== 'daily' || !habit.streak) return best;
    return !best || habit.streak > best.streak ? habit : best;
  }, null);
  const current = leader?.streak || 0;
  const milestones = [...earned, next, next + interval, next + 2 * interval];
  return (
    <section className="panel streak-badges">
      <div className="badge-details">
        <h2>Streak badges</h2>
        <p>Earn a badge every {interval} consecutive days on one daily habit.</p>
        <div className="badge-goal">
          <strong>{leader?.title || 'Next badge'}</strong>
          <span>{current} / {next} days</span>
        </div>
        <progress value={current} max={next} aria-label="Progress toward the next streak badge" />
      </div>
      <ul aria-label="Streak milestones">
        {milestones.map(days => (
          <Medal key={days} days={days} earned={days < next} index={days / interval - 1} />
        ))}
      </ul>
    </section>
  );
}
