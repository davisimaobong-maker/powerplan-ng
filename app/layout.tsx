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
import { VisitAnalytics } from './visit-analytics';

export const metadata: Metadata = {
  title: { default: 'PowerPlan NG | Nigerian outage planner', template: '%s | PowerPlan NG' },
  icons: { icon: '/powerplan-ng/icon.svg' },
  description: 'Compare battery and inverter planning estimates for essential appliances in Nigerian homes and small shops.',
  openGraph: {
    type: 'website',
    siteName: 'PowerPlan NG',
    title: 'PowerPlan NG | Plan for the next power cut',
    description: 'Compare backup time and generator, inverter, and solar costs in naira.',
    images: [{ url: 'https://davisimaobong-maker.github.io/powerplan-ng/powerplan-home.jpg', width: 720, height: 450, alt: 'An illustrated home with battery backup and a fan' }],
    locale: 'en_NG',
  },
  twitter: { card: 'summary_large_image' },
};
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-NG"><body><PlanningMotion /><a className="skip" href="#content">Skip to content</a><SiteNav />{children}<Footer /><VisitAnalytics /></body></html>;
}
