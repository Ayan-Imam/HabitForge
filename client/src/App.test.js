import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

jest.mock('react-chartjs-2', () => ({ Line: () => null }));

test('retries a failed history request and displays the empty account state', async () => {
  const original = global.fetch;
  global.fetch = jest.fn()
    .mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValue({ ok: true, json: async () => [] });
  try {
    render(<App />);
    fireEvent.click(await screen.findByText('Retry'));
    expect(await screen.findByText(/No habits yet/)).toBeInTheDocument();
  } finally {
    global.fetch = original;
  }
});
