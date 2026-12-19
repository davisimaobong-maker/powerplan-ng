'use client';

import { useEffect } from 'react';

const surfaces = [
  '.planner-studio .route-hero', '.planner-studio .comparison', '.planner-studio .plans .plan',
  '.planner-studio .editor .panel', '.planner-studio .safety', '.planner-studio .appliance',
  '.planner-studio .catalogue-picker', '.scenario-grid article', '.scenario-hero',
  '.scenario-loads li', '.space-hero', '.space-links a', '.film-finish .button', '.film-finish .safety',
].join(',');

export function PlanningMotion() {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    const pending = new Set<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.toggleAttribute('data-planning-visible', entry.isIntersecting);
        if (entry.isIntersecting) entry.target.setAttribute('data-planning-entered', '');
      }
    }, { threshold: 0.08 });

    function refresh() {
      for (const element of pending) {
        if (element.isConnected) continue;
        observer.unobserve(element);
        pending.delete(element);
      }
      for (const element of document.querySelectorAll(surfaces)) {
        if (pending.has(element)) continue;
        pending.add(element);
        observer.observe(element);
      }
    }

    function sync() {
      let paused = false;
      try { paused = localStorage.getItem('powerplan-ng:ambient-motion') === 'off'; } catch {}
      root.toggleAttribute('data-planning-motion', !paused && !motion.matches);
    }

    const changes = new MutationObserver(refresh);
    changes.observe(document.body, { childList: true, subtree: true });
    motion.addEventListener('change', sync);
    window.addEventListener('powerplan-motion-change', sync);
    window.addEventListener('storage', sync);
    refresh();
    sync();
    return () => {
      changes.disconnect();
      observer.disconnect();
      motion.removeEventListener('change', sync);
      window.removeEventListener('powerplan-motion-change', sync);
      window.removeEventListener('storage', sync);
      root.removeAttribute('data-planning-motion');
    };
  }, []);

  return null;
}
