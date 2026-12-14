const { randomBytes, scrypt } = require('node:crypto');
const { promisify } = require('node:util');
const mongoose = require('mongoose');

const deriveKey = promisify(scrypt);

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, unique: true },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  password: { type: String, required: true, select: false },
  xp: { type: Number, default: 0, min: 0 },
  level: { type: Number, default: 0, min: 0 },
  // All earlier multiples of the interval are earned too.
  highestStreakBadge: { type: Number, min: 0, default: 0 },
  // Last credited history length per habit, for retries on standalone MongoDB.
  rewardedCounts: { type: Map, of: Number, select: false },
  isPremium: { type: Boolean, default: false },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = randomBytes(16).toString('hex');
  const hash = await deriveKey(this.password, salt, 64);
  this.password = `scrypt:${salt}:${hash.toString('hex')}`;
});

userSchema.set('toJSON', {
  transform(document, result) {
    delete result.password;
    delete result.rewardedCounts;
    return result;
  },
});

module.exports = mongoose.model('User', userSchema);
