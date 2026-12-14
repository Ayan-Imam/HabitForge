const express = require('express');
const mongoose = require('mongoose');
const Habit = require('../models/Habit');
const User = require('../models/User');

const router = express.Router();

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: 'Invalid habit ID' });
  }
  next();
});

function validateOwner(req, res, next) {
  const userId = req.method === 'GET' ? req.query.userId : req.body?.userId;
  if (!mongoose.isObjectIdOrHexString(userId)) {
    return res.status(400).json({ error: 'A valid userId is required' });
  }
  res.locals.userId = userId;
  next();
}

function validateFields(req, res, next) {
  const fields = ['title', 'frequency', 'color', 'icon'];
  const changes = {};
  for (const [key, value] of Object.entries(req.body ?? {})) {
    if (key === 'userId' && req.method === 'POST') continue;
    if (!fields.includes(key) || typeof value !== 'string' || !value.trim()) {
      return res.status(400).json({ error: 'Invalid habit field: ' + key });
    }
    changes[key] = value.trim();
  }
  if (!Object.keys(changes).length) {
    return res.status(400).json({ error: 'Provide habit details' });
  }
  res.locals.changes = changes;
  next();
}

module.exports = router;
