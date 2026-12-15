const basicAuth = require('express-basic-auth');

module.exports = function demoGate(password) {
  if (!password || password.trim().length < 16) {
    throw new Error('Set DEMO_PASSWORD to a separate random password of at least 16 characters.');
  }
  return basicAuth({
    users: { demo: password },
    challenge: true,
    realm: 'HabitForge demo',
    unauthorizedResponse: { error: 'Demo password required.' },
  });
};
