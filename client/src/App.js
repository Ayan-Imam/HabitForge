import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { useResource } from './api';
import Dashboard from './components/Dashboard';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import ExportPage from './pages/ExportPage';
import HabitsPage from './pages/HabitsPage';
import HomePage from './pages/HomePage';
import UpgradePage from './pages/UpgradePage';
import './App.css';
import './plans.css';

function Workspace({ account, switchAccount, dark, toggleTheme }) {
  const { data: user, error, refresh } = useResource(account, 'account');
  const { pathname } = useLocation();

  return (
    <>
      <Header user={user} account={account} switchAccount={switchAccount}
        dark={dark} toggleTheme={toggleTheme} />
      <main>
        {pathname === '/' ? <HomePage /> :
          error ? <p role="alert">{error.message} <button onClick={refresh}>Retry</button></p> :
          !user ? <p role="status">Loading account…</p> :
          <Routes>
            <Route path="/dashboard" element={<HabitsPage user={user} account={account} refreshAccount={refresh} />} />
            <Route path="/upgrade" element={<UpgradePage user={user} account={account} refresh={refresh} />} />
            <Route path="/analytics" element={
              <ProtectedRoute user={user}><Dashboard account={account} dark={dark} /></ProtectedRoute>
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
  const [account, setAccount] = useState(() => sessionStorage.getItem('demoAccount') || 'demo');
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light');

  function toggleTheme() {
    localStorage.setItem('theme', dark ? 'light' : 'dark');
    setDark(!dark);
  }

  function switchAccount(key) {
    sessionStorage.setItem('demoAccount', key);
    setAccount(key);
  }

  return (
    <BrowserRouter>
      <div className={dark ? 'app dark' : 'app'}>
        <Workspace key={account} account={account} switchAccount={switchAccount}
          dark={dark} toggleTheme={toggleTheme} />
      </div>
    </BrowserRouter>
  );
}
