import { fireEvent, render, screen } from '@testing-library/react';
import StreakBadges from './StreakBadges';

test('shows the leading daily habit and keeps earned milestones after a reset', () => {
  const badges = { earned: [50, 100], next: 150, interval: 50 };
  const habits = [
    { title: 'Swim', frequency: 'weekly', streak: 120 },
    { title: 'Read', frequency: 'daily', streak: 9 },
    { title: 'Walk', frequency: 'daily', streak: 5 },
  ];
  render(<StreakBadges badges={badges} habits={habits} />);
  expect(screen.getByText('Read')).toBeInTheDocument();
  expect(screen.getByText('9 / 150 days')).toBeInTheDocument();
  expect(screen.getByLabelText('100 days, earned')).toBeInTheDocument();
  expect(screen.getByLabelText('150 days, locked')).toBeInTheDocument();
});

test('expands older awards and previews milestones past 200', () => {
  const badges = { earned: [50, 100, 150, 200], next: 250, interval: 50 };
  render(<StreakBadges badges={badges} habits={[]} />);
  expect(screen.queryByLabelText('50 days, earned')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'View all 4 earned' }));
  expect(screen.getByLabelText('50 days, earned')).toBeInTheDocument();
  expect(screen.getByLabelText('250 days, locked')).toBeInTheDocument();
});
