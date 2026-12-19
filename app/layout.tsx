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

export const metadata: Metadata = {
  title: { default: 'PowerPlan NG | Nigerian outage planner', template: '%s | PowerPlan NG' },
  icons: { icon: '/website-practices/icon.svg' },
  description: 'Compare battery and inverter planning estimates for essential appliances in Nigerian homes and small shops.',
};
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-NG"><body><a className="skip" href="#content">Skip to content</a><SiteNav />{children}<Footer /></body></html>;
}
