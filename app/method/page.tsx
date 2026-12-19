import type { Metadata } from 'next';
import { SiteLink as Link } from '../shared';
import { SafetyNote } from '../shared';
import { RouteHero } from '../route-hero';
import { MotionSurface } from '../motion-surface';

export const metadata: Metadata = { title: 'Calculation method' };
export default function Method() {
  return <main id="content" className="shell inner-page method-page workflow-page">
    <MotionSurface className="method-breadcrumb"><nav aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Method</span></nav></MotionSurface>
    <RouteHero title="How the estimates work" description="Use your appliance labels and equipment data where possible. The calculator uses the same battery and outage window for both comparisons." scene="equipment" />
    <div className="method-grid"><article><h2>Energy &amp; capacity</h2><p>AC Wh is the sum of watts × equivalent running hours × quantity. Divide AC energy by inverter efficiency to get usable battery energy, then divide by the usable battery fraction to get nominal capacity. A fridge can be plugged in for eight hours while its compressor runs for only part of that time.</p></article>
    <article><h2>Running &amp; startup watts</h2><p>Every included positive-hours load is assumed to overlap. Continuous power includes your chosen headroom. The peak adds the largest single-unit startup increase. Unknown surge or concurrent starts can raise the actual peak. A VA comparison requires power factor.</p></article>
    <article><h2>Runtime</h2><p>Comparison AC energy equals nominal capacity × usable fraction × inverter efficiency. Divide it by the average AC load over the shared outage window. This extrapolates the same usage mix and omits standby losses and battery ageing.</p></article></div>
    <SafetyNote />
    <section className="method-finish" aria-labelledby="method-next"><h2 id="method-next">Apply these assumptions to your loads</h2><p className="sources"><a href="https://nep.rea.gov.ng/standalone-solar.html?utm_source=chatgpt.com">Nigerian REA standalone solar information</a><a href="https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis_en?utm_source=chatgpt.com">EU PVGIS · future panel sizing</a></p>
    <MotionSurface className="method-planner-cta"><Link href="/planner/">Go to planner <span aria-hidden="true">→</span></Link></MotionSurface></section>
  </main>;
}
