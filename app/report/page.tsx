import type { Metadata } from 'next';
import { Report } from './report';
export const metadata: Metadata = { title: 'Installer report' };
export default function Page() { return <Report />; }
