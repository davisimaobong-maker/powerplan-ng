import { SafetyNote, SiteLink as Link } from './shared';
import { AmbientWorkspace } from './ambient-gallery';
import { EnergyDashboard } from './energy-dashboard';

export default function Home() {
  return <main id="content" className="power-film">
    <AmbientWorkspace intro={<div className="opening-copy">
      <h1 id="home-title">PowerPlan <em>NG</em></h1>
      <h2>Plan power for what matters.</h2>
      <p>Compare battery and inverter estimates for the appliances you need during an outage.</p>
      <div className="actions"><Link className="button film-cta" href="/planner/">Go to planner <span aria-hidden="true">↗</span></Link><Link className="button" href="/examples/abuja/">Abuja example <span aria-hidden="true">↗</span></Link></div>
    </div>}><EnergyDashboard /></AmbientWorkspace>
    <section className="film-methods"><div className="shell">
      <h2>See how the numbers add up.</h2>
      <p>Follow the assumptions from appliance watts and running time to battery capacity.</p>
      <div className="actions"><Link href="/method/">Read the method →</Link><Link href="/report/">Open installer report →</Link></div>
    </div></section>
    <section className="film-finish shell">
      <div><h2>Make a plan for the next outage.</h2><p>Start with what needs to stay on, then try switching off optional loads.</p><Link className="button film-cta" href="/planner/">Open Planner →</Link></div>
      <SafetyNote />
    </section>
  </main>;
}
