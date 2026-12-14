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
