import { bestStreak, dailyActivity, summarize } from './activity';

test('local dates align both views across New Year and include empty days', () => {
  const today = new Date(2026, 0, 2);
  const first = new Date(2025, 11, 31, 23, 59).toISOString();
  const days = dailyActivity([
    { completionHistory: [first, today.toISOString()] },
    { completionHistory: [first, new Date(2024, 0, 1).toISOString()] },
  ], today);

  expect(days).toHaveLength(365);
  expect(days.slice(-3).map(day => day.count)).toEqual([2, 0, 1]);
  expect(summarize(days.slice(-30)).map(stat => stat.value)).toEqual([3, 2, 1, '0.1']);
});

test('personal best keeps earlier runs and counts each day or week once', () => {
  const dates = [4, 4, 5, 6, 12, 26].map(day => new Date(2026, 0, day).toISOString());
  expect(bestStreak(dates, 'daily')).toBe(3);
  expect(bestStreak(dates, 'weekly')).toBe(3);
  expect(bestStreak([], 'daily')).toBe(0);
  expect(bestStreak(dates.slice(2), 'weekly')).toBe(2);
});
