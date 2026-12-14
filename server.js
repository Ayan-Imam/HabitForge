require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const { recoverRewards, backfillBadges } = require('./utils/checkInRewards');
const habitRoutes = require('./routes/habitRoutes');

const currentUser = require('./middleware/currentUser');
const accountRoutes = require('./routes/accountRoutes');
const proRoutes = require('./routes/proRoutes');
const Habit = require('./models/Habit');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());

app.get('/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    database: connected ? 'connected' : 'unavailable',
  });
});

app.use('/api', currentUser);
app.use('/api/account', accountRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api', proRoutes);

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error('Set MONGODB_URI in .env');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await Habit.init();
  await backfillBadges();
  await recoverRewards();

  app.listen(port, '127.0.0.1', (error) => {
    if (error) {
      console.error('Unable to start HabitForge API:', error.message);
      process.exit(1);
    }
    console.log(`HabitForge API listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error('Startup failed:', error.message);
  process.exit(1);
});
