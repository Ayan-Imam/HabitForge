const test = require('node:test');
const assert = require('node:assert/strict');
const { addDays } = require('date-fns');
const { calculateLevel, awardCheckIn, calculateStreak, highestBadge, historicalBadge, streakBadges } = require('./gamification');

test('levels advance at square-root thresholds', () => {
  assert.equal(calculateLevel(0), 0);
  assert.equal(calculateLevel(99), 0);
  assert.equal(calculateLevel(100), 1);
  assert.equal(calculateLevel(399), 1);
  assert.equal(calculateLevel(400), 2);
});

test('check-ins award XP for new and existing accounts', () => {
  assert.deepEqual(awardCheckIn(), { xp: 10, level: 0 });
  assert.deepEqual(awardCheckIn(90), { xp: 100, level: 1 });
});

test('a streak grows across midnight and stays active through the next day', () => {
  const lastYear = new Date(2025, 11, 31, 23, 59);
  const newYear = new Date(2026, 0, 1, 0, 1);
  assert.equal(calculateStreak([], lastYear), 0);
  assert.equal(calculateStreak([lastYear], lastYear), 1);
  assert.equal(calculateStreak([lastYear], newYear), 1);
  assert.equal(calculateStreak([lastYear, newYear], newYear), 2);
  assert.equal(calculateStreak([lastYear, newYear, newYear], newYear), 2);
});

test('missing a day resets to zero and the next check-in starts at one', () => {
  const history = [new Date(2026, 2, 7), new Date(2026, 2, 8)];
  const today = new Date(2026, 2, 10);
  assert.equal(calculateStreak(history, today), 0);
  assert.equal(calculateStreak([...history, today], today), 1);
});

test('weekly streaks count Monday through Sunday once per week', () => {
  const sunday = new Date(2026, 0, 4);
  const monday = new Date(2026, 0, 5);
  const friday = new Date(2026, 0, 9);
  const history = [sunday, monday, friday];
  assert.equal(calculateStreak(history, friday, 'weekly'), 2);
  assert.equal(calculateStreak(history, new Date(2026, 0, 18), 'weekly'), 2);
  assert.equal(calculateStreak(history, new Date(2026, 0, 19), 'weekly'), 0);
});

test('each additional fifty days earns another badge', () => {
  assert.equal(highestBadge(49), 0);
  assert.equal(highestBadge(50), 50);
  assert.equal(highestBadge(99), 50);
  assert.equal(highestBadge(100), 100);
  assert.deepEqual(streakBadges(highestBadge(151)).earned, [50, 100, 150]);
  assert.equal(streakBadges(highestBadge(500)).next, 550);
});

function consecutiveDays(length) {
  return Array.from({ length }, (_, index) => addDays(new Date(2025, 1, 1), index));
}

test('previous runs survive gaps but repeated days count only once', () => {
  const dates = consecutiveDays(99);
  const history = [...dates, dates.at(-1), addDays(dates.at(-1), 2)];
  assert.equal(historicalBadge([{ frequency: 'daily', completionHistory: history }]), 50);
});

test('only consecutive days on the same daily habit earn a badge', () => {
  const dates = consecutiveDays(100);
  assert.equal(historicalBadge([
    { frequency: 'weekly', completionHistory: dates },
    { frequency: 'daily', completionHistory: dates.slice(0, 30) },
    { frequency: 'daily', completionHistory: dates.slice(30, 60) },
  ]), 0);
});
