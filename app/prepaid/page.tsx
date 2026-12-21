import type { Metadata } from 'next';
import { Breadcrumb } from '../shared';
import { PrepaidDemo } from './prepaid-demo';
import '../setup/setup.css';
import './prepaid.css';

export const metadata: Metadata = { title: 'Abuja prepaid demo', robots: { index: false, follow: true } };

export default function PrepaidPage() {
  const sandboxEndpoint = process.env.NEXT_PUBLIC_VTPASS_SANDBOX_URL?.replace(/\/$/, '');
  return <main id="content" className="shell inner-page setup-page">
    <Breadcrumb current="Abuja prepaid demo" />
    <h1>Abuja prepaid electricity demo</h1>
    <p className="lead">Check a real meter on AEDC’s site or try a test top-up and estimate how long the units might last.</p>
    <section className="setup-card" aria-labelledby="aedc-meter-title">
      <h2 id="aedc-meter-title">Check a real AEDC meter</h2>
      <p id="aedc-meter-help">Opens AEDC’s Pay4Energy site in a new tab. Choose “Get my account/meter details” there. PowerPlan does not receive your meter number.</p>
      <a className="button" href="https://pay4energy.abujaelectricity.com/"
        target="_blank" rel="noopener noreferrer" aria-describedby="aedc-meter-help">Check my meter on AEDC</a>
    </section>
    <p className="setup-alert"><strong>Test only.</strong> {sandboxEndpoint ? 'This demo uses the VTpass sandbox with a fictional meter and test wallet. No real payments or meter tokens.' : 'Use the fictional meter below. This demo does not connect to Abuja Electricity Distribution Company, take payments or issue meter tokens.'}</p>
    <PrepaidDemo sandboxEndpoint={sandboxEndpoint} />
  </main>;
}
