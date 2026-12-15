const path = require('node:path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const habitRoutes = require('./routes/habitRoutes');
const currentUser = require('./middleware/currentUser');
const accountRoutes = require('./routes/accountRoutes');
const proRoutes = require('./routes/proRoutes');
const authRoutes = require('./routes/authRoutes');

module.exports = function createApp({ hosted, password = process.env.DEMO_PASSWORD }) {
  const app = express();
  app.locals.hosted = hosted;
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
    if (!password || password.trim().length < 16) {
      throw new Error('Set DEMO_PASSWORD to a separate random password of at least 16 characters.');
    }
    app.set('trust proxy', 1);
  } else {
    app.use(cors({ credentials: true, origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
  }
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    // Cross-origin forms cannot add this header. Only the local client gets CORS permission.
    if (!['GET', 'HEAD'].includes(req.method) && req.get('X-HabitForge') !== '1') {
      return res.status(403).json({ error: 'Reload HabitForge to continue.' });
    }
    next();
  });
  app.use(express.json({ limit: '16kb' }));
  app.use('/api/auth', authRoutes(password));
  app.use('/api', currentUser);
  app.use('/api/account', accountRoutes);
  app.use('/api/habits', habitRoutes);
  app.use('/api', proRoutes);

  app.use('/api', (req, res) => res.status(404).json({ error: 'Unknown API route.' }));

  if (hosted) {
    const build = path.join(__dirname, 'client', 'build');
    app.use(express.static(build, { cacheControl: false }));
    app.get(['/login', '/register', '/dashboard', '/habits', '/analytics', '/export', '/upgrade'], (req, res) => {
      res.sendFile(path.join(build, 'index.html'));
    });
  }

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status === 400 || error.status === 413 ? error.status : 500;
    res.status(status).json({ error: status === 500 ? 'Request failed. Please try again.' : 'Invalid request.' });
  });
  return app;
};
