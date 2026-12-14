const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  frequency: { type: String, enum: ['daily', 'weekly'], default: 'daily', required: true },
  color: { type: String, trim: true, required: true, default: '#16a34a' },
  icon: { type: String, trim: true, required: true, default: 'check' },
  streak: { type: Number, default: 0, min: 0 },
  completionHistory: { type: [Date], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('Habit', habitSchema);
