const Habit = require('../models/Habit');
const User = require('../models/User');
const { awardCheckIn, highestBadge } = require('../utils/gamification');

async function creditUser(habit, count) {
  const { userId, id: habitId } = habit;
  const milestone = habit.frequency === 'daily' ? highestBadge(habit.streak) : 0;
  const receipt = `rewardedCounts.${habitId}`;

  // Compare and swap XP so simultaneous completions of different habits both count.
  while (true) {
    const user = await User.findById(userId).select(`xp highestStreakBadge ${receipt}`).lean();
    if (!user) throw new Error('Habit owner missing during reward processing');
    if (user.rewardedCounts?.[habitId] >= count) return;

    const previousXp = user.xp ?? null; // null also matches accounts created before XP existed.
    const progress = awardCheckIn(user.xp ?? 0);
    const result = await User.updateOne(
      { _id: userId, xp: previousXp },
      {
        $set: { ...progress, [receipt]: count },
        $max: { highestStreakBadge: milestone },
      },
    );
    if (result.matchedCount) {
      return milestone > (user.highestStreakBadge ?? 0) ? milestone : null;
    }
  }
}

async function settleReward(habit) {
  if (!habit.rewardPending) return;
  const count = habit.completionHistory.length;
  const unlockedBadge = await creditUser(habit, count);

  // A delayed retry may only clear its own completion.
  await Habit.updateOne(
    { _id: habit._id, rewardPending: true, completionHistory: { $size: count } },
    { $set: { rewardPending: false } },
  );
  return unlockedBadge;
}

async function recoverRewards() {
  for await (const habit of Habit.find({ rewardPending: true })) {
    await settleReward(habit);
  }
}

module.exports = { settleReward, recoverRewards };
