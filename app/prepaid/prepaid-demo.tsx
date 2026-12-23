'use client';

import { useEffect, useState } from 'react';
import { fromCatalogue } from '../../lib/catalogue';
import { example, fmt, type Appliance } from '../../lib/plan';
import { dailyEnergy, demoMeterNumber, parseSavedPrepaidAppliances, prepaidForecast, remainingPrepaidUnits, simulatePrepaidPurchase } from '../../lib/prepaid';

import { CataloguePicker } from '../planner/catalogue-picker';
import { VtpassDemo } from './vtpass-demo';
const applianceKey = 'powerplan-ng:prepaid-appliances:v1';
const forecastDate = new Intl.DateTimeFormat('en-NG', { dateStyle: 'long', timeZone: 'Africa/Lagos' });
const money = (value: number) => '₦' + fmt(value, 2);

export function PrepaidDemo({ sandboxEndpoint }: { sandboxEndpoint?: string }) {
  const [sandboxUnits, setSandboxUnits] = useState<number | null>(null);
  const [meter, setMeter] = useState('');
  const [meterState, setMeterState] = useState<'idle' | 'verified' | 'invalid'>('idle');
  const [amount, setAmount] = useState('5000');
  const [rate, setRate] = useState('200');
  const [fee, setFee] = useState('0');
  const [purchase, setPurchase] = useState<ReturnType<typeof simulatePrepaidPurchase>>(null);
  const [purchaseError, setPurchaseError] = useState(false);
  const [appliances, setAppliances] = useState(example);
  const [saved, setSaved] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [remaining, setRemaining] = useState('');
  const [start, setStart] = useState<number | null>(null);

  useEffect(() => {
    setStart(Date.now());
    try {
      const stored = parseSavedPrepaidAppliances(localStorage.getItem(applianceKey) ?? 'null');
      if (stored) {
        setAppliances(stored);
        setSaved(true);
      }
    } catch { /* Storage may be unavailable. */ }
  }, []);

  function saveHousehold() {
    try {
      localStorage.setItem(applianceKey, JSON.stringify(appliances));
      setSaved(true);
      setSaveStatus('Appliance setup saved on this device.');
    } catch {
      setSaveStatus('This browser could not save your appliance setup.');
    }
  }

  function clearSavedHousehold() {
    try {
      localStorage.removeItem(applianceKey);
      setSaved(false);
      setSaveStatus('Saved setup cleared. Your current list is still available.');
    } catch {
      setSaveStatus('This browser could not clear the saved setup.');
    }
  }
  const loads = appliances.map(item => ({
    ...item,
    energy: item.enabled ? dailyEnergy(item.watts, item.units, item.hours) : 0,
  }));
  const demand = loads.some(item => item.energy === null) ? null : loads.reduce((sum,item) => sum + (item.energy ?? 0),0);
  const manualUnits = remaining.trim() !== '';
  const units = manualUnits ? remainingPrepaidUnits(remaining) : (sandboxEndpoint ? sandboxUnits : purchase?.units);
  const forecast = units != null && demand != null && start != null ? prepaidForecast(units, demand, start) : null;

  function updateAppliance(id: string, fields: Partial<Pick<Appliance, 'enabled' | 'name' | 'watts' | 'units' | 'hours'>>) {
    setAppliances(current => current.map(item => item.id === id ? { ...item, ...fields } : item));
  }

  function addCustomAppliance() {
    const appliance: Appliance = {
      id: 'custom-' + crypto.randomUUID(), name: '', watts: '', units: '1', hours: '',
      startup: '', essential: false, enabled: true,
    };
    setAppliances(current => [appliance, ...current]);
  }

  function changeMeter(value: string) {
    setMeter(value);
    setMeterState('idle');
    setPurchase(null);
    setPurchaseError(false);
  }

  return <>
    {sandboxEndpoint ? <VtpassDemo endpoint={sandboxEndpoint} onUnits={next => { setSandboxUnits(next); setStart(Date.now()); }} /> : <>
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
        setStart(Date.now());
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
    </>}
    <section className="setup-card prepaid-usage" aria-labelledby="demo-usage-title">
      <h2 id="demo-usage-title">3. See how long the units might last</h2>
      <p>Choose appliances and enter the hours each actually runs in a typical day. This estimates how long the credit lasts at that usage. It does not estimate how long grid power will be available.</p>
      <p>Start with the Abuja examples or build your own list. The catalogue has sample wattages. Use the rating on your appliance for a better estimate.</p>
      <label className="setup-field">Units remaining (kWh, optional)
        <input type="number" inputMode="decimal" min="0" max="100000" step="0.01" value={remaining}
          aria-invalid={manualUnits && units === null} onChange={event => {
            setRemaining(event.target.value);
            setStart(Date.now());
          }} />
      </label>
      <p>Enter your meter balance here or leave it blank to use the simulated top-up.</p>
      <CataloguePicker usage="prepaid" onAdd={key => {
        const appliance = fromCatalogue(key, crypto.randomUUID());
        setAppliances(current => [appliance, ...current]);
      }} />
      <button type="button" className="prepaid-custom" onClick={addCustomAppliance}>Add a custom appliance</button>
      {loads.length === 0 && <p>Your list is empty. Browse the catalogue or add a custom appliance.</p>}
      <div className="setup-grid">{loads.map(item => {
        const name = item.name.trim() || 'Custom appliance';
        return <div className="setup-option" key={item.id}>
          <label><input type="checkbox" checked={item.enabled} onChange={event => updateAppliance(item.id, { enabled: event.target.checked })} /> {name}</label>
          <p>{!item.enabled ? 'Excluded from the estimate' : item.energy === null ? 'Enter valid appliance details' : fmt(item.energy, 3) + ' kWh per day'}</p>
          {item.id.startsWith('custom-') && <label className="setup-field">Appliance name
            <input value={item.name} maxLength={80} onChange={event => updateAppliance(item.id, { name: event.target.value })} />
          </label>}
          <div className="prepaid-load-fields">
            <label className="setup-field">Watts per unit<input type="number" inputMode="decimal" step="0.01" min="0.01" max="100000"
              aria-label={name + ' watts per unit'} disabled={!item.enabled} value={item.watts} onChange={event => updateAppliance(item.id, { watts: event.target.value })} /></label>
            <label className="setup-field">Quantity<input type="number" inputMode="numeric" step="1" min="1" max="999"
              aria-label={name + ' quantity'} disabled={!item.enabled} value={item.units} onChange={event => updateAppliance(item.id, { units: event.target.value })} /></label>
            <label className="setup-field">Hours per day<input type="number" inputMode="decimal" step="0.01" min="0" max="24"
              aria-label={name + ' hours per day'} disabled={!item.enabled} value={item.hours} onChange={event => updateAppliance(item.id, { hours: event.target.value })} /></label>
          </div>
          {item.energy === null && <small>Enter 0.01–100,000 watts per unit, a whole quantity from 1 to 999, and 0–24 hours, with up to two decimal places for watts and hours.</small>}
          <button type="button" aria-label={'Remove ' + name} onClick={() => setAppliances(current => current.filter(row => row.id !== item.id))}>Remove</button>
        </div>;
      })}</div>
      <div className="actions">
        <button type="button" onClick={saveHousehold}>Save appliance setup</button>
        {saved && <button type="button" onClick={clearSavedHousehold}>Clear saved setup</button>}
      </div>
      <p role="status">{saveStatus}</p>
      <div aria-live="polite">
        <p className="setup-stat">{demand === null ? 'Check the appliance details.' : fmt(demand,3) + ' kWh per day'}</p>
        {forecast ? <>
          <p>{forecast.days === 0 ? 'The balance entered is zero.' : 'About ' + fmt(forecast.days, 2) + ' days of credit at this usage.'}</p>
          <p>Estimated run-out date (Nigeria time) <strong>{forecastDate.format(forecast.runOut)}</strong>. This assumes the {manualUnits ? 'meter balance entered' : 'simulated units'} start being used now at the same average daily rate.</p>
        </> : <p>{manualUnits && units === null ? 'Enter a balance from 0 to 100,000 kWh.' : units == null ? 'Enter your remaining units or complete a test purchase to see an estimate.' : demand === 0 ? 'Choose at least one appliance with running hours to estimate days of credit.' : 'Enter valid appliance details to estimate days of credit.'}</p>}
      </div>
    </section>
  </>;
}
