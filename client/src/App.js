import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { useResource } from './api';
import Dashboard from './components/Dashboard';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import ExportPage from './pages/ExportPage';
import HabitsPage from './pages/HabitsPage';
import HomePage from './pages/HomePage';
import UpgradePage from './pages/UpgradePage';
import './App.css';
import './plans.css';

const titles = {
  '/login': 'Sign in', '/register': 'Create account',
  '/': 'Habit tracker', '/dashboard': 'Dashboard', '/analytics': 'Analytics',
  '/export': 'Export', '/upgrade': 'Pro',
};

function Workspace({ dark, toggleTheme }) {
  const { data: user, error, refresh } = useResource(null, 'account');
  const { pathname, hash, search, state } = useLocation();
  const navigate = useNavigate();
  const account = user?._id;
  const signingIn = pathname === '/login' || pathname === '/register';
  const destination = /^\/(dashboard|habits|analytics|export|upgrade)(\?|$)/.test(state?.from)
    ? state.from : '/dashboard';

  useEffect(() => {
    const expired = () => refresh();
    window.addEventListener('session-expired', expired);
    return () => window.removeEventListener('session-expired', expired);
  }, [refresh]);

  useEffect(() => {
    document.title = 'HabitForge | ' + (titles[pathname] || 'Dashboard');
    if (hash === '#how-it-works') {
      document.getElementById('how-it-works')?.scrollIntoView();
    } else if (window.scrollY) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  return (
    <>
      <Header user={user} refresh={refresh} dark={dark} toggleTheme={toggleTheme} />
      <main>
        {pathname === '/' ? <HomePage signedIn={!!user} /> :
          error && error.status !== 401 ? <p role="alert">{error.message} <button onClick={refresh}>Retry</button></p> :
          !user && !error ? <p role="status">Loading account…</p> :
          signingIn ? (user ? <Navigate to={destination} replace /> :
            <AuthPage onSuccess={() => { refresh(); navigate(destination, { replace: true }); }} />) :
          !user ? <Navigate to="/login" replace state={{ from: pathname + search }} /> :
          <Routes key={account}>
            <Route path="/dashboard" element={<HabitsPage user={user} account={account} refreshAccount={refresh} />} />
            <Route path="/upgrade" element={<UpgradePage user={user} account={account} refresh={refresh} />} />
            <Route path="/analytics" element={
              <ProtectedRoute user={user}><Dashboard demo={user.demoAccount === 'demo'} account={account} dark={dark} /></ProtectedRoute>
            } />
            <Route path="/export" element={
              <ProtectedRoute user={user}><ExportPage account={account} refresh={refresh} /></ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>}
      </main>
    </>
  );
}

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light');

  function toggleTheme() {
    localStorage.setItem('theme', dark ? 'light' : 'dark');
    setDark(!dark);
  }


  return (
    <BrowserRouter>
      <div className={dark ? 'app dark' : 'app'}>
        <Workspace dark={dark} toggleTheme={toggleTheme} />
      </div>
    </BrowserRouter>
  );
}
