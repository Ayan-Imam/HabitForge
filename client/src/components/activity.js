import { eachDayOfInterval, format, startOfDay, subDays } from 'date-fns';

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
