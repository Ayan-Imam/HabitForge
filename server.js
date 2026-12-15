require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const { recoverRewards, backfillBadges } = require('./utils/checkInRewards');
const Habit = require('./models/Habit');
const createApp = require('./app');

const hosted = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
const port = process.env.PORT || 5000;
const app = createApp({ hosted });

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error('Set MONGODB_URI before starting HabitForge');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await Habit.init();
  await backfillBadges();
  await recoverRewards();

  app.listen(port, hosted ? '0.0.0.0' : '127.0.0.1', (error) => {
    if (error) {
      console.error('Unable to start HabitForge API:', error.message);
      process.exit(1);
    }
    console.log(`HabitForge API listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error('Startup failed:', error.name, error.code || 'Check database settings and network access.');
  process.exit(1);
});
