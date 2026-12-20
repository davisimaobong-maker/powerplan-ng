import { profiles } from '../../lib/catalogue';
import { Breadcrumb, SiteLink as Link } from '../shared';

export default function Homes() {
  return <main id="content" className="shell inner-page scenario-page">
    <Breadcrumb current="Household plans" />
    <h1>Find a plan that fits.</h1><p className="lead">Start with the appliances you need most, then adjust their hours and priorities for your home.</p>
    <div className="scenario-grid">{Object.entries(profiles).map(([slug, profile]) => <article key={slug}>
      <h2>{profile.title}</h2><p>{profile.copy}</p><Link href={'/homes/' + slug + '/'}>View starter plan</Link>
    </article>)}</div>
  </main>;
}
