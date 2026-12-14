import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('react-chartjs-2', () => ({ Line: () => null }));

const originalFetch = global.fetch;
const sample = {
  _id: 'read', title: 'Read', icon: 'book', frequency: 'daily',
  completionHistory: [], completionCount: 3, streak: 3,
};
const user = { username: 'Reader', accounts: [], freeLimit: 3, xp: 90, level: 0 };

beforeEach(() => {
  window.history.replaceState(null, '', '/dashboard');
  // CRA's jsdom predates native dialog support.
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
});

afterEach(() => {
  delete HTMLDialogElement.prototype.showModal;
  delete HTMLDialogElement.prototype.close;
  window.history.replaceState(null, '', '/');
  global.fetch = originalFetch;
});

function serve({ isPremium = false, habits = [sample] } = {}) {
  let profile = { ...user, isPremium };
  const records = [...habits];
  global.fetch = jest.fn(async (url, options) => {
    const route = url.split('/api/')[1];
    if (route === 'habits/read/check-in' && options.method === 'POST') {
      records[0] = { ...sample, streak: 4, completionHistory: [new Date().toISOString()], completionCount: 4 };
      profile = { ...profile, xp: 100, level: 1 };
      return { ok: true, json: async () => records[0] };
    }
    if (route === 'habits' && options.method === 'POST') {
      records.push({ ...sample, ...JSON.parse(options.body) });
      return { ok: true, json: async () => records[0] };
    }
    return { ok: true, json: async () => route === 'account' ? profile : [...records] };
  });
}

test('checking in through command search refreshes the rings, level and XP', async () => {
  serve();
  render(<App />);
  const input = await screen.findByLabelText('Find a habit or command');
  expect(screen.getByText('0 / 1 done')).toBeInTheDocument();
  fireEvent.keyDown(document, { key: '/' });
  expect(input).toHaveFocus();
  fireEvent.change(input, { target: { value: 'check off' } });
  fireEvent.click(screen.getByRole('button', { name: 'Check off Read' }));
  expect(await screen.findByText('1 / 1 done')).toBeInTheDocument();
  expect(await screen.findByText('100 XP')).toBeInTheDocument();
  expect(screen.getByText('Level 1')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Completed Read' })).toBeDisabled();
});

test('Free users see the current streak without requesting analytics', async () => {
  serve();
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'View Read details' }));
  expect(screen.getByText('Day streak')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Unlock monthly history/ })).toHaveAttribute('href', '/upgrade');
  expect(global.fetch.mock.calls.some(([url]) => url.endsWith('/analytics'))).toBe(false);
});

test('Pro month grid opens from a ring and navigates back to the current month', async () => {
  serve({ isPremium: true, habits: [{ ...sample, completionHistory: [new Date().toISOString()] }] });
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: /Read details, 3 day/ }));
  const next = await screen.findByRole('button', { name: 'Next month' });
  expect(next).toBeDisabled();
  expect(screen.getByText(/1 check-in in/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
  expect(screen.getByText(/0 check-ins in/)).toBeInTheDocument();
  fireEvent.click(next);
  expect(screen.getByRole('link', { name: 'View analytics' })).toHaveAttribute('href', '/analytics?habit=read');
  expect(screen.getByText(/1 check-in in/)).toBeInTheDocument();
});

test('habit creation sends the selected icon, color and weekly frequency', async () => {
  serve({ habits: [] });
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'New habit' }));
  fireEvent.change(screen.getByLabelText('Habit name'), { target: { value: '  Swim  ' } });
  fireEvent.change(screen.getByLabelText('Habit color'), { target: { value: '#3388ff' } });
  fireEvent.change(screen.getByLabelText('Frequency'), { target: { value: 'weekly' } });
  fireEvent.click(screen.getByRole('button', { name: 'Choose droplet' }));
  fireEvent.click(screen.getByRole('button', { name: 'Create habit' }));
  expect(await screen.findByRole('button', { name: 'Check in for Swim' })).toBeEnabled();
  const post = global.fetch.mock.calls.find(([, options]) => options.method === 'POST');
  expect(JSON.parse(post[1].body)).toEqual({ title: 'Swim', icon: 'droplet', color: '#3388ff', frequency: 'weekly' });
});
