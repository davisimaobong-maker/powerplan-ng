'use client';

import { useId, useState } from 'react';
import { calculate, defaultSettings, example, fmt, type Appliance, type Plan, type Settings } from '../lib/plan';

const settingsLabels: Record<keyof Settings, string> = {
  window: 'Outage window (h)', battery: 'Comparison battery (nominal kWh)', usable: 'Usable battery fraction (%)',
  efficiency: 'Inverter efficiency (%)', headroom: 'Continuous headroom (%)',
};
const fields = [
  ['watts', 'Running watts (W)', '0.1'], ['hours', 'Equivalent hours', '0.1'],
  ['units', 'Quantity', '1'], ['startup', 'Startup watts (W)', '0.1'],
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

function PlanCard({ title, plan, primary }: { title: string; plan: Plan | null; primary?: boolean }) {
  return <article className={primary ? 'plan primary' : 'plan'}>
    <h3>{title}</h3>
    {plan ? <>
      <div className="big"><strong>{fmt(plan.nominalKWh, 3)}</strong><span>kWh</span></div>
      <p className="nominal">Required nominal battery</p>
      <dl>
        <div><dt>Usable battery energy needed (DC)</dt><dd>{fmt(plan.usableKWh, 3)} kWh</dd></div>
        <div><dt>Appliance energy (AC)</dt><dd>{fmt(plan.wh / 1000, 3)} kWh</dd></div>
        <div><dt>Continuous inverter target</dt><dd>{fmt(plan.continuousW, 1)} W</dd></div>
        <div><dt>{plan.unknownStartup ? 'Known startup scenario' : 'Estimated startup peak'}</dt><dd>{fmt(plan.peakW, 1)} W</dd></div>
        <div className="runtime"><dt>Projected runtime</dt><dd>{plan.runtime === null ? 'No load' : fmt(plan.runtime, 1) + ' h'}</dd></div>
      </dl>
      {plan.unknownStartup && <p className="startup-note">Some startup watts are unknown. The actual peak may be higher.</p>}
    </> : <p>Complete the highlighted inputs to calculate this plan.</p>}
  </article>;
}

export default function PowerPlan() {
  const [items, setItems] = useState(example);
  const [settings, setSettings] = useState(defaultSettings);
  const [fictional, setFictional] = useState(true);
  const [copied, setCopied] = useState('');
  const calculation = calculate(items, settings);
  const { results, rows, issues } = calculation;
  const valid = Boolean(results?.essentials && results.all);
  const disabledCount = rows.filter(row => !row.enabled).length;

  function setItem(id: string, patch: Partial<Appliance>) {
    setItems(current => current.map(item => item.id === id ? { ...item, ...patch } : item));
    setCopied('');
  }
  function reset() {
    setItems(example());
    setSettings(defaultSettings);
    setFictional(true);
    setCopied('');
  }
  const caution = 'Rough planning estimate only. This is not an installation design. Ask a qualified installer to verify nameplate and starting data, battery current capability, surge duration, equipment compatibility and final equipment choice.';
  const method = 'AC Wh = Σ running watts × equivalent running hours × quantity. Required usable battery kWh (DC) = AC kWh ÷ inverter efficiency. Required nominal kWh = AC kWh ÷ (usable fraction × efficiency). Continuous W = simultaneous running W plus headroom, with every positive-hours load overlapping. Startup W = overlapping running W plus the largest known increase from a single unit starting; overlapping starts and unknown surges can be higher. The same battery and outage window are used for both runtime estimates. Runtime divides comparison AC energy by average AC load in that window and assumes the same usage mix continues beyond it. Watts are real power; no VA conversion is made.';
  const summary = (title: string, plan: Plan) => [
    title, 'AC appliance energy: ' + fmt(plan.wh, 2) + ' Wh', 'Required usable battery (DC): ' + fmt(plan.usableKWh, 3) + ' kWh',
    'Required nominal battery: ' + fmt(plan.nominalKWh, 3) + ' kWh', 'Simultaneous running load: ' + fmt(plan.runningW, 1) + ' W',
    'Continuous inverter target: ' + fmt(plan.continuousW, 1) + ' W',
    'Estimated startup peak: ' + fmt(plan.peakW, 1) + ' W' + (plan.unknownStartup ? ' (partial: some startup data unknown)' : ' (illustrative)'),
    'Projected runtime: ' + (plan.runtime === null ? 'No load' : fmt(plan.runtime, 1) + ' h'),
  ].join('\n');
  const report = results?.essentials && results.all ? [
    'POWERPLAN NG · ILLUSTRATIVE PLANNING REPORT',
    fictional ? 'Based on a fictional Abuja household; sample or edited inputs are not verified measurements.' : 'User-entered assumptions; results are illustrative.',
    caution,
    'Assumptions: ' + settings.window + ' h shared outage; ' + settings.battery + ' kWh nominal comparison battery (' + fmt(results.comparisonAC, 3) + ' kWh delivered AC); ' +
      settings.usable + '% usable battery fraction; ' + settings.efficiency + '% inverter efficiency; ' + settings.headroom + '% continuous headroom.',
    'APPLIANCES\n' + rows.map(row => row.name + ' · ' + (row.enabled ? 'On' : 'Off') + ' · ' + (row.essential ? 'Essential' : 'Optional') +
      (row.load ? ' · ' + row.watts + ' W × ' + row.hours + ' h × ' + row.units + ' = ' + fmt(row.load.wh) + ' Wh if included · startup ' +
        (row.startup.trim() ? row.startup + ' W per unit (entered)' : 'unknown') : ' · incomplete inputs')).join('\n'),
    summary('ESSENTIALS ONLY', results.essentials),
    summary('ALL SELECTED APPLIANCES', results.all),
    'Nominal capacity avoided by switching loads off: ' + (results.saved === null ? 'Unavailable (incomplete off-load inputs)' : fmt(results.saved, 3) + ' kWh'),
    method + ' Fridge equivalent running hours describe compressor activity, not elapsed time plugged in.',
  ].join('\n\n') : '';

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(report);
      setCopied('Report copied.');
    } catch {
      const textarea = document.querySelector<HTMLTextAreaElement>('#report-text');
      textarea?.focus();
      textarea?.select();
      setCopied('Report selected. Use your device’s copy command.');
    }
  }

  return <>
    <a className="skip" href="#planner">Skip to planner</a>
    <header className="top"><div className="shell top-inner">
      <a className="brand" href="#"><span aria-hidden="true">ϟ</span> PowerPlan <b>NG</b></a>
      <nav aria-label="Main"><a href="#planner">Planner</a><a href="#method">Method</a><a href="#report">Report</a></nav>
    </div></header>
    <main className="shell">
      <section className="hero" aria-labelledby="title">
        <div><h1 id="title">Plan for the<br className="desktop-break" /> next outage.</h1>
          <p>Estimate the battery capacity and inverter power your essentials might need. Compare two plans for the same outage.</p>
          <a className="button light" href="#planner">Go to planner <span aria-hidden="true">↓</span></a>
        </div>
        {/* A static original concept render. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="poster" src="/website-practices/powerplan-home.jpg" width={720} height={450} alt="" />
      </section>
      <p className="caution"><strong>Planning estimate only.</strong> This is not an installation design. Ask a qualified installer to verify equipment and starting loads.</p>

      <section id="planner" aria-labelledby="planner-title">
        <div className="section-head"><div><h2 id="planner-title">Build your plan</h2><p>Change the loads below to see the comparison update.</p></div>
          <div className="actions"><button type="button" onClick={reset}>Load Abuja example</button><button type="button" onClick={() => { setItems([]); setFictional(false); setCopied(''); }}>Clear loads</button></div>
        </div>
        {fictional && <p className="sample"><strong>Fictional Abuja household</strong> · Sample watts, hours and startup values are illustrative. Replace them with verified values where available.</p>}
        <div className="workspace">
          <section className="comparison" aria-labelledby="comparison-title">
            <h3 id="comparison-title">Plan comparison</h3>
            <p className="muted">{results ? <>Same <strong>{fmt(Number(settings.battery), 3)} kWh nominal battery</strong> for both plans · {fmt(results.comparisonAC, 3)} kWh available to AC loads · {settings.window} h usage window</> : 'Complete the battery and outage assumptions.'}</p>
            <div className="plans">
              <PlanCard title="Essentials only" plan={results?.essentials ?? null} primary />
              <PlanCard title="All selected appliances" plan={results?.all ?? null} />
            </div>
            <p className="savings" aria-live="polite"><strong>{results?.saved == null ? '—' : fmt(results.saved, 3) + ' kWh'}</strong> nominal capacity avoided by switching off {disabledCount} {disabledCount === 1 ? 'appliance entry' : 'appliance entries'}.</p>
            <p className="muted">Runtime extrapolates the same average usage beyond the outage window. Startup estimates model one unit starting while the other loads run.</p>
            <a href="#report">View installer report ↓</a>
          </section>
          <div className="editor">
            <section className="panel" aria-labelledby="assumptions"><h3 id="assumptions">Battery &amp; outage assumptions</h3>
              <div className="setting-grid">{(Object.keys(settingsLabels) as (keyof Settings)[]).map(key =>
                <NumberField key={key} label={settingsLabels[key]} value={settings[key]} issue={issues[key]}
                  onChange={value => { setSettings(current => ({ ...current, [key]: value })); setCopied(''); }} />)}
              </div>
            </section>
            <section className="panel appliances" aria-labelledby="appliance-title">
              <div className="section-head"><h3 id="appliance-title">Appliances</h3>
                <button type="button" onClick={() => setItems(current => [...current, { id: crypto.randomUUID(), name: 'Custom appliance', watts: '', hours: '', units: '1', startup: '', essential: false, enabled: true }])}>+ Add appliance</button>
              </div>
              <p className="muted">Enter equivalent time actually running. A fridge can be plugged in for 8 hours while its compressor runs for only part of that time.</p>
              {rows.length === 0 && <p>Add an appliance or load the fictional example.</p>}
              {rows.map(row => <fieldset className="appliance" key={row.id}>
                <legend>{row.name.trim() || 'Unnamed appliance'}</legend>
                <div className="row-controls">
                  <label><input type="checkbox" checked={row.enabled} onChange={event => setItem(row.id, { enabled: event.target.checked })} /> Include <span className="sr-only">{row.name}</span></label>
                  <label><input type="checkbox" checked={row.essential} onChange={event => setItem(row.id, { essential: event.target.checked })} /> Essential <span className="sr-only">{row.name}</span></label>
                  <button type="button" className="plain" aria-label={'Remove ' + row.name} onClick={() => { setItems(current => current.filter(item => item.id !== row.id)); setCopied(''); }}>Remove</button>
                </div>
                <div className="name-field field"><label htmlFor={'name-' + row.id}>Appliance name</label>
                  <input id={'name-' + row.id} maxLength={48} value={row.name} aria-invalid={Boolean(row.enabled && row.errors.name)} onChange={event => setItem(row.id, { name: event.target.value })} />
                  {row.enabled && row.errors.name && <small className="issue">{row.errors.name}</small>}
                </div>
                <div className="appliance-grid">{fields.map(([key, label, step]) =>
                  <NumberField key={key} label={label} value={row[key]} step={step} issue={row.enabled ? row.errors[key] : undefined} optional={key === 'startup'} onChange={value => setItem(row.id, { [key]: value })} />)}
                </div>
              </fieldset>)}
            </section>
          </div>

        </div>
      </section>

      <section id="method" className="method" aria-labelledby="method-title">
        <h2 id="method-title">How the estimates work</h2>
        <div className="method-grid"><article><h3>Energy &amp; capacity</h3><p>AC Wh is the sum of watts × equivalent running hours × quantity. Divide AC energy by inverter efficiency to get usable battery energy, then divide by the usable battery fraction to get nominal capacity.</p></article>
          <article><h3>Running &amp; startup watts</h3><p>Every included positive-hours load is assumed to overlap. Continuous power includes your chosen headroom. The peak adds the largest single-unit startup increase to the running load. Concurrent starts may be higher. Figures are in W. A VA comparison requires power factor.</p></article>
          <article><h3>Runtime</h3><p>Comparison AC energy equals nominal battery capacity × usable fraction × inverter efficiency. Divide it by the average AC load over the shared outage window. This model uses a constant efficiency and omits standby losses and battery ageing.</p></article></div>
        <p className="caution">{caution}</p>
        <p className="sources"><a href="https://nep.rea.gov.ng/standalone-solar.html?utm_source=chatgpt.com">Nigerian REA standalone solar information</a><a href="https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis_en?utm_source=chatgpt.com">EU PVGIS · future panel sizing</a></p>
      </section>

      <section id="report" className="report panel" aria-labelledby="report-title">
        <div className="section-head"><div><h2 id="report-title">Installer report</h2><p>Copy the estimates or use your browser’s print dialog to save a PDF. Inputs stay in this tab.</p></div>
          <div className="actions"><button type="button" disabled={!valid} onClick={copyReport}>Copy report</button><button className="solid" type="button" disabled={!valid} onClick={() => window.print()}>Print / Save PDF</button></div>
        </div>
        <p role="status">{copied}</p>
        <label className="sr-only" htmlFor="report-text">Report text</label>
        <textarea className="report-screen" id="report-text" readOnly value={report} placeholder="Complete highlighted inputs to generate a report." rows={12} />
        <pre className="report-print">{report}</pre>
      </section>
    </main>
    <footer className="shell">PowerPlan NG · Planning estimates for Nigerian homes and small shops.</footer>
  </>;
}
