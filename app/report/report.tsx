'use client';

import { SiteLink as Link } from '../shared';
import { useRef, useState } from 'react';
import { calculate, fmt, type Plan } from '../../lib/plan';
import { caution, methodology } from '../../lib/content';
import { usePlanSession } from '../../lib/plan-session';
import { PlanCard, SafetyNote } from '../shared';
import { RouteHero } from '../route-hero';

function describePlan(title: string, plan: Plan) {
  return [
    title, fmt(plan.wh) + ' Wh appliance energy (AC)', fmt(plan.usableKWh, 3) + ' kWh required usable (DC)',
    fmt(plan.nominalKWh, 3) + ' kWh required nominal', fmt(plan.runningW, 1) + ' W simultaneous running load',
    fmt(plan.continuousW, 1) + ' W continuous inverter target', fmt(plan.peakW, 1) + (plan.unknownStartup ? ' W known startup estimate; some surge values unknown' : ' W estimated startup peak'),
    plan.runtime === null ? 'No load' : fmt(plan.runtime, 1) + ' h projected runtime',
  ].join('\n');
}

export function Report() {
  const { plan, ready } = usePlanSession('report');
  const [status, setStatus] = useState('');
  const [showText, setShowText] = useState(false);
  const fallback = useRef<HTMLTextAreaElement>(null);
  const calculation = plan ? calculate(plan.items, plan.settings) : null;
  const results = calculation?.results;

  if (!ready || !plan || !plan.items.length || !results?.all || !results.essentials) {
    return <main id="content" className="shell inner-page report-page workflow-page report-studio">
      <p className="breadcrumbs"><Link href="/planner/">← Back to planner</Link></p>
      <RouteHero title="Installer report" scene="shop" />
      {!ready ? <p role="status">Opening your report…</p> : <div className="panel empty">
        <h2>{plan?.items.length ? 'Complete your planner inputs' : 'No saved appliance plan'}</h2>
        <p>{plan?.items.length ? 'Finish the highlighted inputs in the planner to generate both estimates.' : 'Add an appliance in this browser or load the fictional Abuja example to generate a report.'}</p>
        <Link className="button solid" href="/planner/">Back to planner</Link>
      </div>}
    </main>;
  }
  const rows = calculation?.rows ?? [];
  const active = rows.filter(row => row.enabled && row.load && row.load.wh > 0);
  const total = results.all.wh;
  const share = (wh: number) => total ? wh / total * 100 : 0;
  const assumptions = [
    ['Shared outage window', plan.settings.window + ' h'],
    ['Comparison battery', plan.settings.battery + ' kWh nominal'],
    ['Available AC energy', fmt(results.comparisonAC, 3) + ' kWh'],
    ['Usable battery fraction', plan.settings.usable + '%'],
    ['Inverter efficiency', plan.settings.efficiency + '%'],
    ['Continuous headroom', plan.settings.headroom + '%'],
  ];
  const source = plan.fictional ? 'Based on an illustrative, fictional Abuja household. Entered values are not verified measurements.' : 'Based on the values entered in this browser. Estimates are illustrative.';
  const text = [
    'POWERPLAN NG · INSTALLER REPORT', source, caution,
    'ASSUMPTIONS\n' + assumptions.map(([key,value]) => key + ': ' + value).join('\n'),
    describePlan('ESSENTIALS ONLY', results.essentials),
    describePlan('ALL SELECTED APPLIANCES', results.all),
    'APPLIANCES\n' + rows.map(row => [
      row.name, row.enabled ? 'On' : 'Off', row.essential ? 'Essential' : 'Optional',
      row.load ? row.watts + ' W × ' + row.hours + ' h × ' + row.units + ' = ' + fmt(row.load.wh) + ' Wh if included' : 'Incomplete off-load inputs',
      'Startup: ' + (row.startup.trim() ? row.startup + ' W per unit (entered)' : 'unknown'),
    ].join(' · ')).join('\n'),
    'Nominal capacity avoided by switching off loads: ' + (results.saved === null ? 'Unavailable' : fmt(results.saved, 3) + ' kWh'),
    methodology,
  ].join('\n\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Report copied.');
    } catch {
      setShowText(true);
      setStatus('Select and copy the report text below.');
      requestAnimationFrame(() => fallback.current?.select());
    }
  }

  function downloadReport() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'PowerPlan-NG-installer-report.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Report downloaded.');
  }
  return <main id="content" className="shell inner-page report-page workflow-page report-studio">
    <p className="breadcrumbs"><Link href="/planner/">← Back to planner</Link></p>
    <RouteHero title="Installer report" description={source} scene="shop">
      <div className="actions report-actions"><button onClick={copy}>Copy report</button><button onClick={downloadReport}>Download text</button><button className="solid" onClick={() => window.print()}>Print / Save PDF</button></div>
    </RouteHero>
    <p className="copy-status" role="status">{status}</p>
    {showText && <textarea className="report-fallback" ref={fallback} aria-label="Copyable report text" readOnly value={text} rows={10} />}
    <SafetyNote />
    <div className="report-estimates"><div><h2>Comparison summary</h2><div className="plans">
      <PlanCard title="Essentials only" plan={results.essentials} primary /><PlanCard title="All selected appliances" plan={results.all} />
    </div><p className="muted report-saving">Nominal capacity avoided by switching loads off: <strong>{results.saved === null ? 'Unavailable' : fmt(results.saved, 3) + ' kWh'}</strong>.</p></div>
    <section className="panel report-assumptions" aria-labelledby="report-assumptions"><h2 id="report-assumptions">Assumptions</h2><dl>{assumptions.map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></section></div>
    <section className="panel energy" aria-labelledby="energy"><h2 id="energy">Where the energy goes</h2>
      <p className="muted">Share of the {fmt(total)} Wh consumed by all selected loads in the outage window.</p>
      {active.length ? <ul>{active.map(row => <li key={row.id}><span>{row.name}</span><span className="meter" aria-hidden="true"><i style={{ width: share(row.load!.wh) + '%' }} /></span><strong>{fmt(row.load!.wh)} Wh</strong></li>)}</ul> : <p>No enabled loads consume energy in this plan.</p>}
    </section>
    <section className="report-breakdown" aria-labelledby="breakdown"><h2 id="breakdown">Appliance breakdown</h2>
      <table><caption className="sr-only">Appliance inputs and calculated energy per outage window</caption><thead><tr><th scope="col">Appliance</th><th scope="col">Load details</th><th scope="col">AC energy</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}><th scope="row">{row.name || 'Unnamed appliance'}<small>{row.enabled ? 'On' : 'Off'} · {row.essential ? 'Essential' : 'Optional'}</small></th>
        <td>{row.load ? <>{row.watts} W × {row.hours} h × {row.units}<small>Startup {row.startup.trim() ? row.startup + ' W / unit' : 'unknown'}</small></> : 'Inputs incomplete'}</td>
        <td>{row.enabled && row.load ? fmt(row.load.wh) + ' Wh' : '—'}</td></tr>)}</tbody></table>
    </section>
    <section className="report-method"><h2>Method</h2><p>{methodology}</p><Link href="/method/">Read the full method ↗</Link></section>
  </main>;
}
