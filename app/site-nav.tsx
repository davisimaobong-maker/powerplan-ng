'use client';
import { SiteLink as Link } from './shared';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';

const links = [['/planner/', 'Planner'], ['/setup/', 'Household setup'], ['/prepaid/', 'Prepaid demo'], ['/examples/abuja/', 'Abuja example'], ['/method/', 'Method'], ['/report/', 'Report']] as const;
export function SiteNav() {
  const active = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  return <header className="top"><div className="shell top-inner" onKeyDown={event => {
    if (open && event.key === 'Escape') {
      setOpen(false);
      menu.current?.focus();
    }
  }}>
    <Link className="brand" href="/"><span aria-hidden="true">ϟ</span> PowerPlan <b>NG</b></Link>
    <button type="button" aria-expanded={open} aria-controls="main-navigation" className="site-menu" ref={menu} onClick={() => setOpen(!open)}>{open ? 'Close menu' : 'Menu'}</button>
    <nav id="main-navigation" aria-label="Main" data-open={open}>{links.map(([href,label]) =>
      <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active.replace(/\/$/,'') === href.replace(/\/$/,'') ? 'page' : undefined}>{label}</Link>)}</nav>
  </div></header>;
}
