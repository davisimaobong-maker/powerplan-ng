import './setup.css';
import type { Metadata } from 'next';
import { HouseholdWorkspace } from './workspace';
export const metadata: Metadata = { title: 'Household power setup' };

export default function SetupPage() {
  return <HouseholdWorkspace />;
}
