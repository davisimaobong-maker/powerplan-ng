import type { ComponentProps } from 'react';
import { base, caution } from '../lib/content';
import { fmt, type Plan } from '../lib/plan';
import { MotionSurface } from './motion-surface';

export function Artwork({ name, alt, priority = false }: { name: string; alt: string; priority?: boolean }) {
  return <img src={base + '/editorial/' + name + '.jpg'} width={1120} height={700}
    alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" />;
}

export function SafetyNote() {
  return <aside className="safety"><strong>Planning estimate only</strong><p>{caution}</p></aside>;
}

export function PlanCard({ title, plan, primary }: { title: string; plan: Plan | null; primary?: boolean }) {
  return <article className={primary ? 'plan primary' : 'plan'}>
    <h3>{title}</h3>
    {plan ? <>
      <div className="big"><strong>{fmt(plan.nominalKWh, 3)}</strong><span>kWh</span></div>
      <p className="nominal">Battery size to look for</p>
      <dl>
        <div><dt>Energy drawn from the battery</dt><dd>{fmt(plan.usableKWh, 3)} kWh</dd></div>
        <div><dt>Energy used by appliances</dt><dd>{fmt(plan.wh / 1000, 3)} kWh</dd></div>
        <div><dt>Inverter power to look for</dt><dd>{fmt(plan.continuousW, 1)} W</dd></div>
        <div><dt>{plan.unknownStartup ? 'Known startup scenario' : 'Estimated startup peak'}</dt><dd>{fmt(plan.peakW, 1)} W</dd></div>
        <div className="runtime"><dt>Estimated backup time</dt><dd>{plan.runtime === null ? 'No load' : fmt(plan.runtime, 1) + ' h'}</dd></div>
      </dl>
      {plan.unknownStartup && <p className="startup-note">Some startup watts are unknown. The actual peak may be higher.</p>}
    </> : <p>Complete the highlighted inputs to calculate this plan.</p>}
  </article>;
}

export function SiteLink({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) {
  return <a href={base + href} {...props} />;
}

export function Breadcrumb({ current, href = '/', label = 'Home', ariaLabel = 'Breadcrumb' }: {
  current?: string; href?: string; label?: string; ariaLabel?: string;
}) {
  return <MotionSurface className="method-breadcrumb"><nav aria-label={ariaLabel}>
    <SiteLink href={href}>{label}</SiteLink>
    {current && <><span aria-hidden="true">/</span><span aria-current="page">{current}</span></>}
  </nav></MotionSurface>;
}

export function Footer() {
  return <footer className="site-footer"><div className="shell footer-inner"><p><strong>PowerPlan NG</strong><br/>Outage planning for Nigerian homes and small shops.</p><MotionSurface className="footer-motion"><nav aria-label="Footer"><SiteLink href="/planner/">Planner</SiteLink><SiteLink href="/examples/abuja/">Abuja example</SiteLink><SiteLink href="/method/">Methodology</SiteLink></nav></MotionSurface></div></footer>;
}
