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
    <p className="lead">Try a meter check, simulate a top-up and see how long the purchased units might last.</p>
    <p className="setup-alert"><strong>Test only.</strong> {sandboxEndpoint ? 'This demo uses the VTpass sandbox with a fictional meter and test wallet. No real payments or meter tokens.' : 'Use the fictional meter below. This demo does not connect to Abuja Electricity Distribution Company, take payments or issue meter tokens.'}</p>
    <PrepaidDemo sandboxEndpoint={sandboxEndpoint} />
  </main>;
}
