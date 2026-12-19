'use client';

import { useState } from 'react';
import { calculate, defaultSettings, example, fmt } from '../lib/plan';

const { results, rows } = calculate(example(), defaultSettings);
const plans = [
  { label: 'Essentials only', id: 'essentials', plan: results!.essentials! },
  { label: 'All appliances', id: 'all', plan: results!.all! },
] as const;

export function EnergyDashboard() {
  const [id, setId] = useState<'essentials' | 'all'>('all');
  const current = plans.find(choice => choice.id === id)!;
  const plan = current.plan;
  const included = rows.filter(row => row.enabled && (id === 'all' || row.essential));
  const maxWh = Math.max(1, ...included.map(row => row.load?.wh ?? 0));
  return <section className="energy-console" aria-labelledby="energy-overview">
    <div className="console-heading">
      <div><p className="dashboard-label">Fictional Abuja household · 8-hour outage</p><h2 id="energy-overview">Energy overview</h2></div>
      <div className="scenario-buttons" role="group" aria-label="Example plan">
        {plans.map(choice => <button type="button" key={choice.id} aria-pressed={id === choice.id} onClick={() => setId(choice.id)}>{choice.label}</button>)}
      </div>
    </div>
    <ol className="energy-sequence" aria-label="Energy conversion for the selected example">
      <li><span>Nominal battery required</span><strong>{fmt(plan.nominalKWh, 3)} kWh</strong></li>
      <li><span>Usable battery energy</span><strong>{fmt(plan.usableKWh, 3)} kWh DC</strong></li>
      <li><span>Delivered to appliances</span><strong>{fmt(plan.wh / 1000, 3)} kWh AC</strong></li>
    </ol>
    <div key={id} className="console-metrics" aria-live="polite">
      <article className="console-panel metric"><h3>Nominal battery required</h3><strong>{fmt(plan.nominalKWh, 3)} <small>kWh</small></strong><p>{fmt(plan.usableKWh, 3)} kWh usable battery energy</p></article>
      <article className="console-panel metric"><h3>Appliance energy</h3><strong>{fmt(plan.wh / 1000, 3)} <small>kWh AC</small></strong><p>Delivered over the shared outage window</p></article>
      <article className="console-panel metric"><h3>Continuous inverter target</h3><strong>{fmt(plan.continuousW, 1)} <small>W</small></strong><p>{fmt(plan.peakW, 1)} W estimated startup peak</p></article>
      <article className="console-panel metric"><h3>Projected runtime</h3><strong>{plan.runtime === null ? '—' : fmt(plan.runtime, 1)} <small>h</small></strong><p>On the same 2 kWh nominal battery</p></article>
    </div>
    <div className="console-details">
      <section className="console-panel" aria-labelledby="appliance-chart"><h3 id="appliance-chart">Energy by appliance</h3>
        <ul className="dashboard-chart">{included.map(row => <li key={row.id}>
          <span>{row.name}</span><span className="energy-track" aria-hidden="true"><i style={{ width: (row.load?.wh ?? 0) / maxWh * 100 + '%' }} /></span>
          <strong>{fmt(row.load?.wh ?? 0)} Wh</strong>
        </li>)}</ul>
      </section>
      <section className="console-panel" aria-labelledby="load-table"><h3 id="load-table">Appliance table</h3>
        <table className="dashboard-table"><caption className="sr-only">Appliance assumptions for {current.label.toLowerCase()}</caption>
          <thead><tr><th scope="col">Appliance</th><th scope="col">Running W</th><th scope="col">Hours</th><th scope="col">AC Wh</th></tr></thead>
          <tbody>{included.map(row => <tr key={row.id}><th scope="row">{row.name}{Number(row.units) > 1 ? ' × ' + row.units : ''}</th><td>{fmt(Number(row.watts) * Number(row.units))}</td><td>{row.hours}</td><td>{fmt(row.load?.wh ?? 0)}</td></tr>)}</tbody>
          <tfoot><tr><th scope="row" colSpan={3}>Total energy</th><td>{fmt(plan.wh)}</td></tr></tfoot>
        </table>
        <p className="table-note">Hours are equivalent running hours. Watts include quantity.</p>
      </section>
    </div>
  </section>;
}
