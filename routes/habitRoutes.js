const express = require('express');
const mongoose = require('mongoose');
const { startOfDay, addDays } = require('date-fns');
const Habit = require('../models/Habit');
const User = require('../models/User');
const { calculateStreak } = require('../utils/gamification');
const { settleReward } = require('../utils/checkInRewards');

const router = express.Router();

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: 'Invalid habit ID' });
  }
  next();
});

function validateOwner(req, res, next) {
  const userId = req.method === 'GET' ? req.query.userId : req.body?.userId;
  if (!mongoose.isObjectIdOrHexString(userId)) {
    return res.status(400).json({ error: 'A valid userId is required' });
  }
  res.locals.userId = userId;
  next();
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

router.post('/', validateOwner, validateFields, async (req, res) => {
  const { userId, changes } = res.locals;
  if (!await User.exists({ _id: userId })) {
    return res.status(404).json({ error: 'User not found' });
  }
  const habit = await Habit.create({ userId, ...changes });
  res.status(201).json(habit);
});

router.get('/', validateOwner, async (req, res) => {
  const habits = await Habit.find({ userId: res.locals.userId }).sort({ createdAt: 1 });
  res.json(habits);
});

function sendHabit(res, habit) {
  if (!habit) return res.status(404).json({ error: 'Habit not found' });
  res.json(habit);
}

router.get('/:id', async (req, res) => {
  sendHabit(res, await Habit.findById(req.params.id));
});

router.route('/:id').put(validateFields, updateHabit).patch(validateFields, updateHabit);

async function updateHabit(req, res) {
  const habit = await Habit.findByIdAndUpdate(
    req.params.id,
    { $set: res.locals.changes },
    { returnDocument: 'after', runValidators: true },
  );
  sendHabit(res, habit);
}

router.delete('/:id', async (req, res) => {
  const pending = await Habit.findOne({ _id: req.params.id, rewardPending: true });
  if (pending) await settleReward(pending);

  const habit = await Habit.findOneAndDelete({ _id: req.params.id, rewardPending: { $ne: true } });
  if (!habit && await Habit.exists({ _id: req.params.id })) {
    return res.status(409).json({ error: 'Check-in in progress. Retry deletion.' });
  }
  if (!habit) return res.status(404).json({ error: 'Habit not found' });
  res.sendStatus(204);
});

router.post('/:id/check-in', async (req, res) => {
  const current = await Habit.findById(req.params.id);
  if (!current) return sendHabit(res, null);
  if (!await User.exists({ _id: current.userId })) {
    return res.status(404).json({ error: 'User not found' });
  }
  await settleReward(current);

  const now = new Date();
  const today = startOfDay(now);
  const dayRange = { $gte: today, $lt: addDays(today, 1) };

  const streak = calculateStreak([...current.completionHistory, now], now, current.frequency);

  // Keep the date check and append in one write so concurrent requests cannot double count.
  const habit = await Habit.findOneAndUpdate(
    {
      _id: current._id,
      frequency: current.frequency,
      rewardPending: { $ne: true },
      completionHistory: { $size: current.completionHistory.length, $not: { $elemMatch: dayRange } },
    },
    { $push: { completionHistory: now }, $set: { streak, rewardPending: true } },
    { returnDocument: 'after' },
  );
  if (!habit) {
    const latest = await Habit.findById(req.params.id);
    if (!latest) return sendHabit(res, null);
    await settleReward(latest);
    const duplicate = latest.completionHistory.some(date => date >= today && date < dayRange.$lt);
    const error = duplicate ? 'Already checked in today' : 'Habit changed. Retry check-in.';
    return res.status(409).json({ error });
  }

  await settleReward(habit);
  sendHabit(res, habit);
});

router.use((error, req, res, next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: error.message });
  }
  console.error('Habit request failed:', error);
  res.status(500).json({ error: 'Unable to process habit request' });
});

module.exports = router;
