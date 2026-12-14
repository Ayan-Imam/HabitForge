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

module.exports = router;
