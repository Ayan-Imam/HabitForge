const User = require('../models/User');
const { awardCheckIn } = require('../utils/gamification');

async function creditUser(userId, habitId, count) {
  const receipt = `rewardedCounts.${habitId}`;

  // Compare and swap XP so simultaneous completions of different habits both count.
  while (true) {
    const user = await User.findById(userId).select(`xp ${receipt}`).lean();
    if (!user) throw new Error('Habit owner missing during reward processing');
    if (user.rewardedCounts?.[habitId] >= count) return;

    const previousXp = user.xp ?? null; // null also matches accounts created before XP existed.
    const progress = awardCheckIn(user.xp ?? 0);
    const result = await User.updateOne(
      { _id: userId, xp: previousXp },
      { $set: { ...progress, [receipt]: count } },
    );
    if (result.matchedCount) return;
  }
}

module.exports = { creditUser };
