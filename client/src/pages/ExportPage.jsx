import { useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { request } from '../api';

export default function ExportPage({ account, refresh }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function download() {
    setBusy(true);
    try {
      const csv = await request(account, 'export');
      const url = URL.createObjectURL(csv);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'habitforge-check-ins.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage('CSV download started.');
    } catch (error) {
      if (error.status === 403) refresh();
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel plan">
      <span className="plan-icon"><FileSpreadsheet size={30} /></span>
      <h1>Export check-ins</h1>
      <p>Get all your check-ins in one CSV file. Each row includes the habit name, frequency and completion time in UTC.</p>
      <button className="primary" disabled={busy} onClick={download}>
        <Download size={18} />{busy ? 'Preparing…' : 'Download CSV'}
      </button>
      <p role="status">{message}</p>
    </section>
  );
}
