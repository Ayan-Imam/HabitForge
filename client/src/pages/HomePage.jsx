import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowRight, CirclePlus, Goal, Flame } from 'lucide-react';
import StreakRings from '../components/StreakRings';
import './HomePage.css';

const samples = [
  { _id: 'read', icon: 'book', title: 'Read', streak: 24 },
  { _id: 'meditate', icon: 'flower', title: 'Meditate', streak: 47 },
  { _id: 'workout', icon: 'dumbbell', title: 'Workout', streak: 12 },
  { _id: 'water', icon: 'droplet', title: 'Water', streak: 8 },
];

function Preview() {
  const [open, setOpen] = useState([]);
  const habits = samples.map(habit => {
    const pending = open.includes(habit._id);
    return {
      ...habit,
      streak: habit.streak - Number(pending),
      completionHistory: pending ? [] : ['sample'],
    };
  });

  function toggle({ _id }) {
    setOpen(ids => ids.includes(_id) ? ids.filter(id => id !== _id) : [...ids, _id]);
  }

  return <StreakRings habits={habits} preview onSelect={toggle} />;
}

export default function HomePage({ signedIn }) {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Daily habit tracker</p>
          <h1>Build your<br /><em>momentum.</em></h1>
          <p className="intro">HabitForge turns daily check-ins into streaks. Close your rings, earn XP, and see your progress grow.</p>
          <div className="hero-actions">
            <Link className="primary" to={signedIn ? '/dashboard' : '/register'}>{signedIn ? 'Open dashboard' : 'Get started'} <ArrowRight size={19} /></Link>
            <a href="#how-it-works">How it works <ArrowDown size={16} /></a>
          </div>
        </div>
        <Preview />
      </section>
      <section id="how-it-works" aria-labelledby="steps">
        <h2 id="steps" className="eyebrow">How it works</h2>
        <div className="steps">
          <article>
            <CirclePlus />
            <h3>Set a habit</h3>
            <p>Pick something you want to repeat, give it an icon, and set a daily or weekly goal.</p>
          </article>
          <article>
            <Goal />
            <h3>Close your rings</h3>
            <p>Check off each habit as you go. Try tapping the sample habits above to see the rings change.</p>
          </article>
          <article>
            <Flame />
            <h3>Build a streak</h3>
            <p>Earn 10 XP per check-in and unlock a new badge every 50 days you keep a daily habit going.</p>
          </article>
        </div>
      </section>
    </div>
  );
}
