import { useEffect, useState } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement, Filler, Tooltip,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Filler, Tooltip);

const demoId = '000000000000000000000004';
const userId = new URLSearchParams(window.location.search).get('userId') || demoId;
const api = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

function useHabits() {
  const [habits, setHabits] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(api + '/api/habits?userId=' + encodeURIComponent(userId), {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Unable to load habit history.');
        const records = await response.json();
        if (!controller.signal.aborted) {
          setHabits(records);
          setError('');
        }
      } catch (error) {
        if (!controller.signal.aborted) setError('Could not load activity. Check the API connection.');
      }
    }
    load();
    window.addEventListener('focus', load);
    return () => {
      controller.abort();
      window.removeEventListener('focus', load);
    };
  }, [attempt]);

  return { habits, error, retry: () => setAttempt(value => value + 1) };
}
