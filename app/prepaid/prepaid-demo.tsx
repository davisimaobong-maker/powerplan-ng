'use client';

import { useState } from 'react';
import { example, fmt } from '../../lib/plan';
import { dailyEnergy, demoMeterNumber, simulatePrepaidPurchase } from '../../lib/prepaid';

const sample = example();
const money = (value: number) => '₦' + fmt(value, 2);

export function PrepaidDemo() {
  const [meter, setMeter] = useState('');
  const [meterState, setMeterState] = useState<'idle' | 'verified' | 'invalid'>('idle');
  const [amount, setAmount] = useState('5000');
  const [rate, setRate] = useState('200');
  const [fee, setFee] = useState('0');
  const [purchase, setPurchase] = useState<ReturnType<typeof simulatePrepaidPurchase>>(null);
  const [purchaseError, setPurchaseError] = useState(false);
  const [hours, setHours] = useState<Record<string,string>>({});
  const [off, setOff] = useState<string[]>([]);
  const loads = sample.map(item => ({
    ...item,
    energy: off.includes(item.id) ? 0 : dailyEnergy(Number(item.watts), Number(item.units), hours[item.id] ?? item.hours),
  }));
  const demand = loads.some(item => item.energy === null) ? null : loads.reduce((sum,item) => sum + (item.energy ?? 0),0);
  const duration = purchase && demand && demand > 0 ? purchase.units / demand : null;

  function changeMeter(value: string) {
    setMeter(value);
    setMeterState('idle');
    setPurchase(null);
    setPurchaseError(false);
  }

  return <>
    <section className="setup-card" aria-labelledby="demo-meter-title">
      <h2 id="demo-meter-title">1. Verify a demo meter</h2>
      <p>Fictional Abuja prepaid meter: <strong>{demoMeterNumber}</strong>. Please leave real meter details out of the demo.</p>
      <form onSubmit={event => {
        event.preventDefault();
        setMeterState(meter.trim().toUpperCase() === demoMeterNumber ? 'verified' : 'invalid');
      }}>
        <label className="setup-field">Demo meter ID<input value={meter} onChange={event => changeMeter(event.target.value)} maxLength={24} autoComplete="off" spellCheck={false} aria-invalid={meterState === 'invalid'} /></label>
        <div className="actions">
          <button type="button" onClick={() => changeMeter(demoMeterNumber)}>Use demo meter</button>
          <button type="submit">Verify demo meter</button>
        </div>
      </form>
      <p role="status">{meterState === 'verified' ? 'Demo meter verified · Abuja prepaid · Fictional household' : meterState === 'invalid' ? 'Demo meter not found. Use ' + demoMeterNumber + '.' : ''}</p>
    </section>
    <section className="setup-card" aria-labelledby="demo-buy-title">
      <h2 id="demo-buy-title">2. Simulate buying units</h2>
      <p>The default rate is an example, not an AEDC tariff. Enter a rate and any deduction you want to test.</p>
      <form noValidate onSubmit={event => {
        event.preventDefault();
        if (meterState !== 'verified') return;
        const next = simulatePrepaidPurchase(amount,rate,fee);
        setPurchase(next);
        setPurchaseError(next === null);
      }}>
        <div className="setup-grid">
          <label className="setup-field">Top-up amount (₦)<input type="number" inputMode="decimal" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} /></label>
          <label className="setup-field">Example rate (₦ per kWh)<input type="number" inputMode="decimal" step="0.01" value={rate} onChange={event => setRate(event.target.value)} /></label>
          <label className="setup-field">Deduction from top-up (₦)<input type="number" inputMode="decimal" step="0.01" value={fee} onChange={event => setFee(event.target.value)} /></label>
        </div>
        <button type="submit" disabled={meterState !== 'verified'}>Simulate purchase</button>
      </form>
      {meterState !== 'verified' && <p>Verify the demo meter to run a simulated purchase.</p>}
      <div aria-live="polite">{purchaseError && <p className="setup-alert">Enter a positive top-up and rate with up to two decimal places. The deduction must be zero or more and smaller than the top-up.</p>}
      {purchase && <div className="setup-option">
        <h3>Simulated purchase result</h3>
        <p><strong>{fmt(purchase.units, 3)} kWh in simulated units</strong></p>
        <p>{money(purchase.amount)} top-up · {money(purchase.fee)} deducted · {money(purchase.energyCredit)} for units at {money(purchase.rate)} per kWh.</p>
      </div>}</div>
    </section>
    <section className="setup-card" aria-labelledby="demo-usage-title">
      <h2 id="demo-usage-title">3. See how long the units might last</h2>
      <p>Choose appliances and enter the hours each actually runs in a typical day. This estimates how long the credit lasts at that usage. It does not estimate how long grid power will be available.</p>
      <div className="setup-grid">{loads.map(item => <div className="setup-option" key={item.id}>
        <label><input type="checkbox" checked={!off.includes(item.id)} onChange={event => setOff(current => event.target.checked ? current.filter(id => id !== item.id) : [...current,item.id])} /> {item.name}</label>
        <p>{item.units} × {item.watts} W {item.energy !== null && '· ' + fmt(item.energy,3) + ' kWh per day'}</p>
        <label className="setup-field">{item.name} hours per day<input type="number" inputMode="decimal" step="0.01" min="0" max="24"
          disabled={off.includes(item.id)} aria-invalid={item.energy === null} value={hours[item.id] ?? item.hours} onChange={event => setHours({ ...hours, [item.id]: event.target.value })} /></label>
        {item.energy === null && <small>Enter hours from 0 to 24.</small>}
      </div>)}</div>
      <div aria-live="polite">
        <p className="setup-stat">{demand === null ? 'Check the daily hours.' : fmt(demand,3) + ' kWh per day'}</p>
        <p>{duration !== null ? 'About ' + fmt(duration,2) + ' days of credit at this usage.' : !purchase ? 'Simulate a purchase above to see how long the units might last.' : demand === 0 ? 'Choose at least one appliance with running hours to estimate days of credit.' : 'Enter valid daily hours to estimate days of credit.'}</p>
      </div>
    </section>
  </>;
}
