import { notFound } from 'next/navigation';
import { catalogue, profiles, legacyProfiles, resolveProfile } from '../../../lib/catalogue';
import { SafetyNote, SiteLink as Link } from '../../shared';

export const dynamicParams = false;
export function generateStaticParams(){ return [...Object.keys(profiles), ...Object.keys(legacyProfiles)].map(profile => ({ profile })); }

export default async function ProfilePage({ params }: { params: Promise<{ profile: string }> }) {
  const { profile } = await params;
  const selected = resolveProfile(profile);
  if (!Object.hasOwn(profiles, selected)) notFound();
  const data = profiles[selected as keyof typeof profiles];
  return <main id="content" className="shell inner-page scenario-page">
    <p className="breadcrumbs"><Link href="/homes/">Household plans</Link> / {data.title}</p>
    <section className="scenario-hero"><h1>{data.title}</h1><p>{data.copy}</p>
      <Link className="button solid" href={'/planner/?preset=' + selected}>Use this starter plan</Link>
      <p className="scenario-note">Loading this sample replaces the plan saved in this browser. All loads and priorities are editable.</p>
    </section>
    <h2>Included equipment</h2>
    <ul className="scenario-loads">{data.keys.map((key,index) => <li key={key}>{catalogue[key].name}<span>{index < data.required ? 'Essential to start' : 'Optional to start'}</span></li>)}</ul>
    <SafetyNote />
  </main>;
}
