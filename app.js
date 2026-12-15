const path = require('node:path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const habitRoutes = require('./routes/habitRoutes');
const currentUser = require('./middleware/currentUser');
const accountRoutes = require('./routes/accountRoutes');
const proRoutes = require('./routes/proRoutes');
const demoGate = require('./middleware/demoGate');

module.exports = function createApp({ hosted, password = process.env.DEMO_PASSWORD }) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/health', (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
      database: connected ? 'connected' : 'unavailable',
    });
  });

  if (hosted) {
    app.use((req, res, next) => {
      res.set('Cache-Control', 'private, no-store');
      res.set('X-Content-Type-Options', 'nosniff');
      res.set('X-Frame-Options', 'DENY');
      next();
    });
    app.use(demoGate(password));
  } else {
    app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
  }
  app.use(express.json());
  app.use('/api', currentUser);
  app.use('/api/account', accountRoutes);
  app.use('/api/habits', habitRoutes);
  app.use('/api', proRoutes);

  app.use('/api', (req, res) => res.status(404).json({ error: 'Unknown API route.' }));

  if (hosted) {
    const build = path.join(__dirname, 'client', 'build');
    app.use(express.static(build, { cacheControl: false }));
    app.get(['/dashboard', '/habits', '/analytics', '/export', '/upgrade'], (req, res) => {
      res.sendFile(path.join(build, 'index.html'));
    });
  }

  return app;
};
