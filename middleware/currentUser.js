const User = require('../models/User');
const demoAccounts = require('../utils/demoAccounts');

module.exports = async function currentUser(req, res, next) {
  res.set('Cache-Control', 'private, no-store');
  if (req.user) return next();

  // A local mock identity can only select a known fixture. Read its live plan on every request.
  const account = demoAccounts.find(item => item.key === req.get('X-Demo-Account'));
  if (process.env.NODE_ENV === 'production' || !account) {
    return res.status(401).json({ error: 'Sign in to continue.' });
  }
  const { _id, email } = account;
  req.user = await User.findOne({ _id, email }).select('username isPremium highestStreakBadge xp level');
  if (!req.user) return res.status(401).json({ error: 'Demo unavailable. Run npm run seed:demo.' });
  req.demoAccount = account.key;
  next();
};
