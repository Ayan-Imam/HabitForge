function calculateLevel(xp) {
  return Math.floor(Math.sqrt(xp) * 0.1);
}

module.exports = { calculateLevel };
