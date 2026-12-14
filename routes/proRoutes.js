const express = require('express');
const Habit = require('../models/Habit');
const isPro = require('../middleware/isPro');
const exportHistory = require('../utils/exportHistory');

const router = express.Router();

function history(userId) {
  return Habit.find({ userId })
    .select('title frequency completionHistory').sort({ createdAt: 1 }).lean();
}

router.get('/analytics', isPro, async (req, res) => {
  res.json(await history(req.user._id));
});

router.get('/export', isPro, async (req, res) => {
  const habits = await history(req.user._id);
  res.attachment('habitforge-check-ins.csv').type('text/csv').send(exportHistory(habits));
});

module.exports = router;
