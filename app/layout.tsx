import type { Metadata } from 'next';
import './styles.css';
export const metadata: Metadata = {
  title: 'PowerPlan NG | Inverter & battery planner',
  icons: { icon: '/website-practices/icon.svg' },
  description: 'Compare battery and inverter planning estimates for essential appliances in Nigerian homes and small shops.',
};
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-NG"><body>{children}</body></html>;
}
