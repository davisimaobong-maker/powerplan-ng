'use client';

import { useEffect, useRef, useState } from 'react';
import { fmt } from '../../lib/plan';
import { defaultProvider, maximumSandboxAmount, minimumSandboxAmount, sandboxAmount, sandboxMeter, sandboxProviders, validSandboxAmount } from '../../lib/prepaid-sandbox-options.mjs';

const storageKey = 'powerplan-aedc-sandbox-attempt';

type TestResult = {
  status: 'delivered' | 'failed' | 'unknown-or-pending' | 'verification-unconfirmed';
  requestId?: string;
  unitsKWh?: number | null;
  amount?: number;
  serviceID?: string;
};

export function VtpassDemo({ endpoint, onUnits }: {
  endpoint: string; onUnits: (units: number | null) => void;
}) {
  const [serviceID, setServiceID] = useState(defaultProvider);
  const [amount, setAmount] = useState(String(sandboxAmount));
  const [verified, setVerified] = useState(false);
  const [attempt, setAttempt] = useState<string | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const inProgress = useRef(false);
  const validAmount = validSandboxAmount(Number(amount));
  const providerName = sandboxProviders.find(provider => provider.id === serviceID)?.name;
  const resultProvider = sandboxProviders.find(provider => provider.id === (result?.serviceID ?? defaultProvider))?.name;

  useEffect(() => {
    try { setAttempt(sessionStorage.getItem(storageKey)); } catch { /* Browser storage can be disabled. */ }
  }, []);

  async function send(path: string, body: Record<string, string | number>) {
    const response = await fetch(endpoint + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      signal: AbortSignal.timeout(40000),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'The sandbox is temporarily unavailable.');
    return data;
  }

  async function run(action: 'verify' | 'purchase' | 'status') {
    if (inProgress.current || (action === 'purchase' && (!verified || attempt || !validAmount)) || (action === 'status' && !attempt)) return;
    inProgress.current = true;
    setBusy(true);
    setMessage('');
    try {
      if (action === 'verify') {
        const data = await send('/verify', { meter: sandboxMeter, serviceID });
        setVerified(data.status === 'verified');
        if (data.status !== 'verified') setMessage('VTpass did not verify the test meter.');
        return;
      }
      const id = attempt ?? crypto.randomUUID();
      if (action === 'purchase') {
        setAttempt(id);
        try { sessionStorage.setItem(storageKey, id); } catch { /* The result can still be checked in this tab. */ }
      }
      const data: TestResult = await send('/' + action, action === 'purchase' ? { attempt: id, serviceID, amount: Number(amount) } : { attempt: id });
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
  const canRestart = retry || result?.status === 'delivered';
  return <>
    <section className="setup-card" aria-labelledby="demo-meter-title">
      <h2 id="demo-meter-title">1. Verify the test meter</h2>
      <label className="setup-field">Test electricity provider
        <select value={serviceID} disabled={busy || !!attempt} onChange={event => {
          setServiceID(event.target.value);
          setVerified(false);
          setMessage('');
        }}>{sandboxProviders.map(provider => <option key={provider.id} value={provider.id}>{provider.name}</option>)}</select>
      </label>
      <p>Fictional prepaid meter <strong>{sandboxMeter}</strong>.</p>
      <button type="button" disabled={busy || verified || !!attempt} onClick={() => void run('verify')}>Verify test meter</button>
      <p role="status">{verified ? 'VTpass sandbox verified the test meter for ' + providerName + '.' : ''}</p>
    </section>
    <section className="setup-card" aria-labelledby="demo-buy-title">
      <h2 id="demo-buy-title">2. Simulate buying units</h2>
      <p>Choose a whole-naira test amount between ₦{fmt(minimumSandboxAmount)} and ₦{fmt(maximumSandboxAmount)}. The units are fictional.</p>
      <label className="setup-field">Test top-up amount (₦)
        <input type="number" inputMode="numeric" min={minimumSandboxAmount} max={maximumSandboxAmount} step="1"
          value={amount} aria-invalid={!validAmount} disabled={busy || !!attempt} onChange={event => setAmount(event.target.value)} />
      </label>
      <div className="actions">
        <button type="button" disabled={busy || !verified || !!attempt || !validAmount} onClick={() => void run('purchase')}>Simulate {validAmount ? '₦' + fmt(Number(amount)) : 'test'} purchase</button>
        {attempt && <button type="button" disabled={busy} onClick={() => void run('status')}>Check transaction status</button>}
        {canRestart && <button type="button" disabled={busy} onClick={() => {
          setAttempt(null);
          setVerified(false);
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
          {typeof result.amount === 'number' && <p>₦{fmt(result.amount)} simulated top-up · {resultProvider}</p>}
          <p><strong>{typeof result.unitsKWh === 'number' && result.unitsKWh > 0 ? fmt(result.unitsKWh, 3) + ' kWh from the VTpass sandbox' : 'VTpass returned no usable unit total.'}</strong></p>
        </div>}
        {result?.requestId && <p>Test reference <code>{result.requestId}</code></p>}
      </div>
    </section>
  </>;
}
