import { useState } from 'react';
import {
  addMonths, eachDayOfInterval, endOfMonth, format, isSameMonth, isToday, startOfMonth,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './MonthGrid.css';

export default function MonthGrid({ history }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const days = eachDayOfInterval({ start: month, end: endOfMonth(month) });
  const dates = new Set(history.map(instant => format(new Date(instant), 'yyyy-MM-dd')));
  const completed = days.filter(day => dates.has(format(day, 'yyyy-MM-dd'))).length;

  return (
    <section className="month-grid" aria-label="Month grid">
      <div className="panel-heading">
        <h3 aria-live="polite">{format(month, 'MMMM yyyy')}</h3>
        <button aria-label="Previous month" onClick={() => setMonth(addMonths(month, -1))}><ChevronLeft /></button>
        <button aria-label="Next month" disabled={isSameMonth(month, new Date())}
          onClick={() => setMonth(addMonths(month, 1))}><ChevronRight /></button>
      </div>
      <div className="month-days">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(name => <span key={name}>{name}</span>)}
        {days.map((day, index) => {
          const key = format(day, 'yyyy-MM-dd');
          const checked = dates.has(key);
          return (
            <time key={key} dateTime={key} data-checked={checked} aria-current={isToday(day) ? 'date' : undefined}
              aria-label={format(day, 'MMMM d, yyyy') + (checked ? ', completed' : ', no check-in')}
              style={index === 0 ? { gridColumnStart: (day.getDay() + 6) % 7 + 1 } : undefined}>
              {day.getDate()}
            </time>
          );
        })}
      </div>
      <p>{completed} {completed === 1 ? 'check-in' : 'check-ins'} in {format(month, 'MMMM')}</p>
    </section>
  );
}
