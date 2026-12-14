const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const { createHash, randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const { eachDayOfInterval, subDays, startOfDay } = require('date-fns');
const User = require('../models/User');
const Habit = require('../models/Habit');
const { CHECK_IN_XP, calculateLevel, calculateStreak, historicalBadge } = require('../utils/gamification');
const demoAccounts = require('../utils/demoAccounts');

const HISTORY_DAYS = 90;
const habits = [
  ['Morning run', 'footprints', '#ff8341'],
  ['Read 20 pages', 'book', '#6557ed'],
  ['Meditate', 'flower', '#16ad95'],
  ['Drink water', 'droplet', '#3285ef'],
  ['Practice Spanish', 'languages', '#e85299'],
  ['Journal', 'notebook', '#ab64df'],
  ['Stretch', 'move', '#16869b'],
  ['Play guitar', 'music', '#e1a31d'],
];

function generateHabits(today, userId, habitCount) {
  const templates = habits.slice(0, habitCount);
  // A repeatable sample keeps re-runs consistent if seeding is interrupted.
  let state = 42;
  function random() {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  }

  const histories = templates.map(() => []);
  const start = subDays(today, HISTORY_DAYS - 1);
  const dates = eachDayOfInterval({ start, end: today });
  for (const [index, date] of dates.entries()) {
    // Increase activity across the three months, with occasional rest days and activity at both ends.
    const target = 4 + Math.floor(index / 30);
    const variation = Math.floor(random() * 5) - 2;
    const restDay = index % 17 === 10 && index !== dates.length - 1;
    const count = restDay ? 0 : Math.ceil((target + variation) * templates.length / habits.length);
    const offset = Math.floor(random() * templates.length);
    for (let i = 0; i < count; i++) {
      histories[(offset + i) % templates.length].push(date);
    }
  }
  return templates.map(([title, icon, color], i) => ({
    userId, title, icon, color, frequency: 'daily', rewardPending: false,
    updatedAt: today,
    createdAt: start,
    completionHistory: histories[i],
    streak: calculateStreak(histories[i], today),
  }));
}

async function seedAccount({ key, _id: userId, username, email, isPremium, habitCount }, today) {
  const account = await User.findById(userId);
  if (account && account.email !== email) throw new Error('Demo ID already in use');

  if (account && key !== 'demo') return;
  if (await Habit.exists({ userId, rewardPending: true })) {
    throw new Error('Restart the API to settle pending check-ins before seeding.');
  }

  const records = generateHabits(today, userId, habitCount);
  for (const record of records) {
    // Replace only the matching fixture, retaining its MongoDB ID and dashboard links.
    const match = { userId, title: record.title, icon: record.icon };
    const previous = await Habit.findOne(match).select('_id');
    // Give new samples a stable ID so simultaneous first runs cannot insert duplicates.
    const id = previous?._id ?? createHash('sha256').update(userId + record.title).digest('hex').slice(0, 24);
    await Habit.replaceOne({ ...match, _id: id }, record, { upsert: true, timestamps: false });
  }
  const stored = await Habit.find({ userId }).select('frequency completionHistory').lean();
  const total = stored.reduce((sum, habit) => sum + habit.completionHistory.length, 0);
  const xp = total * CHECK_IN_XP;
  const rewardedCounts = Object.fromEntries(
    stored.map(habit => [habit._id.toString(), habit.completionHistory.length]),
  );
  const highestStreakBadge = historicalBadge(stored);
  const progress = { username, isPremium, xp, level: calculateLevel(xp), rewardedCounts };
  if (account) {
    await User.updateOne({ _id: userId, email }, { $set: progress, $max: { highestStreakBadge } });
  } else {
    await User.create({ _id: userId, email, password: randomUUID(), highestStreakBadge, ...progress });
  }
  console.log(`${username} seeded: ${HISTORY_DAYS} days, ${stored.length} habits, ${total} check-ins, ${xp} XP, level ${progress.level}`);
}

async function seed() {
  if (process.env.NODE_ENV === 'production') throw new Error('Local demo only');
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in the root .env file');
  await mongoose.connect(process.env.MONGODB_URI);
  const today = startOfDay(new Date());
  for (const account of demoAccounts) await seedAccount(account, today);
}

seed().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
