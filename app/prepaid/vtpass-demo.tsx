'use client';

import { useEffect, useRef, useState } from 'react';
import { fmt } from '../../lib/plan';

const meter = '1111111111111';
const storageKey = 'powerplan-aedc-sandbox-attempt';

type TestResult = {
  status: 'delivered' | 'failed' | 'unknown-or-pending' | 'verification-unconfirmed';
  requestId?: string;
  unitsKWh?: number | null;
};

export function VtpassDemo({ endpoint, onUnits }: {
  endpoint: string; onUnits: (units: number | null) => void;
}) {
  const [verified, setVerified] = useState(false);
  const [attempt, setAttempt] = useState<string | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const inProgress = useRef(false);

  useEffect(() => {
    try { setAttempt(sessionStorage.getItem(storageKey)); } catch { /* Browser storage can be disabled. */ }
  }, []);

  async function send(path: string, body: Record<string, string>) {
    const response = await fetch(endpoint + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      signal: AbortSignal.timeout(40000),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'The sandbox is temporarily unavailable.');
    return data;
  }

  async function run(action: 'verify' | 'purchase' | 'status') {
    if (inProgress.current || (action === 'purchase' && (!verified || attempt)) || (action === 'status' && !attempt)) return;
    inProgress.current = true;
    setBusy(true);
    setMessage('');
    try {
      if (action === 'verify') {
        const data = await send('/verify', { meter });
        setVerified(data.status === 'verified');
        if (data.status !== 'verified') setMessage('VTpass did not verify the test meter.');
        return;
      }
      const id = attempt ?? crypto.randomUUID();
      if (action === 'purchase') {
        setAttempt(id);
        try { sessionStorage.setItem(storageKey, id); } catch { /* The result can still be checked in this tab. */ }
      }
      const data: TestResult = await send('/' + action, { attempt: id });
      setResult(data);
      const units = data.unitsKWh;
      onUnits(data.status === 'delivered' && typeof units === 'number' && Number.isFinite(units) && units > 0 ? units : null);
    } catch (error) {
      const text = error instanceof Error && error.name === 'Error' ? error.message : 'The sandbox could not be reached.';
      setMessage(action === 'purchase' ? text + ' Check the status before trying another purchase.' : text);
    } finally {
      inProgress.current = false;
      setBusy(false);
    }
  }

  const retry = result?.status === 'failed' || result?.status === 'verification-unconfirmed';
  return <>
    <section className="setup-card" aria-labelledby="demo-meter-title">
      <h2 id="demo-meter-title">1. Verify the test meter</h2>
      <p>Fictional Abuja prepaid meter <strong>{meter}</strong>.</p>
      <button type="button" disabled={busy || verified} onClick={() => void run('verify')}>Verify test meter</button>
      <p role="status">{verified ? 'VTpass sandbox verified the Abuja test meter.' : ''}</p>
    </section>
    <section className="setup-card" aria-labelledby="demo-buy-title">
      <h2 id="demo-buy-title">2. Simulate buying units</h2>
      <p>Use the VTpass sandbox wallet for a fixed <strong>₦2,000</strong> test top-up. The units are fictional and the price is a test value.</p>
      <div className="actions">
        <button type="button" disabled={busy || !verified || !!attempt} onClick={() => void run('purchase')}>Simulate ₦2,000 purchase</button>
        {attempt && <button type="button" disabled={busy} onClick={() => void run('status')}>Check transaction status</button>}
        {retry && <button type="button" disabled={busy} onClick={() => {
          setAttempt(null);
          setResult(null);
          setMessage('');
          onUnits(null);
          try { sessionStorage.removeItem(storageKey); } catch { /* Storage is optional. */ }
        }}>Start another test</button>}
      </div>
      <div aria-live="polite">
        {busy && <p>Waiting for VTpass sandbox…</p>}
        {message && <p className="setup-alert">{message}</p>}
        {result?.status === 'unknown-or-pending' && <p>VTpass has not confirmed the result yet. Check the transaction status.</p>}
        {retry && <p>VTpass did not complete the test purchase.</p>}
        {result?.status === 'delivered' && <div className="setup-option">
          <h3>Test purchase delivered</h3>
          <p><strong>{typeof result.unitsKWh === 'number' && result.unitsKWh > 0 ? fmt(result.unitsKWh, 3) + ' kWh from the VTpass sandbox' : 'VTpass returned no usable unit total.'}</strong></p>
        </div>}
        {result?.requestId && <p>Test reference <code>{result.requestId}</code></p>}
      </div>
    </section>
  </>;
}
