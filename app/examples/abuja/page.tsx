import type { Metadata } from 'next';
import { SiteLink as Link } from '../../shared';
import { Artwork, PlanCard, SafetyNote } from '../../shared';
import { calculate, defaultSettings, example, fmt } from '../../../lib/plan';

export const metadata: Metadata = { title: 'Abuja household example' };
const { rows, results } = calculate(example(), defaultSettings);

export default function AbujaExample() {
  return <main id="content" className="shell inner-page">
    <p className="breadcrumbs"><Link href="/">Home</Link> / Abuja example</p>
    <section className="case-hero">
      <div><p className="kicker">Fictional household · Abuja</p><h1>Eight hours, five everyday loads.</h1>
        <p>During an eight-hour outage, this household wants to keep food cool, a room comfortable, the lights on and the internet available. The laptop is the optional load.</p>
        <Link href="/planner/?example=abuja" className="button solid">Use this example in my plan <span aria-hidden="true">↗</span></Link>
        <p className="muted action-hint">This replaces any plan currently saved in this browser.</p>
      </div><figure><Artwork name="courtyard" alt="Fictional Abuja courtyard home with a cream facade and shaded outdoor area" priority /><figcaption>Original illustration of a fictional home</figcaption></figure>
    </section>
    <section className="case-body"><div><h2>What the household runs</h2><p>These values are assumptions for the example. The fridge is plugged in during the outage, with its compressor assumed to run for the equivalent of three hours.</p>
      <ul className="case-loads">{rows.map(row => <li key={row.id}><strong>{row.name}</strong><span>{row.watts} W × {row.hours} h × {row.units}</span><b>{fmt(row.load?.wh ?? 0)} Wh</b></li>)}</ul>
      <p className="muted">Both plans use a 2 kWh nominal battery, 80% usable fraction, 90% inverter efficiency, and 20% continuous headroom.</p>
    </div><div><h2>Estimated outcomes</h2><div className="plans"><PlanCard title="Essentials only" plan={results?.essentials ?? null} primary /><PlanCard title="All selected appliances" plan={results?.all ?? null} /></div></div></section>
    <SafetyNote />
  </main>;
}
