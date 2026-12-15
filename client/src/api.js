import { useEffect, useState } from 'react';

const base = process.env.NODE_ENV === 'production'
  ? ''
  : process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

export async function request(account, path, { method = 'GET', body, signal } = {}) {
  const headers = { 'X-Demo-Account': account };
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(base + '/api/' + path, {
    method, headers, signal, body: JSON.stringify(body),
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    const error = new Error(problem.error || 'Could not complete this request.');
    error.status = response.status;
    throw error;
  }
  if (response.status === 204) return null;
  return path === 'export' ? response.blob() : response.json();
}

export function useResource(account, path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let controller;
    async function load() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const result = await request(account, path, { signal });
        if (!signal.aborted) {
          setData(result);
          setError(null);
        }
      } catch (failure) {
        if (!signal.aborted) setError(failure);
      }
    }
    load();
    window.addEventListener('focus', load);
    return () => {
      controller.abort();
      window.removeEventListener('focus', load);
    };
  }, [account, path, attempt]);

  function refresh({ background = false } = {}) {
    setError(null);
    if (!background) setData(null);
    setAttempt(value => value + 1);
  }

  return { data, error, refresh };
}
