import type { Metadata } from 'next';
import { SiteLink as Link } from '../../shared';
import { PlanCard, SafetyNote } from '../../shared';
import { calculate, defaultSettings, example, fmt } from '../../../lib/plan';
import { base } from '../../../lib/content';

export const metadata: Metadata = { title: 'Abuja household example' };
const { rows, results } = calculate(example(), defaultSettings);

export default function AbujaExample() {
  return <main id="content" className="shell inner-page case-studio">
    <p className="breadcrumbs"><Link href="/">Home</Link> / Abuja example</p>
    <section className="case-hero">
      <div><p className="kicker">Fictional household · Abuja</p><h1>Eight hours, five everyday loads.</h1>
        <p>In this fictional Abuja household, an eight-hour outage carries into the evening. The fridge, fan, lights and router stay in the essential plan. The family can defer laptop use, so it belongs in the comparison plan.</p>
        <Link href="/planner/?example=abuja" className="button solid">Use this example in my plan <span aria-hidden="true">↗</span></Link>
        <p className="muted action-hint">This replaces any plan currently saved in this browser.</p>
      </div><figure><img src={base + '/ambient/abuja-evening.jpg'} alt="Concept illustration of a fictional Abuja courtyard at blue hour" width={1000} height={625} fetchPriority="high" /><figcaption>Original illustration of a fictional home</figcaption></figure>
    </section>
    <section className="case-body"><div><h2>What stays on through the evening</h2><p>These values are assumptions for the example. The fridge is plugged in during the outage, with its compressor assumed to run for the equivalent of three hours.</p>
      <ul className="case-loads">{rows.map(row => <li key={row.id}><strong>{row.name}</strong><span>{row.watts} W × {row.hours} h × {row.units}</span><b>{fmt(row.load?.wh ?? 0)} Wh</b></li>)}</ul>
      <p className="muted">Both plans use a 2 kWh nominal battery, 80% usable fraction, 90% inverter efficiency, and 20% continuous headroom.</p>
    </div><div><h2>Estimated outcomes</h2><div className="plans"><PlanCard title="Essentials only" plan={results?.essentials ?? null} primary /><PlanCard title="All selected appliances" plan={results?.all ?? null} /></div></div></section>
    <SafetyNote />
  </main>;
}
