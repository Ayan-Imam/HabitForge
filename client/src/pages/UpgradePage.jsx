import { useState } from 'react';
import { ChartNoAxesCombined, Crown, Download, Infinity as Unlimited } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { request } from '../api';

export default function UpgradePage({ user, account, refresh }) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pro = user.isPremium;
  const fromExport = state?.from === '/export';

  async function changePlan() {
    setBusy(true);
    try {
      await request(account, 'account/plan', { method: 'PUT', body: { isPremium: !pro } });
      refresh();
      navigate(pro ? '/dashboard' : fromExport ? '/export' : '/analytics', { replace: true });
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return (
    <section className="panel plan">
      <span className="plan-icon"><Crown size={30} /></span>
      <h1>{pro ? 'Your Pro plan' : 'Upgrade to Pro'}</h1>
      {pro ? <p>All Pro features are active for {user.username}.</p> :
        <p>{fromExport ? 'CSV export' : 'Advanced analytics'} is available with HabitForge Pro.</p>}
      <ul>
        <li><ChartNoAxesCombined /><div><strong>Advanced analytics</strong>
          <p>Explore daily trends and a full year of activity.</p></div></li>
        <li><Download /><div><strong>CSV export</strong>
          <p>Download every check-in with its date and time.</p></div></li>
        <li><Unlimited /><div><strong>Unlimited habits</strong>
          <p>Track more than the {user.freeLimit} habits included with Free.</p></div></li>
      </ul>
      {error && <p role="alert">{error}</p>}
      {user.demoAccount ? <>
      <button className="primary" disabled={busy} onClick={changePlan}>
        {busy ? 'Changing plan…' : pro ? 'Switch to Free' : 'Activate Pro'}
      </button>
      <p className="note">{pro ? 'Switching plans keeps your habits and history.' :
        'Demo subscription · No payment required'}</p>
      </> : <p className="note">Plan changes are available in the shared demo only.</p>}
    </section>
  );
}
