'use client';

import { useEffect, useState } from 'react';
import { calculate, defaultSettings, example, fmt, type Appliance } from '../../lib/plan';
import { comparePowerCosts, defaultQuote, examplePrices, inputNumber, installationSource, installerDirectory, monthlyUse, quoteExamples, quoteTotals, rechargePanels, type QuoteId, type QuotePrices } from '../../lib/household';
import { usePlanSession } from '../../lib/plan-session';
import { EquipmentPhoto } from './equipment-photo';
import { Breadcrumb, SafetyNote, SiteLink as Link } from '../shared';

const sample = example();
const naira = (n: number) => '₦' + fmt(n, 0);
const quoteLink = 'https://tabal.ng/product-category/solar-energy/';
const batteryQuoteLink = 'https://ogabassey.com/lithium-batteries/itel-ipl-25200x-24v-5kwh-lithium-battery';
const powerTypes = [
  { name: 'Generator', image: 'generator', url: 'https://electromart.com.ng/product/firman-generator-eco-3990es-2-5kva-max/', source: 'Generator listing' },
  { name: 'Grid-charged inverter', image: 'inverter', url: quoteLink, source: 'Inverter price reference' },
  { name: 'Solar and battery', image: 'solar', url: 'https://mercurydirect.com.ng/product/450-watts-solar-panel-mono/', source: 'Solar panel price reference' },
] as const;
const tariffLink = 'https://nerc.gov.ng/need-help/services/how-much-i-pay-for-electricity/';
const storeKey = 'powerplan-ng:setup-comparisons:v1';
const quoteDefaults = Object.fromEntries(quoteExamples.map(option => [option.id, examplePrices(option)])) as Record<QuoteId, QuotePrices>;

function Field({ label, value, onChange, min = 0, max }: {
  label: string; value: string; onChange: (value: string) => void; min?: number; max: number;
}) {
  return <label className="setup-field">{label}<input type="number" step="any" placeholder=" " min={min} max={max} value={value}
    onChange={event => onChange(event.target.value)} aria-invalid={value.trim() !== '' && inputNumber(value, min, max) === null} /></label>;
}

type Snapshot = { id: string; title: string; equipment: number; labor?: number; extras?: number; capacity: number; runtime: number; panelCount: number | null; charge: number; loads: string[] };
function readSnapshots(): Snapshot[] {
  const raw: unknown = JSON.parse(localStorage.getItem(storeKey) ?? '[]');
  if (!Array.isArray(raw)) return [];
  return raw.filter(entry => entry && typeof entry.id === 'string' && typeof entry.title === 'string' &&
    [entry.equipment, entry.capacity, entry.runtime, entry.charge].every(Number.isFinite) &&
    [entry.labor, entry.extras].every(value => value === undefined || Number.isFinite(value)) &&
    (entry.panelCount === null || Number.isFinite(entry.panelCount)) &&
    Array.isArray(entry.loads) && entry.loads.every((name: unknown) => typeof name === 'string'));
}

const costFields = [
  ['Outage days per month', '20', 0, 31], ['Years to compare', '5', 1, 30],
  ['Fuel price (₦ per litre)', '1000', 0, 100000], ['Generator litres per hour at this load', '0.7', .01, 100],
  ['Grid charging efficiency (%)', '80', 1, 100], ['Share of solar setup charged by sunlight (%)', '80', 0, 100],
  ['Generator purchase (₦)', '350000', 0, 100000000], ['Grid-charged inverter setup upfront cost (₦)', '1021500', 0, 100000000],
  ['Solar and battery setup upfront cost (₦)', '1800000', 0, 100000000], ['Generator upkeep per month (₦)', '5000', 0, 10000000],
  ['Inverter upkeep per month (₦)', '1000', 0, 10000000], ['Solar upkeep per month (₦)', '1500', 0, 10000000],
] as const;
const solarFields = [
  ['Recharge from (%)', '20', 0, 100], ['Recharge to (%)', '100', 0, 100], ['Panel rating (W)', '450', 1, 10000],
  ['Equivalent full-sun hours per day', '4', .1, 12], ['Energy reaching the battery (%)', '75', 1, 100],
] as const;

export function HouseholdWorkspace() {
  const { plan, ready } = usePlanSession('report');
  const appliances = plan?.items ?? sample;
  const settings = plan?.settings ?? defaultSettings;
  const [switches, setSwitches] = useState<Record<string, boolean>>({});
  const [budget, setBudget] = useState('1400000');
  const [charge, setCharge] = useState('100');
  const [choice, setChoice] = useState<QuoteId>(defaultQuote.id);
  const [quotes, setQuotes] = useState(quoteDefaults);
  const [tariff, setTariff] = useState('200');
  const [days, setDays] = useState('30');
  const [daily, setDaily] = useState<Record<string,string>>({});
  const [costs, setCosts] = useState<string[]>(costFields.map(field => field[1]));
  const [solar, setSolar] = useState<string[]>(solarFields.map(field => field[1]));
  const [saved, setSaved] = useState<Snapshot[]>([]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try { setSaved(readSnapshots()); } catch { setNotice('Saved setups could not be read in this browser.'); }
  }, []);

  const loads = appliances.map(item => ({ ...item, enabled: switches[item.id] ?? item.enabled }));
  const active = loads.filter(item => item.enabled && Number(item.hours) > 0 && Number(item.watts) > 0);
  const calculation = calculate(loads, { ...settings, battery: '2.56' });
  const load = calculation.results?.all;
  const chargePercent = inputNumber(charge, 0, 100);
  const budgetAmount = inputNumber(budget, 0, 100000000);
  const target = calculation.assumptions.window;
  const options = quoteExamples.map(option => {
    const integrated = 'integrated' in option;
    const totals = quoteTotals(quotes[option.id], integrated);
    const cost = totals?.total ?? null;
    const estimate = calculate(loads, { ...settings, battery: String(option.capacity) }).results?.all;
    const powerOK = Boolean(estimate && Math.max(estimate.continuousW, estimate.peakW) <= option.watts);
    return { ...option, cost, totals, integrated, powerOK, fullRuntime: powerOK ? estimate?.runtime ?? null : null };
  });
  const selected = options.find(option => option.id === choice)!;
  const runtime = selected.fullRuntime === null || chargePercent === null ? null : selected.fullRuntime * chargePercent / 100;
  const fits = options.filter(option => budgetAmount !== null && option.cost !== null && option.cost <= budgetAmount && option.fullRuntime !== null);
  const recommended = [...fits].sort((a, b) => {
    const meets = (option: typeof a) => (option.fullRuntime ?? 0) >= (target ?? Infinity);
    return Number(meets(b)) - Number(meets(a)) ||
      (meets(a) && meets(b) ? a.cost! - b.cost! : b.fullRuntime! - a.fullRuntime!);
  })[0];

  const solarValues = solarFields.map(([, , min, max], i) => inputNumber(solar[i], min, max));
  const sun = solarValues.some(value => value === null) || Number(solar[1]) < Number(solar[0]) ? null :
    rechargePanels({ capacity: selected.capacity, from: Number(solar[0])/100, to: Number(solar[1])/100,
      panelWatts: Number(solar[2]), sunHours: Number(solar[3]), yieldFraction: Number(solar[4])/100 });

  const billingDays = inputNumber(days, 1, 31);
  const gridRate = inputNumber(tariff, 0, 100000);
  const billRows = appliances.map(item => {
    const hours = inputNumber(daily[item.id] ?? '', 0, 24);
    const watts = inputNumber(item.watts, 0, 100000);
    const units = inputNumber(item.units, 1, 1000);
    return { ...item, hours, kWh: hours !== null && billingDays !== null && watts !== null && units !== null && Number.isInteger(units)
      ? monthlyUse(watts, units, hours, billingDays) : null };
  });
  const billReady = billingDays !== null && gridRate !== null && billRows.some(row => row.kWh !== null) &&
    billRows.every(row => !(daily[row.id] ?? '').trim() || row.kWh !== null);
  const ranked = [...billRows].filter(row => (row.kWh ?? 0) > 0).sort((a,b) => b.kWh! - a.kWh!);
  const billEnergy = ranked.reduce((sum,row) => sum + row.kWh!, 0);
  const biggest = ranked[0];
  const flexible = ranked.find(row => /fan|light|lamp|laptop|television|tv|gaming|console|desktop|monitor/i.test(row.name));
  const reducedHours = flexible ? Math.min(.5, flexible.hours!) : 0;
  const savedEnergy = flexible ? flexible.kWh! * reducedHours / flexible.hours! : 0;

  const costValues = costFields.map(([, , min, max], i) => inputNumber(costs[i], min, max));
  const [events, years, fuelPrice, litresPerHour, efficiency, solarShare, generator, inverter, pv, generatorUpkeep, inverterUpkeep, pvUpkeep] = costValues.map(Number);
  const costResult = !load?.wh || target === null || gridRate === null || costValues.some(value => value === null) ? null :
    comparePowerCosts({ demandKWh: load.wh / 1000 * events, hours: target * events, years, tariff: gridRate, fuelPrice, litresPerHour,
      chargingEfficiency: efficiency/100, solarShare: solarShare/100, upfront:[generator,inverter,pv], monthlyUpkeep:[generatorUpkeep,inverterUpkeep,pvUpkeep] });

  function updateQuote(id: QuoteId, field: keyof QuotePrices, value: string) {
    setQuotes(current => ({ ...current, [id]: { ...current[id], [field]: value } }));
  }

  function writeSnapshots(next: Snapshot[], message: string) {
    try {
      localStorage.setItem(storeKey, JSON.stringify(next));
      setSaved(next);
      setNotice(message);
    } catch { setNotice('This browser could not save the change.'); }
  }

  function save() {
    if (runtime === null || selected.totals === null || chargePercent === null || saved.length >= 6) return;
    const next = { id: crypto.randomUUID(), title: selected.name, equipment: selected.totals.equipment, labor: selected.totals.labor, extras: selected.totals.extras, runtime, capacity: selected.capacity,
      panelCount: sun?.count ?? null, charge: chargePercent, loads: active.map(item => item.name) };
    writeSnapshots([...saved,next], 'Setup saved on this browser.');
  }

  return <main id="content" className="shell inner-page setup-page">
    <Breadcrumb current="Household setup" />
    <h1>Plan your household power setup</h1>
    <p className="lead">Decide what stays on, compare what it costs, and take a shortlist to an installer.</p>
    <nav className="setup-jump" aria-label="Household setup tools"><a href="#simulator">Simulate a power cut</a><a href="#equipment">Budget and installation</a><a href="#running-cost">Compare running costs</a><a href="#bill">Estimate your bill</a><a href="#solar">Size solar panels</a><a href="#saved">Saved setups</a></nav>
    <section id="simulator" className="setup-card">
      <h2>What stays on during a power cut?</h2>
      <p>{!ready ? 'Loading your appliances.' : plan ? 'Using appliances from your saved Planner.' : 'Using the fictional Abuja example.'} These switches only affect this workspace. <Link href="/planner/">Edit appliance ratings and outage hours in the Planner</Link> or <Link href="/homes/">choose an energy profile</Link>.</p>
      <div className="setup-grid">
        <fieldset className="setup-switches"><legend>Appliances to run</legend>
          {loads.map(item => <label key={item.id}><input type="checkbox" checked={item.enabled} onChange={event => setSwitches({ ...switches, [item.id]: event.target.checked })} /> {item.name}</label>)}
          {!loads.length && <p>Add an appliance in the Planner to start.</p>}
        </fieldset>
        <div>
          <Field label="Share of usable battery charge left (%)" value={charge} onChange={setCharge} max={100} />
          <p className="setup-stat" aria-live="polite">{runtime !== null ? 'About ' + fmt(runtime,1) + ' hours left' : !load ? 'Check your appliance ratings' : !load.wh ? 'No appliances drawing power' : chargePercent === null ? 'Enter a charge from 0 to 100%' : 'Appliance power exceeds this inverter'}</p>
          <p>{selected.name} · {fmt(selected.capacity)} kWh battery. Uses average demand over your {target ?? 'planned'}-hour outage. It does not count down in real time.</p>
          {load?.unknownStartup && <p className="setup-alert">Starting power is unknown for some appliances. Check it before relying on this estimate.</p>}
        </div>
      </div>
      {calculation.rows.some(row => row.enabled && !row.load) && <p className="setup-alert">Complete the missing or invalid appliance figures in the Planner, or switch those appliances off here.</p>}
    </section>
    <section id="equipment" className="setup-card">
      <h2>Compare equipment within your budget</h2>
      <p>Compare four examples. Prices are editable, and budget fit includes equipment, installation labour, and any materials or delivery costs you enter.</p>
      <Field label="Total budget (₦)" value={budget} onChange={setBudget} max={100000000} />
      <p aria-live="polite">{budgetAmount === null ? 'Enter a valid equipment budget.' : !load?.wh ? 'Select appliances with valid power and running hours.' : recommended ?
        recommended.name + (recommended.fullRuntime! >= (target ?? Infinity) ? ' is the lowest-cost example with enough estimated runtime. Confirm battery and inverter suitability with an installer.' : ' gives the longest estimated runtime within your budget. The planned outage is longer.') :
        'No example fits both your budget and the selected load. Try turning off an appliance or updating your quotes.'}</p>
      <div className="setup-grid setup-quotes">{options.map(option => <article className="setup-option" key={option.id}>
        <h3>{option.name}</h3><p>{fmt(option.capacity)} kWh battery · {fmt(option.watts,0)} W inverter · {option.voltage}</p>
        <div className="setup-grid">
          {!option.integrated && <Field label={option.name + ' battery price (₦)'} value={quotes[option.id].battery} max={100000000}
            onChange={value => updateQuote(option.id, 'battery', value)} />}
          <Field label={option.name + (option.integrated ? ' equipment price (₦)' : ' inverter price (₦)')} value={quotes[option.id].inverter} max={100000000}
            onChange={value => updateQuote(option.id, 'inverter', value)} />
          <Field label={option.name + ' installation labour (₦)'} value={quotes[option.id].labor} max={100000000}
            onChange={value => updateQuote(option.id, 'labor', value)} />
          <Field label={option.name + ' materials and delivery (₦)'} value={quotes[option.id].extras} max={100000000}
            onChange={value => updateQuote(option.id, 'extras', value)} />
        </div>
        <p><strong>{option.cost === null ? 'Complete the cost fields' : naira(option.cost) + ' estimated total'}</strong>
          {option.cost !== null && budgetAmount !== null && (option.cost > budgetAmount ? ' · Over budget by ' + naira(option.cost-budgetAmount) : ' · Within budget')}</p>
        {option.totals && <p>{naira(option.totals.equipment)} equipment · {naira(option.totals.labor)} labour · {naira(option.totals.extras)} materials and delivery</p>}
        <p className="budget-references">{option.sources.map(([label,url]) => <a key={url} href={url}>{label}</a>)}</p>
        <p>{option.fullRuntime !== null ? 'About ' + fmt(option.fullRuntime,1) + ' hours from a full battery' : load?.wh && !option.powerOK ? 'Selected appliances exceed the conservative inverter power check' : 'Runtime unavailable'}</p>
        <button type="button" aria-pressed={choice === option.id} onClick={() => setChoice(option.id)}>{choice === option.id ? 'Selected for simulation' : 'Simulate ' + option.name.toLowerCase()}</button>
      </article>)}</div>
      <div className="setup-grid">
        <article className="setup-option"><EquipmentPhoto type="battery" /><h3>Lithium batteries</h3><p><a href={quoteLink}>Compact battery price reference</a> · <a href={batteryQuoteLink}>Larger battery price reference</a></p></article>
        <article className="setup-option"><EquipmentPhoto type="inverter" /><h3>Inverter</h3><p><a href={quoteLink}>3 kW inverter price reference</a></p></article>
      </div>
      <p>Equipment images are illustrative. Check the linked listings for the actual models and prices. Installation labour figures are editable allowances. Add any cables, changeover, protection, commissioning or delivery charges your quote lists separately. <a href={installationSource}>Installation benchmark</a></p>
      <aside className="setup-alert"><strong>Before buying</strong><p>Ask a <a href={installerDirectory}>NEMSA-certified installer</a> to review the exact models, battery discharge limits, inverter running watts and starting surge. Have them confirm the backed-up circuits and provide an itemised site quote. The shortlist checks estimated load and cost. It does not verify equipment pairing or the site installation.</p></aside>
    </section>
    <section id="running-cost" className="setup-card">
      <h2>Generator, inverter or solar?</h2>
      <p>Compare the same planned backup use. The generator runs for the full outage. The grid-charged inverter uses grid power to recharge. The solar setup uses grid power for any share you don’t expect sunlight to cover.</p>
      <details open><summary>Edit cost assumptions</summary>
        <button type="button" disabled={selected.cost === null} onClick={() => setCosts(current => current.map((value,index) => index === 7 ? String(selected.cost) : value))}>Use selected setup total for grid-charged inverter</button>
        <div className="setup-grid">
        <Field label="Electricity tariff (₦ per kWh)" value={tariff} onChange={setTariff} max={100000} />
        {costFields.map(([label,,min,max], i) => <Field key={label} label={label} value={costs[i]} min={min} max={max}
          onChange={value => setCosts(costs.map((old,index) => i === index ? value : old))} />)}
      </div></details>
      <div className="setup-grid">{powerTypes.map(({name,image,url,source},i) => <article key={name} className="setup-option">
        <EquipmentPhoto type={image} compact />
        <h3>{name}</h3>
        <div aria-live="polite">{costResult ? <>
          <p><strong>{naira(costResult[i].monthly)} per month</strong></p><p>{naira(costResult[i].total)} total over {years} years</p>
          {i !== 0 && <p>{naira(Math.abs(costResult[0].total - costResult[i].total))} {costResult[i].total <= costResult[0].total ? 'less' : 'more'} than the generator over {years} years</p>}
        </> : <p>Enter valid costs and select appliances to compare.</p>}</div>
        <a href={url}>{source}</a>
      </article>)}</div>
      <p>Inputs start with illustrative figures. Use your own quotes, fuel use and electricity rate. Totals include the upkeep you enter and use constant prices. Add an upkeep allowance for replacements if relevant. Cost comparison does not check whether each system can meet the load. <a href={tariffLink}>How NERC explains electricity tariffs</a></p>
    </section>
    <section id="bill" className="setup-card">
      <h2>Estimate your electricity bill</h2>
      <p>Enter typical daily running hours for your appliances, including use outside outages. Blank rows are left out. Add missing appliances in the Planner.</p>
      <div className="setup-grid"><Field label="Billing days" value={days} onChange={setDays} min={1} max={31} /><Field label="Rate from your electricity bill (₦ per kWh)" value={tariff} onChange={setTariff} max={100000} /></div>
      <div className="setup-grid">{billRows.map(row => <div key={row.id}>
        <Field label={row.name + ' daily hours'} value={daily[row.id] ?? ''} onChange={hours => setDaily({ ...daily, [row.id]: hours })} max={24} />
        {row.kWh !== null && <small>{fmt(row.kWh,2)} kWh for the billing period</small>}
      </div>)}</div>
      <p className="setup-stat" aria-live="polite">{billReady ? fmt(billEnergy,2) + ' kWh · ' + naira(billEnergy * gridRate!) : 'Enter daily hours for at least one appliance and check your tariff and ratings.'}</p>
      {billReady && biggest && <div className="setup-option">
        <h3>Where to look for savings</h3><p>{biggest.name} uses the most energy among the appliances entered.</p>
        <ol>{ranked.slice(0,3).map(row => <li key={row.id}>{row.name}: {fmt(row.kWh!,2)} kWh</li>)}</ol>
        {flexible && <p>If practical, use {flexible.name} for {fmt(reducedHours,1)} fewer hours per day to save about {fmt(savedEnergy,2)} kWh ({naira(savedEnergy * gridRate!)}).</p>}<p>For a replacement, compare energy-label kWh for models with the same capacity. For fans and electronics, compare running watts for models that do the same job.</p>
        {ranked.some(row => /incandescent|fluorescent/i.test(row.name)) && <p>For older bulbs or tubes, compare an LED with similar brightness and lower watts.</p>}
      </div>}
      <p>Energy charges only. Taxes, fixed fees, arrears and estimated billing can change what you pay.</p>
    </section>
    <section id="solar" className="setup-card">
      <h2>How many panels could recharge the battery?</h2>
      <p>Estimate a one-day recharge for the selected {fmt(selected.capacity)} kWh battery. Use a local estimate for your season and allow for shading, heat and charging losses.</p>
      <div className="setup-grid">{solarFields.map(([label,,min,max],i) => <Field key={label} label={label} value={solar[i]} min={min} max={max}
        onChange={value => setSolar(solar.map((old,index) => i === index ? value : old))} />)}</div>
      <p className="setup-stat" aria-live="polite">{sun ? sun.count + (sun.count === 1 ? ' panel' : ' panels') + ' · ' + fmt(sun.recharge,2) + ' kWh to refill' : 'Check the solar inputs. The target charge must be at least the starting charge.'}</p>
      <div className="setup-solar-photo"><EquipmentPhoto type="solar" /><a href={powerTypes[2].url}>{powerTypes[2].source}</a></div>
      <p>Recharge only. It does not include appliances running while the panels charge or check roof and equipment limits. <a href="https://globalsolaratlas.info/map?c=8.363693%2C11.25%2C4&r=NGA">Look up solar resource in Nigeria</a></p>
    </section>
    <section id="saved" className="setup-card">
      <h2>Save and compare setups</h2>
      <p>Save up to six snapshots to compare quoted cost, backup time, and solar needs on this browser.</p>
      <button type="button" disabled={!ready || runtime === null || selected.cost === null || saved.length >= 6} onClick={save}>Save current setup</button>
      <p role="status">{notice}</p>
      {!saved.length && <p>No saved setups yet.</p>}
      <div className="setup-grid">{saved.map((entry,index) => <article className="setup-option" key={entry.id}>
        <h3>{index+1}. {entry.title}</h3><p>{entry.labor === undefined ? naira(entry.equipment) + ' equipment (labour not recorded)' : naira(entry.equipment + entry.labor + (entry.extras ?? 0)) + ' estimated total'} · {fmt(entry.capacity)} kWh battery</p>
        {entry.labor !== undefined && <p>{naira(entry.equipment)} equipment · {naira(entry.labor)} labour · {naira(entry.extras ?? 0)} materials and delivery</p>}
        <p>{fmt(entry.runtime,1)} hours at {entry.charge}% usable charge · {entry.panelCount ?? 'Unknown'} recharge panels</p>
        <p>{entry.loads.join(', ')}</p><button type="button" onClick={() => writeSnapshots(saved.filter(item => item.id !== entry.id), 'Setup removed.')}>Remove setup {index+1}</button>
      </article>)}</div>
    </section>
    <SafetyNote />
  </main>;
}
