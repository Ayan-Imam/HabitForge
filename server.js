require('dotenv').config({ quiet: true });

const { existsSync } = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { recoverRewards, backfillBadges } = require('./utils/checkInRewards');
const Habit = require('./models/Habit');
const createApp = require('./app');

const hosted = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
const port = process.env.PORT || 5000;
const app = createApp({ hosted });

if (hosted && !existsSync(path.join(__dirname, 'client', 'build', 'index.html'))) {
  throw new Error('Build the frontend with npm --prefix client run build before starting the hosted demo.');
}

if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI before starting HabitForge.');

async function start() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await Promise.all([Habit.init(), mongoose.model('User').init(), mongoose.model('Session').init()]);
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
  const hint = error.name === 'MongooseServerSelectionError'
    ? 'Check the Atlas IP access list and cluster availability.'
    : 'Check the MongoDB connection string and database permissions.';
  console.error('Startup failed:', error.name, error.code || '', hint);
  process.exit(1);
});
