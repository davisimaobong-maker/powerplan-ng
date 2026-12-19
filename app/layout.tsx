import type { Metadata } from 'next';
import { Footer } from './shared';
import { SiteNav } from './site-nav';
import './styles.css';
import './editorial.css';
import './cover.css';
import './route-pages.css';
import './site-nav.css';
import './studio.css';
import './walkthrough.css';
import './planning-expansion.css';
import './planning-motion.css';
import { PlanningMotion } from './planning-motion';

export const metadata: Metadata = {
  title: { default: 'PowerPlan NG | Nigerian outage planner', template: '%s | PowerPlan NG' },
  icons: { icon: '/website-practices/icon.svg' },
  description: 'Compare battery and inverter planning estimates for essential appliances in Nigerian homes and small shops.',
};
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-NG"><body><PlanningMotion /><a className="skip" href="#content">Skip to content</a><SiteNav />{children}<Footer /></body></html>;
}
