const express = require('express');
const mongoose = require('mongoose');
const { startOfDay, addDays } = require('date-fns');
const Habit = require('../models/Habit');
const { createHabit, FREE_LIMIT } = require('../utils/habitLimit');
const { calculateStreak } = require('../utils/gamification');
const { settleReward } = require('../utils/checkInRewards');

const router = express.Router();

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: 'Invalid habit ID' });
  }
  next();
});

router.use((req, res, next) => {
  const requested = req.query.userId ?? req.body?.userId;
  if (requested !== undefined && requested !== req.user.id) {
    return res.status(403).json({ error: 'Choose your own account.' });
  }
  next();
});

function ownedHabit(req) {
  return { _id: req.params.id, userId: req.user._id };
}

function validateFields(req, res, next) {
  const fields = ['title', 'frequency', 'color', 'icon'];
  const changes = {};
  for (const [key, value] of Object.entries(req.body ?? {})) {
    if (key === 'userId' && req.method === 'POST') continue;
    if (!fields.includes(key) || typeof value !== 'string' || !value.trim()) {
      return res.status(400).json({ error: 'Invalid habit field: ' + key });
    }
    changes[key] = value.trim();
  }
  if (!Object.keys(changes).length) {
    return res.status(400).json({ error: 'Provide habit details' });
  }
  res.locals.changes = changes;
  next();
}

router.post('/', validateFields, async (req, res) => {
  const habit = await createHabit(req.user, res.locals.changes);
  if (!habit) {
    return res.status(403).json({ error: `Free includes up to ${FREE_LIMIT} habits. Upgrade for unlimited habits.` });
  }
  res.status(201).json(trackingDetails(habit));
});

router.get('/', async (req, res) => {
  const habits = await Habit.find({ userId: req.user._id }).sort({ createdAt: 1 });
  res.json(habits.map(trackingDetails));
});

function trackingDetails(habit) {
  const details = habit.toJSON();
  const today = startOfDay(new Date());
  details.completionCount = details.completionHistory.length;
  details.completionHistory = details.completionHistory.filter(date => date >= today);
  return details;
}

function sendHabit(res, habit) {
  if (!habit) return res.status(404).json({ error: 'Habit not found' });
  res.json(trackingDetails(habit));
}

router.get('/:id', async (req, res) => {
  sendHabit(res, await Habit.findOne(ownedHabit(req)));
});

router.route('/:id').put(validateFields, updateHabit).patch(validateFields, updateHabit);

async function updateHabit(req, res) {
  const habit = await Habit.findOneAndUpdate(
    ownedHabit(req),
    { $set: res.locals.changes },
    { returnDocument: 'after', runValidators: true },
  );
  sendHabit(res, habit);
}

router.delete('/:id', async (req, res) => {
  const pending = await Habit.findOne({ ...ownedHabit(req), rewardPending: true });
  if (pending) await settleReward(pending);

  const habit = await Habit.findOneAndDelete({ ...ownedHabit(req), rewardPending: { $ne: true } });
  if (!habit && await Habit.exists(ownedHabit(req))) {
    return res.status(409).json({ error: 'Check-in in progress. Retry deletion.' });
  }
  if (!habit) return res.status(404).json({ error: 'Habit not found' });
  res.sendStatus(204);
});

router.post('/:id/check-in', async (req, res) => {
  const current = await Habit.findOne(ownedHabit(req));
  if (!current) return sendHabit(res, null);
  await settleReward(current);

  const now = new Date();
  const today = startOfDay(now);
  const dayRange = { $gte: today, $lt: addDays(today, 1) };

  const streak = calculateStreak([...current.completionHistory, now], now, current.frequency);

  // Keep the date check and append in one write so concurrent requests cannot double count.
  const habit = await Habit.findOneAndUpdate(
    {
      ...ownedHabit(req),
      frequency: current.frequency,
      rewardPending: { $ne: true },
      completionHistory: { $size: current.completionHistory.length, $not: { $elemMatch: dayRange } },
    },
    { $push: { completionHistory: now }, $set: { streak, rewardPending: true } },
    { returnDocument: 'after' },
  );
  if (!habit) {
    const latest = await Habit.findOne(ownedHabit(req));
    if (!latest) return sendHabit(res, null);
    await settleReward(latest);
    const duplicate = latest.completionHistory.some(date => date >= today && date < dayRange.$lt);
    const error = duplicate ? 'Already checked in today' : 'Habit changed. Retry check-in.';
    return res.status(409).json({ error });
  }

  const unlockedBadge = await settleReward(habit);
  res.json({ ...trackingDetails(habit), unlockedBadge });
});

router.use((error, req, res, next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: error.message });
  }
  console.error('Habit request failed:', error);
  res.status(500).json({ error: 'Unable to process habit request' });
});

module.exports = router;
