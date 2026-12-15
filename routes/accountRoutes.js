const express = require('express');
const User = require('../models/User');
const demoAccounts = require('../utils/demoAccounts');
const { FREE_LIMIT } = require('../utils/habitLimit');
const { streakBadges } = require('../utils/gamification');

const router = express.Router();

router.get('/', (req, res) => {
  const accounts = req.demoAccount ? demoAccounts.map(({ key, username }) => ({ key, username })) : [];
  const badges = streakBadges(req.user.highestStreakBadge);
  res.json({ ...req.user.toJSON(), accounts, demoAccount: req.demoAccount || null, freeLimit: FREE_LIMIT, badges });
});

router.put('/plan', async (req, res) => {
  if (!req.demoAccount) return res.status(403).json({ error: 'Demo accounts only.' });
  const isPremium = req.body?.isPremium;
  if (typeof isPremium !== 'boolean') {
    return res.status(400).json({ error: 'Choose a valid plan.' });
  }
  await User.updateOne({ _id: req.user._id }, { $set: { isPremium } });
  res.json({ isPremium });
});

module.exports = router;
