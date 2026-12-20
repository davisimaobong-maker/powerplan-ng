'use client';
import { useState } from 'react';
import { SiteLink as Link } from './shared';
import { defaultQuote, examplePrices, inputNumber, installationSource, installerDirectory, quoteExamples, quoteTotals } from '../lib/household';
import { calculate, defaultSettings, example, fmt, type Appliance, type Settings } from '../lib/plan';

const fields = [
  ['budget','Total budget (₦)',0], ['battery','Battery price (₦)',0],
  ['inverter','Inverter price (₦)',0], ['labor','Installation labour (₦)',0],
  ['extras','Materials and delivery (₦)',0], ['capacity','Battery size (kWh)',0.001],
  ['power','Inverter running power (W)',1],
] as const;
const sample = example();
const money = (n: number) => '₦' + fmt(n,0);

export function Budget({items, settings, overview = false}: {items?: Appliance[]; settings?: Settings; overview?: boolean}) {
  const [preset, setPreset] = useState<string>(defaultQuote.id);
  const exampleOption = quoteExamples.find(option => option.id === preset);
  const integrated = exampleOption ? 'integrated' in exampleOption : false;
  const [values,setValues] = useState(() => ({ budget: '1100000', ...examplePrices(defaultQuote), capacity: String(defaultQuote.capacity), power: String(defaultQuote.watts) }));

  function choosePreset(id: string) {
    setPreset(id);
    const option = quoteExamples.find(item => item.id === id);
    if (option) setValues(current => ({ ...current, ...examplePrices(option), capacity: String(option.capacity), power: String(option.watts) }));
  }
  const [selected,setSelected] = useState(sample.map(item=>item.id));
  const loads = items ?? sample.filter(item=>selected.includes(item.id));
  const assumptions = {...(settings ?? defaultSettings),battery:values.capacity};
  const results = calculate(loads,assumptions).results;
  const totals = quoteTotals(values, integrated);
  const budgetAmount = inputNumber(values.budget, 0, 100000000);
  const power = inputNumber(values.power, 1, 1000000);
  const left = totals && budgetAmount !== null ? budgetAmount - totals.total : null;
  const full = results?.all;
  const share = full?.wh ? Math.min(100, Math.round((results?.essentials?.wh ?? 0) / full.wh * 100)) : 0;
  return <section id="budget" className="budget-tool" aria-labelledby="budget-title">
    <h2 id="budget-title">What can your budget keep on?</h2>
    <p>Try the example equipment or enter the prices and ratings from a quote. <Link href="/setup/#equipment">Compare equipment sizes and prices</Link>.</p>
    {overview && <div className="budget-overview" aria-label="Estimated energy overview">
      <article><h3>Total energy</h3><strong>{full ? fmt(full.wh / 1000, 3) + ' kWh' : 'Unavailable'}</strong><p>Energy used in the example power cut</p></article>
      <article><h3>Battery energy available</h3><strong>{results ? fmt(results.comparisonAC, 3) + ' kWh' : 'Unavailable'}</strong><p>Energy the battery can deliver to appliances</p></article>
      <article><h3>Energy for must-haves</h3><strong>{full?.wh ? share + '%' : 'No energy in use'}</strong><meter aria-label="Share of energy used by must-haves" value={share} max={100}>{share}%</meter></article>
    </div>}
    {!items && <fieldset><legend>Try the Abuja household example</legend>{sample.map(item=><label key={item.id}><input type="checkbox" checked={selected.includes(item.id)} onChange={e=>setSelected(e.target.checked?[...selected,item.id]:selected.filter(id=>id!==item.id))}/> {item.name}</label>)}</fieldset>}
    <label className="budget-preset">Battery and inverter example
      <select value={preset} onChange={event => choosePreset(event.target.value)}>
        {quoteExamples.map(option => <option key={option.id} value={option.id}>{option.name} · {option.capacity} kWh / {fmt(option.watts,0)} W</option>)}
        <option value="custom">My own quote</option>
      </select>
    </label>
    {integrated && <p>Battery included in the all-in-one equipment price.</p>}
    <div className="budget-grid">{fields.filter(([key])=>!integrated || key !== 'battery').map(([key,label,min])=><label key={key}>
      {integrated && key === 'inverter' ? 'All-in-one equipment price (₦)' : label}
      <input type="number" min={min} step="any" value={values[key]} onChange={e=>setValues({...values,[key]:e.target.value})}/>
    </label>)}</div>
    <div aria-live="polite">{!totals || left === null || power === null?<p>Enter valid amounts and inverter power. Use zero for costs already included elsewhere.</p>:<>
      <p><strong>{money(totals.total)} estimated total.</strong> {left<0?money(-left)+' over budget.':money(left)+' left after entered costs.'}</p>
      <p>{money(totals.equipment)} equipment · {money(totals.labor)} labour · {money(totals.extras)} materials and delivery</p>
      {left>=0 && <div className="budget-grid">{(['essentials','all'] as const).map(mode=>{
        const plan=results?.[mode];
        const names=loads.filter(item=>item.enabled && Number(item.hours)>0 && Number(item.watts)>0 && (mode==='all'||item.essential)).map(item=>item.name);
        return <article key={mode}><h3>{mode==='essentials'?'Must-haves only':'Everything selected'}</h3>
          {!plan?<p>Check appliance details and backup settings.</p>:!names.length?<p>No appliances selected for this option.</p>:<>
            <p>{names.join(', ')}</p>
            {Math.max(plan.continuousW,plan.peakW)>power?<p>This set exceeds the conservative inverter power check.</p>:<><p><strong>About {fmt(plan.runtime ?? 0,1)} hours</strong> at your average usage over {assumptions.window} hours.</p>{plan.unknownStartup&&<p>Starting power is unknown for some appliances. Check their ratings.</p>}</>}
          </>}
        </article>;
      })}</div>}
    </>}</div>
    {exampleOption && <p className="budget-references">{exampleOption.sources.map(([label,url])=><a key={url} href={url}>{label}</a>)}</p>}
    <p><small>Installation labour is an editable allowance, informed by a <a href={installationSource}>published installation price list</a>. Materials, delivery and panels are excluded unless you enter them. Have a <a href={installerDirectory}>NEMSA-certified installer</a> verify equipment compatibility and power limits.</small></p>
  </section>;
}
