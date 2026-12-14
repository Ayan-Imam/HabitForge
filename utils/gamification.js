const CHECK_IN_XP = 10;

function calculateLevel(xp) {
  return Math.floor(Math.sqrt(xp) * 0.1);
}

function awardCheckIn(currentXp = 0) {
  const xp = currentXp + CHECK_IN_XP;
  return { xp, level: calculateLevel(xp) };
}

module.exports = { calculateLevel, awardCheckIn };
