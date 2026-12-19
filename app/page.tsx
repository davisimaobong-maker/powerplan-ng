import { Artwork, SafetyNote, SiteLink as Link } from './shared';
import { SceneSelector } from './scene-selector';
import { calculate, defaultSettings, example, fmt } from '../lib/plan';

const snapshot = calculate(example(), defaultSettings).results!;

export default function Home() {
  return <main id="content" className="cover">
    <section className="cover-hero shell" aria-labelledby="home-title">
      <div className="cover-copy">
        <h1 id="home-title">Plan power for <em>what matters.</em></h1>
        <p>Estimate what it takes to keep the lights, fridge and other essentials running during an outage at home or at your shop.</p>
        <div className="actions"><Link className="button cover-cta" href="/planner/">Go to planner <span aria-hidden="true">↗</span></Link><Link className="cover-text-link" href="/examples/abuja/">See the Abuja example <span aria-hidden="true">→</span></Link></div>
      </div>
      <SceneSelector />
    </section>

    <section className="shell cover-comparison" aria-labelledby="sample-title">
      <div className="snapshot-copy"><h2 id="sample-title">The same outage. Two plans.</h2><p>See how one fictional Abuja household’s choices change its battery estimate during an eight-hour outage.</p><Link href="/examples/abuja/">Explore the assumptions <span aria-hidden="true">↗</span></Link></div>
      <dl className="snapshot-values">
        <div><dt>Essentials only</dt><dd>{fmt(snapshot.essentials!.nominalKWh, 3)} <small>kWh</small></dd><span>Required nominal battery</span></div>
        <div><dt>All selected appliances</dt><dd>{fmt(snapshot.all!.nominalKWh, 3)} <small>kWh</small></dd><span>Required nominal battery</span></div>
      </dl>
    </section>

    <div className="shell"><SafetyNote /></div>

    <section className="shell cover-studies" aria-labelledby="applications">
      <div className="section-intro"><h2 id="applications">What needs to stay on?</h2><p>Start with the work your appliances need to do. Then check what happens when you remove optional loads.</p></div>
      <div className="stories">
        <article className="story"><Artwork name="shop" alt="Original concept illustration of a neighbourhood shop with a striped awning" /><div><h3>Keep the shop open</h3><p>Compare essentials like lights and a fan with other devices you can switch off.</p><Link href="/planner/">Choose your loads <span aria-hidden="true">↗</span></Link></div></article>
        <article className="story"><Artwork name="equipment" alt="Original concept illustration of a battery, table fan and router" /><div><h3>Read the equipment numbers</h3><p>Running watts, startup watts and battery capacity each answer a different question.</p><Link href="/method/">Read the method <span aria-hidden="true">↗</span></Link></div></article>
      </div>
    </section>

    <section className="report-callout shell"><div><h2>Bring a clear plan to your installer.</h2><p>Save both estimates, your assumptions, and your appliance list in a printable report.</p></div><Link className="button solid" href="/report/">Open installer report <span aria-hidden="true">↗</span></Link></section>
  </main>;
}
