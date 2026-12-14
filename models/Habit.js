const mongoose = require('mongoose');
const { calculateStreak } = require('../utils/gamification');

const habitSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  freeSlot: Number,
  frequency: { type: String, enum: ['daily', 'weekly'], default: 'daily', required: true },
  color: { type: String, trim: true, required: true, default: '#16a34a' },
  icon: { type: String, trim: true, required: true, default: 'check' },
  streak: { type: Number, default: 0, min: 0 },
  rewardPending: { type: Boolean, default: false },
  completionHistory: { type: [Date], default: [] },
}, { timestamps: true });

// Pro and legacy habits have no slot. Concurrent Free creates must claim distinct slots.
habitSchema.index({ userId: 1, freeSlot: 1 }, {
  unique: true,
  partialFilterExpression: { freeSlot: { $type: 'number' } },
});

// A missed period expires the displayed streak even before the next write.
habitSchema.set('toJSON', {
  transform(document, result) {
    delete result.rewardPending;
    delete result.freeSlot;
    result.streak = calculateStreak(result.completionHistory, new Date(), result.frequency);
    return result;
  },
});

module.exports = mongoose.model('Habit', habitSchema);
