'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function MotionSurface({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const surface = ref.current;
    if (!surface || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        surface.dataset.entered = 'true';
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={'motion-surface ' + className}>{children}</div>;
}
