import type { Metadata } from 'next';
import { Planner } from './planner';
export const metadata: Metadata = { title: 'Outage planner' };
export default function Page() { return <Planner />; }
