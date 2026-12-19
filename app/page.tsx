import { Budget } from './budget';
import { SafetyNote, SiteLink as Link } from './shared';
import { ScrollWalkthrough } from './scroll-walkthrough';
import { EnergyDashboard } from './energy-dashboard';

export default function Home() {
  return <main id="content" className="power-film continuity-cover">
    <section className="shell quick-power"><h1>Plan for the next power cut</h1><p>See what you can keep running, for how long, and what the equipment might cost in naira.</p><div className="actions"><Link className="button solid" href="/planner/">Build my own plan</Link><Link className="button" href="/homes/">Choose a household example</Link></div><Budget /></section>
    <ScrollWalkthrough />
    <div className="dashboard-cover film-energy"><div className="shell"><EnergyDashboard /></div></div>
    <section className="film-finish shell">
      <div><h2>Make a plan for the next outage.</h2><p>Start with what needs to stay on, then try switching off optional loads.</p><Link className="button film-cta" href="/planner/">Open Planner</Link></div>
      <SafetyNote /><Link href="/homes/" className="button">Explore household plans</Link>
    </section>
  </main>;
}
