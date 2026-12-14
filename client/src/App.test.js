import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

jest.mock('react-chartjs-2', () => ({ Line: () => null }));

const originalFetch = global.fetch;
const account = { username: 'Alex Morgan', accounts: [], freeLimit: 3, isPremium: false };

beforeEach(() => {
  sessionStorage.setItem('demoAccount', 'alex');
  global.fetch = jest.fn(async url => ({
    ok: true,
    json: async () => url.endsWith('/account') ? account : [],
  }));
});

afterEach(() => {
  sessionStorage.removeItem('demoAccount');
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

test('a new session loads the Pro demo with the 90-day range selected', async () => {
  sessionStorage.removeItem('demoAccount');
  window.history.replaceState(null, '', '/analytics');
  const originalObserver = window.ResizeObserver;
  window.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  const demo = { username: 'Demo User', accounts: [], isPremium: true };
  global.fetch.mockImplementation(async url => ({
    ok: true,
    json: async () => url.endsWith('/account')
      ? demo
      : [{ _id: 'sample', title: 'Read', completionHistory: [new Date().toISOString()] }],
  }));
  try {
    render(<App />);
    expect(await screen.findByLabelText('Time range')).toHaveValue('90');
    expect(global.fetch.mock.calls[0][1].headers['X-Demo-Account']).toBe('demo');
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
  fireEvent.click(screen.getByRole('link', { name: 'Open dashboard' }));
  expect(await screen.findByText(/No habits yet/)).toBeInTheDocument();
  expect(window.location.pathname).toBe('/dashboard');
});
