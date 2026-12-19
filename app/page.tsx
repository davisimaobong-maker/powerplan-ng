import { SafetyNote, SiteLink as Link } from './shared';
import { ScrollWalkthrough } from './scroll-walkthrough';
import { EnergyDashboard } from './energy-dashboard';

export default function Home() {
  return <main id="content" className="power-film continuity-cover">
    <ScrollWalkthrough />
    <div className="dashboard-cover film-energy"><div className="shell"><EnergyDashboard /></div></div>
    <section className="film-finish shell">
      <div><h2>Make a plan for the next outage.</h2><p>Start with what needs to stay on, then try switching off optional loads.</p><Link className="button film-cta" href="/planner/">Open Planner →</Link></div>
      <SafetyNote /><Link href="/homes/" className="button">Explore household plans ↗</Link>
    </section>
  </main>;
}
