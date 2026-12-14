const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateLevel, awardCheckIn, calculateStreak } = require('./gamification');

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
