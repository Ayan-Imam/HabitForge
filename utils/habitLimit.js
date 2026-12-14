const Habit = require('../models/Habit');

const FREE_LIMIT = 3;

async function createHabit(user, changes) {
  const userId = user._id;
  if (user.isPremium) return Habit.create({ userId, ...changes });

  // Unslotted legacy and former Pro habits also count toward the cap.
  for (let attempt = 0; attempt < FREE_LIMIT; attempt++) {
    const existing = await Habit.find({ userId }).select('freeSlot').limit(FREE_LIMIT).lean();
    if (existing.length >= FREE_LIMIT) return null;

    const taken = new Set(existing.map(habit => habit.freeSlot));
    let freeSlot = 0;
    while (taken.has(freeSlot)) freeSlot++;
    try {
      return await Habit.create({ userId, freeSlot, ...changes });
    } catch (error) {
      if (error.code !== 11000 || !error.keyPattern?.freeSlot) throw error;
      // Another request took the slot. Recount before trying again.
    }
  }
  return null;
}

module.exports = { createHabit, FREE_LIMIT };
