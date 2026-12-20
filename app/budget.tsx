'use client';
import { useState } from 'react';
import { SiteLink as Link } from './shared';
import { calculate, defaultSettings, example, fmt, type Appliance, type Settings } from '../lib/plan';

const fields = [
  ['budget','Equipment budget (₦)','1000000'], ['batteryPrice','Battery price (₦)','614250'],
  ['inverterPrice','Inverter price (₦)','362250'], ['capacity','Battery size (kWh)','2.56'],
  ['power','Inverter running power (W)','3000'],
] as const;
const sample = example();
const money = (n: number) => '₦' + fmt(n,0);

export function Budget({items, settings, overview = false}: {items?: Appliance[]; settings?: Settings; overview?: boolean}) {
  const [values,setValues] = useState<Record<string,string>>(Object.fromEntries(fields.map(([key,,value])=>[key,value])));
  const [selected,setSelected] = useState(sample.map(item=>item.id));
  const loads = items ?? sample.filter(item=>selected.includes(item.id));
  const assumptions = {...(settings ?? defaultSettings),battery:values.capacity};
  const results = calculate(loads,assumptions).results;
  const valid = fields.every(([key])=>Number.isFinite(Number(values[key])) && Number(values[key]) > 0);
  const total = Number(values.batteryPrice)+Number(values.inverterPrice);
  const left = Number(values.budget)-total;
  const full = results?.all;
  const share = full?.wh ? Math.min(100, Math.round((results?.essentials?.wh ?? 0) / full.wh * 100)) : 0;
  return <section className="budget-tool" aria-labelledby="budget-title">
    <h2 id="budget-title">What can your budget keep on?</h2>
    <p>Try the example equipment or enter the prices and ratings from a quote. <Link href="/setup/#equipment">Compare equipment sizes and prices</Link>.</p>
    {overview && <div className="budget-overview" aria-label="Estimated energy overview">
      <article><h3>Total energy</h3><strong>{full ? fmt(full.wh / 1000, 3) + ' kWh' : 'Unavailable'}</strong><p>Energy used in the example power cut</p></article>
      <article><h3>Battery energy available</h3><strong>{results ? fmt(results.comparisonAC, 3) + ' kWh' : 'Unavailable'}</strong><p>Energy the battery can deliver to appliances</p></article>
      <article><h3>Energy for must-haves</h3><strong>{full?.wh ? share + '%' : 'No energy in use'}</strong><meter aria-label="Share of energy used by must-haves" value={share} max={100}>{share}%</meter></article>
    </div>}
    {!items && <fieldset><legend>Try the Abuja household example</legend>{sample.map(item=><label key={item.id}><input type="checkbox" checked={selected.includes(item.id)} onChange={e=>setSelected(e.target.checked?[...selected,item.id]:selected.filter(id=>id!==item.id))}/> {item.name}</label>)}</fieldset>}
    <div className="budget-grid">{fields.map(([key,label])=><label key={key}>{label}<input type="number" min="0.001" step="any" value={values[key]} onChange={e=>setValues({...values,[key]:e.target.value})}/></label>)}</div>
    <div aria-live="polite">{!valid?<p>Enter a positive number in each field.</p>:<>
      <p><strong>{money(total)} for equipment.</strong> {left<0?money(-left)+' over budget. This equipment does not fit your budget.':money(left)+' left before installation and delivery.'}</p>
      {left>=0 && <div className="budget-grid">{(['essentials','all'] as const).map(mode=>{
        const plan=results?.[mode];
        const names=loads.filter(item=>item.enabled && Number(item.hours)>0 && Number(item.watts)>0 && (mode==='all'||item.essential)).map(item=>item.name);
        return <article key={mode}><h3>{mode==='essentials'?'Must-haves only':'Everything selected'}</h3>
          {!plan?<p>Check appliance details and backup settings.</p>:!names.length?<p>No appliances selected for this option.</p>:<>
            <p>{names.join(', ')}</p>
            {Math.max(plan.continuousW,plan.peakW)>Number(values.power)?<p>This set exceeds the inverter’s power limit.</p>:<><p><strong>About {fmt(plan.runtime ?? 0,1)} hours</strong> at your average usage over {assumptions.window} hours.</p>{plan.unknownStartup&&<p>Starting power is unknown for some appliances. Check their ratings.</p>}</>}
          </>}
        </article>;
      })}</div>}
    </>}</div>
    <p><small>Example equipment prices from <a href="https://tabal.ng/product-category/solar-energy/">Tabal Nigeria</a>. Prices vary. Wiring, panels, delivery and installation are separate. Ask an installer to verify compatibility and starting power.</small></p>
  </section>;
}
