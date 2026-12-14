import {
  differenceInCalendarDays, differenceInCalendarWeeks, eachDayOfInterval, format, startOfDay, subDays,
} from 'date-fns';

export function dailyActivity(habits, today) {
  const totals = new Map();
  for (const habit of habits) {
    for (const timestamp of habit.completionHistory) {
      const date = startOfDay(new Date(timestamp)).getTime();
      totals.set(date, (totals.get(date) || 0) + 1);
    }
  }
  return eachDayOfInterval({ start: subDays(today, 364), end: today }).map(date => ({
    date,
    label: format(date, 'MMM d'),
    count: totals.get(date.getTime()) || 0,
  }));
}

export function summarize(days) {
  const counts = days.map(day => day.count);
  const total = counts.reduce((sum, value) => sum + value, 0);
  const active = counts.filter(Boolean).length;
  let streak = 0;
  const runs = counts.map(count => {
    streak = count ? streak + 1 : 0;
    return streak;
  });

  // Trailing seven-day trends for the active-day and daily-average cards.
  const weeks = counts.map((_, i) => counts.slice(Math.max(0, i - 6), i + 1));
  return [
    { label: 'Total check-ins', value: total, trend: counts },
    { label: 'Active days', value: active, unit: '/ ' + days.length,
      trend: weeks.map(week => week.filter(Boolean).length) },
    { label: 'Best streak', value: Math.max(...runs), unit: Math.max(...runs) === 1 ? 'day' : 'days',
      trend: runs },
    { label: 'Daily average', value: (total / days.length).toFixed(1),
      trend: weeks.map(week => week.reduce((sum, count) => sum + count, 0) / week.length) },
  ];
}

export function bestStreak(history, frequency) {
  let previous;
  let run = 0;
  let best = 0;
  for (const instant of history) {
    const day = new Date(instant);
    const gap = !previous ? 1 : frequency === 'weekly'
      ? differenceInCalendarWeeks(day, previous, { weekStartsOn: 1 })
      : differenceInCalendarDays(day, previous);
    if (gap === 0) continue;
    run = gap === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}
