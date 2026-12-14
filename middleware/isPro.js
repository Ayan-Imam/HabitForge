module.exports = function isPro(req, res, next) {
  if (req.user?.isPremium !== true) {
    return res.status(403).json({ error: 'Upgrade to HabitForge Pro to access this feature.' });
  }
  next();
};
