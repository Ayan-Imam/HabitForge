const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const createApp = require('./app');

const password = randomUUID();
const credentials = value => 'Basic ' + Buffer.from('demo:' + value).toString('base64');
let server;
let base;

before(async () => {
  server = createApp({ hosted: true, password }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});

after(() => server.close());

test('hosted demo refuses to start with an empty or short password', () => {
  for (const value of ['', 'short']) {
    assert.throws(() => createApp({ hosted: true, password: value }), /DEMO_PASSWORD/);
  }
});

test('anonymous visitors cannot open the demo or select an account', async () => {
  for (const path of ['/', '/dashboard', '/api/account', '/api/habits', '/api/export']) {
    const response = await fetch(base + path, { headers: { 'X-Demo-Account': 'demo' } });
    assert.equal(response.status, 401);
    assert.match(response.headers.get('www-authenticate'), /^Basic/);
    assert.match(response.headers.get('cache-control'), /no-store/);
  }
});

test('a wrong password fails and a valid login still requires a known account', async () => {
  const wrong = await fetch(base + '/', { headers: { authorization: credentials(randomUUID()) } });
  assert.equal(wrong.status, 401);
  const unknown = await fetch(base + '/api/account', {
    headers: { authorization: credentials(password), 'X-Demo-Account': 'unknown' },
  });
  assert.equal(unknown.status, 401);
  assert.equal(unknown.headers.get('www-authenticate'), null);
  assert.deepEqual(await unknown.json(), { error: 'Sign in to continue.' });
});

test('Render can read readiness while the database is offline', async () => {
  const response = await fetch(base + '/health');
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { database: 'unavailable' });
});

test('local development still supports the React dev server', async t => {
  const local = createApp({ hosted: false }).listen(0, '127.0.0.1');
  t.after(() => local.close());
  await once(local, 'listening');
  const response = await fetch('http://127.0.0.1:' + local.address().port + '/api/account');
  assert.equal(response.headers.get('access-control-allow-origin'), process.env.CLIENT_ORIGIN || 'http://localhost:3000');
  assert.equal(response.headers.get('www-authenticate'), null);
});

test('hosted deep links and compiled assets load behind the password', {
  skip: !require('node:fs').existsSync(require('node:path').join(__dirname, 'client/build/index.html')),
}, async () => {
  const headers = { authorization: credentials(password) };
  const html = await (await fetch(base + '/', { headers })).text();
  assert.ok(html.includes('id="root"'));
  for (const route of ['/dashboard', '/analytics', '/upgrade', '/export', '/habits']) {
    const page = await fetch(base + route, { headers });
    assert.equal(page.status, 200);
    assert.ok(await page.text() === html);
  }
  const bundle = html.match(/src="(\/static\/js\/main\.[^"]+\.js)"/)[1];
  const script = await fetch(base + bundle, { headers });
  assert.equal(script.status, 200);
  assert.ok(!(await script.text()).includes('127.0.0.1:5000'));
});
