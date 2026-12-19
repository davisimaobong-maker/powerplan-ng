'use client';

import { SiteLink as Link } from '../shared';
import { useId } from 'react';
import { calculate, fmt, type Appliance, type Settings } from '../../lib/plan';
import { usePlanSession } from '../../lib/plan-session';
import { PlanCard, SafetyNote } from '../shared';
import { RouteHero } from '../route-hero';
import { ApplianceMark } from '../appliance-mark';
import { Budget } from '../budget';
import { CataloguePicker } from './catalogue-picker';
import { fromCatalogue, type ApplianceKey } from '../../lib/catalogue';

const settingsLabels: Record<keyof Settings, string> = {
  window: 'Power cut length (hours)', battery: 'Battery size to compare (kWh)', usable: 'Battery charge you can use (%)',
  efficiency: 'Inverter efficiency (%)', headroom: 'Extra room for running power (%)',
};
const fields = [
  ['watts', 'Running watts (W)', '0.1'], ['hours', 'Hours actually running', '0.1'],
  ['units', 'Quantity', '1'], ['startup', 'Power needed to start (W)', '0.1'],
] as const;

function NumberField({ label, value, onChange, issue, step = 'any', optional = false }: {
  label: string; value: string; onChange: (value: string) => void; issue?: string; step?: string; optional?: boolean;
}) {
  const id = useId();
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <input id={id} type="number" inputMode={step === '1' ? 'numeric' : 'decimal'} step={step} value={value}
      placeholder={optional ? 'Unknown' : undefined} onChange={event => onChange(event.target.value)}
      aria-invalid={Boolean(issue)} aria-describedby={issue ? id + '-error' : undefined} />
    {issue && <small className="issue" id={id + '-error'}>{issue}</small>}
  </div>;
}

export function Planner() {
  const { plan, update, storageAvailable } = usePlanSession('planner');
  const { results, rows, issues } = plan ? calculate(plan.items, plan.settings) : { results: null, rows: [], issues: {} as Record<string,string> };
  const disabledCount = rows.filter(row => !row.enabled).length;

  function setItem(id: string, patch: Partial<Appliance>) {
    if (plan) update({ ...plan, items: plan.items.map(item => item.id === id ? { ...item, ...patch } : item) });
  }
  function addFromCatalogue(key: ApplianceKey) {
    if (!plan) return;
    const item = fromCatalogue(key, crypto.randomUUID());
    const windowHours = Number(plan.settings.window);
    if (Number.isFinite(windowHours) && windowHours > 0 && Number(item.hours) > windowHours) item.hours = String(windowHours);
    update({ ...plan, items: [...plan.items, item] });
  }

  return <main id="content" className="shell inner-page workflow-page planner-studio">
    <p className="breadcrumbs"><Link href="/">Home</Link> / Planner</p>
    <RouteHero title="Outage planner" description="Compare the loads you need with everything you choose to run." scene="courtyard">
      <div className="actions"><Link className="button" href="/examples/abuja/">Load Abuja example</Link><Link className="button" href="/homes/">Household plans</Link><Link className="button solid" href="/report/">Open installer report</Link></div>
    </RouteHero>
    {!plan ? <p role="status">Opening your planner…</p> : <>
      {!storageAvailable && <p className="issue" role="status">This browser could not save the plan. Edits may be lost when you leave this page.</p>}
      {plan.starterTitle && <section className="starter-context" aria-labelledby="starter-title">
        <h2 id="starter-title">{plan.starterTitle} starter plan</h2>
        <p>Make this plan yours. Add or remove appliances, change their hours, and choose which ones are essential.</p>
      </section>}
      <p className="sample">{plan.fictional ? 'Sample wattage, hours and startup values are illustrative.' : 'Your estimates use the values entered below.'} {storageAvailable && 'The planner saves changes in this browser.'}</p>
      <Budget items={plan.items} settings={plan.settings} />
      <div className="workspace">
        <section className="comparison" aria-labelledby="comparison-title">
          <h2 id="comparison-title">Plan comparison</h2>
          <p className="muted">{results ? <>Same <strong>{fmt(Number(plan.settings.battery), 3)} kWh nominal battery</strong> · {fmt(results.comparisonAC, 3)} kWh available to AC loads · {plan.settings.window} h usage window</> : 'Complete the battery and outage assumptions.'}</p>
          <div className="plans"><PlanCard title="Essentials only" plan={results?.essentials ?? null} primary /><PlanCard title="All selected appliances" plan={results?.all ?? null} /></div>
          <p className="savings" aria-live="polite">{disabledCount === 0 ? 'Switch off a load to see how much nominal capacity it saves.' :
            <><strong>{results?.saved == null ? '—' : fmt(results.saved, 3) + ' kWh'}</strong> nominal capacity avoided by switching off {disabledCount} {disabledCount === 1 ? 'appliance entry' : 'appliance entries'}.</>}</p>
          <p className="muted">Backup time uses your average appliance use. The starting estimate assumes one appliance starts while the others are already running.</p>
          <Link href="/method/">Read the calculation method</Link>
        </section>
        <div className="editor">
          <section className="panel" aria-labelledby="assumptions"><h2 id="assumptions">Battery &amp; outage assumptions</h2>
            <p className="muted assumption-note">Set the outage duration first. Both plans use the same battery, usable fraction, and inverter efficiency.</p><div className="setting-grid">{(Object.keys(settingsLabels) as (keyof Settings)[]).map(key =>
              <NumberField key={key} label={settingsLabels[key]} value={plan.settings[key]} issue={issues[key]}
                onChange={value => update({ ...plan, settings: { ...plan.settings, [key]: value } })} />)}
            </div></section>
          <section className="panel appliances" aria-labelledby="appliance-title">
            <div className="section-head"><h2 id="appliance-title">Appliances</h2><div className="actions">
              <button type="button" onClick={() => update({ ...plan, items: [...plan.items, { id: crypto.randomUUID(), name: 'Custom appliance', watts: '', hours: '', units: '1', startup: '', essential: false, enabled: true }] })}>Add appliance</button>
              <button type="button" onClick={() => update({ ...plan, items: [], fictional: false, starterTitle: undefined })}>Clear loads</button>
            </div></div>
            <p className="muted">Enter the equivalent hours actually running. A fridge’s compressor can run for only part of the time it is plugged in.</p>
            <CataloguePicker onAdd={addFromCatalogue} />{rows.length === 0 && <p>Add an appliance or <Link href="/examples/abuja/">open the example</Link>.</p>}
            {rows.map(row => <fieldset className="appliance" key={row.id}>
              <legend><ApplianceMark name={row.name} />{row.name.trim() || 'Unnamed appliance'}</legend>
              <div className="row-controls">
                <label><input type="checkbox" checked={row.enabled} onChange={event => setItem(row.id, { enabled: event.target.checked })} /> Include <span className="sr-only">{row.name}</span></label>
                <label><input type="checkbox" checked={row.essential} onChange={event => setItem(row.id, { essential: event.target.checked })} /> Essential <span className="sr-only">{row.name}</span></label>
                <button type="button" className="plain" aria-label={'Remove ' + row.name} onClick={() => update({ ...plan, items: plan.items.filter(item => item.id !== row.id) })}>Remove</button>
              </div>
              <div className="name-field field"><label htmlFor={'name-' + row.id}>Appliance name</label>
                <input id={'name-' + row.id} maxLength={48} value={row.name} aria-invalid={Boolean(row.enabled && row.errors.name)} onChange={event => setItem(row.id, { name: event.target.value })} />
                {row.enabled && row.errors.name && <small className="issue">{row.errors.name}</small>}
              </div>
              <div className="appliance-grid">{fields.map(([key, label, step]) =>
                <NumberField key={key} label={label} value={row[key]} step={step} issue={row.enabled ? row.errors[key] : undefined} optional={key === 'startup'} onChange={value => setItem(row.id, { [key]: value })} />)}</div>
            </fieldset>)}
          </section>
        </div>
      </div>
    </>}
    <SafetyNote />
  </main>;
}
