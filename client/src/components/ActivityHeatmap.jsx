import { Fragment, useEffect, useRef, useState } from 'react';
import { format, getISODay } from 'date-fns';

function intensity(count, maximum) {
  return Math.ceil((count / maximum) * 4);
}

export default function ActivityHeatmap({ days }) {
  const [highlight, setHighlight] = useState(null);
  const scroll = useRef(null);
  const offset = getISODay(days[0].date) - 1;
  const columns = Math.ceil((days.length + offset) / 7);
  const maximum = Math.max(1, ...days.map(day => day.count));
  const total = days.reduce((sum, day) => sum + day.count, 0);

  useEffect(() => {
    const element = scroll.current;
    const showLatest = () => { element.scrollLeft = element.scrollWidth; };
    showLatest();
    const observer = new ResizeObserver(showLatest);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="panel heatmap">
      <div className="panel-heading">
        <h2>Activity heatmap</h2>
        <div className="scale" aria-label="Check-in intensity">
          Less
          {[0, 1, 2, 3, 4].map(level => <i key={level} data-level={level} />)}
          More
        </div>
      </div>
      <div className="heat-scroll" ref={scroll}>
        <div className="calendar" style={{ '--weeks': columns }} onPointerLeave={() => setHighlight(null)}>
          {['Mon', 'Wed', 'Fri', 'Sun'].map((day, i) => (
            <span className="weekday" key={day} style={{ gridColumn: 1, gridRow: 2 + i * 2 }}>{day}</span>
          ))}
          {days.map(({ date, count }, i) => {
            const column = 2 + Math.floor((offset + i) / 7);
            const row = 2 + (offset + i) % 7;
            const description = format(date, 'EEE, MMM d, yyyy') + ' · ' + count +
              (count === 1 ? ' check-in' : ' check-ins');
            return (
              <Fragment key={date.getTime()}>
                {date.getDate() === 1 && column <= columns && (
                  <span className="month" style={{ gridColumn: column, gridRow: 1 }}>{format(date, 'MMM')}</span>
                )}
                <div className="cell" style={{ gridColumn: column, gridRow: row }} data-level={intensity(count, maximum)}
                  role="img" aria-label={description}
                  onPointerEnter={() => setHighlight(description)}
                  onPointerDown={() => setHighlight(description)} />
              </Fragment>
            );
          })}
        </div>
      </div>
      <p>{highlight || total.toLocaleString() + ' check-ins in the last 365 days'}</p>
    </section>
  );
}
