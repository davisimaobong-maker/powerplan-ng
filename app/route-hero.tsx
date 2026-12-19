import type { ReactNode } from 'react';
import { Artwork } from './shared';

export function RouteHero({ title, description, scene, children }: {
  title: string; description?: string; scene: 'courtyard' | 'equipment' | 'shop'; children?: ReactNode;
}) {
  return <header className="route-hero">
    <div className="route-hero-copy">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children}
    </div>
    <div className="route-hero-art" aria-hidden="true"><Artwork name={scene} alt="" priority /></div>
  </header>;
}
