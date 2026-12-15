import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

jest.mock('react-chartjs-2', () => ({ Line: () => null }));

const originalFetch = global.fetch;
const account = { _id: 'alex-id', demoAccount: 'alex', username: 'Alex Morgan', accounts: [], freeLimit: 3, isPremium: false };

beforeEach(() => {
  global.fetch = jest.fn(async url => ({
    ok: true,
    json: async () => url.endsWith('/account') ? account : [],
  }));
});

afterEach(() => {
  global.fetch = originalFetch;
  window.history.replaceState(null, '', '/');
});

test('retries a failed account request and displays the empty habit list', async () => {
  window.history.replaceState(null, '', '/dashboard');
  global.fetch.mockRejectedValueOnce(new Error('Offline'));
  render(<App />);
  fireEvent.click(await screen.findByText('Retry'));
  expect(await screen.findByText(/No habits yet/)).toBeInTheDocument();
});

test.each(['/analytics', '/export'])('Free deep link %s never requests private data', async path => {
  window.history.replaceState(null, '', path);
  render(<App />);
  expect(await screen.findByRole('button', { name: 'Activate Pro' })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/upgrade');
  expect(global.fetch.mock.calls.every(([url]) => url.endsWith('/account'))).toBe(true);
});

test('Pro can open the export view directly', async () => {
  window.history.replaceState(null, '', '/export');
  global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ ...account, isPremium: true }) });
  render(<App />);
  expect(await screen.findByRole('button', { name: 'Download CSV' })).toBeInTheDocument();
});

test('a signed-in session loads the Pro demo with the 90-day range selected', async () => {
  window.history.replaceState(null, '', '/analytics');
  const originalObserver = window.ResizeObserver;
  window.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  const demo = { _id: 'demo-id', demoAccount: 'demo', username: 'Demo User', accounts: [], isPremium: true };
  global.fetch.mockImplementation(async url => ({
    ok: true,
    json: async () => url.endsWith('/account')
      ? demo
      : [{ _id: 'sample', title: 'Read', completionHistory: [new Date().toISOString()] }],
  }));
  try {
    render(<App />);
    expect(await screen.findByLabelText('Time range')).toHaveValue('90');
    expect(global.fetch.mock.calls[0][1].credentials).toBe('include');
  } finally {
    window.ResizeObserver = originalObserver;
  }
});

test('homepage rings are an isolated preview and never submit sample check-ins', async () => {
  render(<App />);
  const sample = await screen.findByRole('button', { name: /Try Read, 24 day/ });
  fireEvent.click(sample);
  expect(screen.getByText('3 / 4 done')).toBeInTheDocument();
  expect(sample).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(sample);
  expect(screen.getByText('4 / 4 done')).toBeInTheDocument();
  expect(global.fetch.mock.calls.every(([url]) => url.endsWith('/account'))).toBe(true);
  fireEvent.click(await screen.findByRole('link', { name: 'Open dashboard' }));
  expect(await screen.findByText(/No habits yet/)).toBeInTheDocument();
  expect(window.location.pathname).toBe('/dashboard');
});

test('sign-in restores a private destination and logout clears the dashboard', async () => {
  window.history.replaceState(null, '', '/dashboard');
  let signedIn = false;
  global.fetch = jest.fn(async url => {
    if (url.endsWith('/auth/login')) signedIn = true;
    if (url.endsWith('/auth/logout')) signedIn = false;
    if (url.endsWith('/account') && !signedIn) return { ok: false, status: 401, json: async () => ({}) };
    return { ok: true, json: async () => url.endsWith('/account') ? { ...account, demoAccount: null } : [] };
  });
  render(<App />);
  fireEvent.change(await screen.findByLabelText('Email address'), { target: { value: 'alex@example.org' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test only passphrase' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText(/No habits yet/)).toBeInTheDocument();
  expect(screen.queryByLabelText('Demo account')).toBeNull();
  fireEvent.click(screen.getByLabelText('Sign out'));
  expect(await screen.findByLabelText('Email address')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/login');
});

test('demo login asks for the shared password and handles a rejected attempt', async () => {
  window.history.replaceState(null, '', '/login?demo');
  global.fetch = jest.fn(async (url, options) => {
    if (url.endsWith('/auth/demo') && options.method === 'GET') {
      return { ok: true, json: async () => ({ passwordRequired: true }) };
    }
    return { ok: false, status: 401, json: async () => ({ error: 'Incorrect demo password.' }) };
  });
  render(<App />);
  fireEvent.change(await screen.findByLabelText('Demo password'), { target: { value: 'incorrect' } });
  fireEvent.click(screen.getByRole('button', { name: 'Open demo' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect demo password.');
  expect(window.location.pathname).toBe('/login');
});
