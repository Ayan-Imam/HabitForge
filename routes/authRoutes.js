const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { createHash, timingSafeEqual } = require('node:crypto');
const User = require('../models/User');
const currentUser = require('../middleware/currentUser');
const demoAccounts = require('../utils/demoAccounts');
const { startSession, closeSession } = require('../utils/sessions');

const invalid = res => res.status(401).json({ error: 'Incorrect email or password.' });
const emailOf = body => typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
const validPassword = value => typeof value === 'string' && value.length > 0 && value.length <= 128;

module.exports = function authRoutes(demoPassword) {
  const router = express.Router();
  const throttle = rateLimit({
    windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
    message: { error: 'Too many attempts. Try again in 15 minutes.' },
  });

  router.post('/register', throttle, async (req, res) => {
    const email = emailOf(req.body);
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = req.body?.password;
    if (!/^[\p{L}\p{N}][\p{L}\p{N} _.-]{1,39}$/u.test(username)) {
      return res.status(400).json({ error: 'Choose a username of 2–40 letters, numbers, spaces, dots, dashes or underscores.' });
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        demoAccounts.some(item => item.email === email || item.username === username)) {
      return res.status(400).json({ error: 'Choose a valid personal email and username.' });
    }
    if (!validPassword(password) || password.length < 15) {
      return res.status(400).json({ error: 'Use a password between 15 and 128 characters.' });
    }

    let user;
    try {
      user = await User.create({ username, email, password });
    } catch (error) {
      if (error.code !== 11000) throw error;
      return res.status(409).json({ error: 'That username or email is already in use.' });
    }
    await startSession(req, res, user.id);
    res.status(201).json({ signedIn: true });
  });

  router.post('/login', throttle, async (req, res) => {
    const email = emailOf(req.body);
    const password = req.body?.password;
    if (!email || email.length > 254 || !validPassword(password)) return invalid(res);
    const user = await User.findOne({ email }).select('+password');
    const valid = await User.verifyPassword(password, user?.password);
    if (!valid || !user || demoAccounts.some(item => item._id === user.id)) return invalid(res);
    await startSession(req, res, user.id);
    res.sendStatus(204);
  });

  router.post('/logout', async (req, res) => {
    await closeSession(req, res);
    res.sendStatus(204);
  });

  async function openDemo(req, res, key) {
    const account = demoAccounts.find(item => item.key === key);
    if (!account) return res.status(400).json({ error: 'Unknown demo profile.' });
    const { _id, email } = account;
    if (!await User.exists({ _id, email })) {
      return res.status(503).json({ error: 'Demo profiles are unavailable.' });
    }
    await startSession(req, res, _id);
    res.sendStatus(204);
  }

  router.get('/demo', (req, res) => res.json({ passwordRequired: Boolean(demoPassword) }));
  router.post('/demo', throttle, async (req, res) => {
    const hash = text => createHash('sha256').update(text).digest();
    const value = req.body?.password;
    if (demoPassword && (typeof value !== 'string' || !timingSafeEqual(hash(value), hash(demoPassword)))) {
      return res.status(401).json({ error: 'Incorrect demo password.' });
    }
    await openDemo(req, res, 'demo');
  });

  router.post('/switch', currentUser, async (req, res) => {
    if (!req.demoAccount) return res.status(403).json({ error: 'Demo profiles only.' });
    await openDemo(req, res, req.body?.key);
  });

  return router;
};
