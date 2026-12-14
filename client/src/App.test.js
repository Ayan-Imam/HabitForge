import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

jest.mock('react-chartjs-2', () => ({ Line: () => null }));

const originalFetch = global.fetch;
const account = { username: 'Alex Morgan', accounts: [], freeLimit: 3, isPremium: false };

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
