import { notFound } from 'next/navigation';
import { base } from '../../../lib/content';
import { catalogue, spaces } from '../../../lib/catalogue';
import { SpaceMedia } from './space-media';
import { SafetyNote, SiteLink as Link } from '../../shared';

export const dynamicParams = false;
export function generateStaticParams(){ return Object.keys(spaces).map(space => ({ space })); }

export default async function SpacePage({ params }: { params: Promise<{ space: string }> }) {
  const { space } = await params;
  if (!Object.hasOwn(spaces, space)) notFound();
  const data = spaces[space as keyof typeof spaces];
  return <main id="content" className="shell inner-page scenario-page space-page">
    <p className="breadcrumbs"><Link href="/">Home</Link> / {data.title}</p>
    <Link className="button motion-action space-return" href="/#explore-spaces">← Return to walkthrough</Link>
    <section className="space-hero"><div><h1>{data.title}</h1><p>{data.copy}</p>
      <Link className="button solid" href={'/planner/?preset=' + space}>Plan for this space ↗</Link>
      <p className="scenario-note">Loading this sample replaces the plan saved in this browser.</p>
    </div><SpaceMedia
      poster={base + data.image}
      video={space === 'shop' ? base + '/ambient/neighbourhood-shop.mp4'
        : space === 'recording-room' ? base + '/ambient/recording-room.mp4' : undefined}
      title={data.title}
    /></section>
    <h2>Suggested loads</h2><ul className="scenario-loads">{data.keys.map((key,index) => <li key={key}>{catalogue[key].name}<span>{index < data.required ? 'Essential to start' : 'Optional to start'}</span></li>)}</ul>
    <nav className="space-links" aria-label="Other spaces">{Object.entries(spaces).filter(([slug])=>slug!==space).map(([slug,item])=><Link key={slug} href={'/spaces/'+slug+'/'}>{item.title} ↗</Link>)}</nav>
    <SafetyNote />
  </main>;
}
