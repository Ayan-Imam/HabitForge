const { randomBytes, createHash } = require('node:crypto');
const cookie = require('cookie');
const Session = require('../models/Session');

const lifetime = 7 * 24 * 60 * 60;

function name(req) {
  return req.app.locals.hosted ? '__Host-habitforge' : 'habitforge';
}

function digest(token) {
  return createHash('sha256').update(token).digest('hex');
}

function currentId(req) {
  const token = cookie.parse(req.headers.cookie || '')[name(req)];
  return token && /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
}

function sendCookie(req, res, token, maxAge) {
  res.set('Set-Cookie', cookie.serialize(name(req), token, {
    httpOnly: true, secure: req.app.locals.hosted, sameSite: 'lax', path: '/', maxAge,
  }));
}

async function closeSession(req, res) {
  const id = currentId(req);
  if (id) await Session.deleteOne({ _id: id });
  sendCookie(req, res, '', 0);
}

async function startSession(req, res, userId) {
  await closeSession(req, res);
  const token = randomBytes(32).toString('hex');
  await Session.create({ _id: digest(token), userId, expiresAt: new Date(Date.now() + lifetime * 1000) });
  sendCookie(req, res, token, lifetime);
}

module.exports = { currentId, startSession, closeSession };
