import { SafetyNote, SiteLink as Link } from './shared';
import { SceneSelector } from './scene-selector';
import { EnergyDashboard } from './energy-dashboard';

export default function Home() {
  return <main id="content" className="dashboard-cover">
    <div className="shell dashboard-shell">
      <section className="dashboard-intro" aria-labelledby="home-title">
        <div><p className="dashboard-label">PowerPlan NG · Outage planning</p>
          <h1 id="home-title">Plan power for <em>what matters.</em></h1>
          <p>Compare battery and inverter estimates for the appliances you need during an outage.</p>
          <div className="actions"><Link className="button dashboard-cta" href="/planner/">Go to planner <span aria-hidden="true">↗</span></Link><Link className="button dashboard-secondary" href="/examples/abuja/">Abuja example <span aria-hidden="true">↗</span></Link></div>
        </div>
        <SceneSelector />
      </section>
      <EnergyDashboard />
      <SafetyNote />
      <div className="dashboard-links"><Link href="/method/">How the estimates work →</Link><Link href="/report/">Open installer report →</Link></div>
    </div>
  </main>;
}
