const User = require('../models/User');
const Session = require('../models/Session');
const { currentId } = require('../utils/sessions');
const demoAccounts = require('../utils/demoAccounts');

module.exports = async function currentUser(req, res, next) {
  const id = currentId(req);
  const session = id && await Session.findOne({ _id: id, expiresAt: { $gt: new Date() } }).lean();
  const user = session && await User.findById(session.userId)
    .select('username isPremium highestStreakBadge xp level');
  if (!user) return res.status(401).json({ error: 'Sign in to continue.' });

  // Prevent stale tabs from writing to a different profile.
  if (req.get('X-Profile') && req.get('X-Profile') !== user.id) {
    return res.status(401).json({ error: 'Your session changed. Please reload.' });
  }
  req.user = user;
  req.demoAccount = demoAccounts.find(item => item._id === user.id)?.key;
  next();
};
