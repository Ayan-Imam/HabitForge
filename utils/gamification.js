const { differenceInCalendarDays } = require('date-fns');

const CHECK_IN_XP = 10;

function calculateLevel(xp) {
  return Math.floor(Math.sqrt(xp) * 0.1);
}

function awardCheckIn(currentXp = 0) {
  const xp = currentXp + CHECK_IN_XP;
  return { xp, level: calculateLevel(xp) };
}

// History is appended in chronological order. Yesterday still counts while today is open.
function calculateStreak(history, now = new Date()) {
  const lastCompletedDate = history.at(-1);
  if (!lastCompletedDate || differenceInCalendarDays(now, lastCompletedDate) > 1) return 0;

  let streak = 1;
  for (let i = history.length - 1; i > 0; i--) {
    const gap = differenceInCalendarDays(history[i], history[i - 1]);
    if (gap > 1) break;
    if (gap === 1) streak++;
  }
  return streak;
}

module.exports = { calculateLevel, awardCheckIn, calculateStreak };
