const { differenceInCalendarDays, differenceInCalendarWeeks } = require('date-fns');

const CHECK_IN_XP = 10;
const BADGE_INTERVAL = 50;

function highestBadge(days) {
  return Math.floor(days / BADGE_INTERVAL) * BADGE_INTERVAL;
}

function streakBadges(highest = 0) {
  const earned = Array.from({ length: highest / BADGE_INTERVAL }, (_, i) => (i + 1) * BADGE_INTERVAL);
  return { earned, next: highest + BADGE_INTERVAL, interval: BADGE_INTERVAL };
}

function calculateLevel(xp) {
  return Math.floor(Math.sqrt(xp) * 0.1);
}

function awardCheckIn(currentXp = 0) {
  const xp = currentXp + CHECK_IN_XP;
  return { xp, level: calculateLevel(xp) };
}

function weeksApart(later, earlier) {
  return differenceInCalendarWeeks(later, earlier, { weekStartsOn: 1 });
}

// Scan the consecutive tail, allowing the current day or week to remain open.
function calculateStreak(history, now = new Date(), frequency = 'daily') {
  const periodsApart = frequency === 'weekly' ? weeksApart : differenceInCalendarDays;
  const lastCompletedDate = history.at(-1);
  if (!lastCompletedDate || periodsApart(now, lastCompletedDate) > 1) return 0;

  let streak = 1;
  for (let i = history.length - 1; i > 0; i--) {
    const gap = periodsApart(history[i], history[i - 1]);
    if (gap > 1) break;
    if (gap === 1) streak++;
  }
  return streak;
}

module.exports = { CHECK_IN_XP, calculateLevel, awardCheckIn, calculateStreak, highestBadge, streakBadges };
