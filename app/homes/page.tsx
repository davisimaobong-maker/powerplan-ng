import { profiles } from '../../lib/catalogue';
import { SiteLink as Link } from '../shared';

export default function Homes() {
  return <main id="content" className="shell inner-page scenario-page">
    <p className="breadcrumbs"><Link href="/">Home</Link> / Household plans</p>
    <h1>Find a plan that fits.</h1><p className="lead">Choose a starting point, then edit the appliances, hours and priorities for your own home.</p>
    <div className="scenario-grid">{Object.entries(profiles).filter(([slug]) => slug !== 'solo').map(([slug, profile]) => <article key={slug}>
      <h2>{profile.title}</h2><p>{profile.copy}</p><Link href={'/homes/' + slug + '/'}>View starter plan</Link>
    </article>)}</div>
  </main>;
}
