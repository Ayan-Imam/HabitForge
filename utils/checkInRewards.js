const Habit = require('../models/Habit');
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

async function settleReward(habit) {
  if (!habit.rewardPending) return;
  const count = habit.completionHistory.length;
  await creditUser(habit.userId, habit.id, count);

  // A delayed retry may only clear its own completion.
  await Habit.updateOne(
    { _id: habit._id, rewardPending: true, completionHistory: { $size: count } },
    { $set: { rewardPending: false } },
  );
}

async function recoverRewards() {
  for await (const habit of Habit.find({ rewardPending: true })) {
    await settleReward(habit);
  }
}

module.exports = { settleReward, recoverRewards };
