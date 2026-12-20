'use client';
import { SiteLink as Link } from './shared';
import { usePathname } from 'next/navigation';

const links = [['/planner/', 'Planner'], ['/setup/', 'Household setup'], ['/examples/abuja/', 'Abuja example'], ['/method/', 'Method'], ['/report/', 'Report']] as const;
export function SiteNav() {
  const active = usePathname();
  return <header className="top"><div className="shell top-inner">
    <Link className="brand" href="/"><span aria-hidden="true">ϟ</span> PowerPlan <b>NG</b></Link>
    <nav aria-label="Main">{links.map(([href,label]) =>
      <Link key={href} href={href} aria-current={active.replace(/\/$/,'') === href.replace(/\/$/,'') ? 'page' : undefined}>{label}</Link>)}</nav>
  </div></header>;
}
