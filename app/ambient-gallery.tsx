'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { base } from '../lib/content';

const preferenceKey = 'powerplan-ng:ambient-motion';
const scenes = [
  { name: 'Neighbourhood Shop', file: 'neighbourhood-shop', detail: 'A shop opens to reveal the checkout, shelves and fridge.' },
  { name: 'Recording Room', file: 'recording-room', detail: 'A studio roof lifts to reveal the desk, monitors and microphone.' },
  { name: 'Everyday Essentials', file: 'everyday-essentials', detail: 'A fridge, fan, laptop, router and light take their places.' },
];
const suspended = { name: 'Suspended power assembly', file: 'suspended-assembly', detail: 'A conceptual battery and inverter above a fictional Abuja courtyard.' };

function LoopCard({ scene, allowed, hero = false }: { scene: typeof suspended; allowed: boolean; hero?: boolean }) {
  const card = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const poster = base + '/ambient/' + scene.file + '.jpg';

  useEffect(() => {
    if (!card.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), { threshold: .25 });
    observer.observe(card.current);
    return () => observer.disconnect();
  }, []);

  return <figure ref={card} className={'ambient-card' + (hero ? ' suspended-card' : '')}>
    <div className="ambient-frame">
      {allowed && visible && !failed
        ? <video src={base + '/ambient/' + scene.file + '.mp4'} poster={poster} autoPlay muted loop playsInline preload="none"
            aria-hidden="true" onError={() => setFailed(true)} />
        : <img src={poster} width={hero ? 1120 : 960} height={hero ? 630 : 600} alt="" loading={hero ? 'eager' : 'lazy'} decoding="async" />}
    </div>
    <figcaption><strong>{scene.name}</strong><span>{scene.detail}</span></figcaption>
  </figure>;
}

function StudioContrast() {
  const [backed, setBacked] = useState(false);
  return <figure className="studio-contrast">
    <img src={base + '/ambient/' + (backed ? 'studio-backed' : 'studio-grid-off') + '.jpg'} width={1000} height={625}
      alt={backed ? 'Illustrative recording room under warm backup lighting' : 'Illustrative recording room with cool, low light'} loading="lazy" decoding="async" />
    <figcaption>
      <div><strong>The same room during an outage</strong><p>Two lighting studies from the same camera angle.</p></div>
      <div className="studio-switch" role="group" aria-label="Studio lighting">
        <button type="button" aria-pressed={!backed} onClick={() => setBacked(false)}>Grid off</button>
        <button type="button" aria-pressed={backed} onClick={() => setBacked(true)}>Backup on</button>
      </div>
    </figcaption>
  </figure>;
}

export function AmbientWorkspace({ intro, children }: { intro: ReactNode; children: ReactNode }) {
  const [reduced, setReduced] = useState(true);
  const [optedOut, setOptedOut] = useState(false);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    try { setOptedOut(localStorage.getItem(preferenceKey) === 'off'); } catch {}
    return () => media.removeEventListener('change', sync);
  }, []);

  const enabled = !reduced && !optedOut;
  function toggle() {
    const next = !optedOut;
    setOptedOut(next);
    try { localStorage.setItem(preferenceKey, next ? 'off' : 'on'); } catch {}
  }

  return <div className="ambient-workspace" data-ambient={enabled ? 'on' : 'off'}>
    <section className="shell film-opening" aria-labelledby="home-title">
      {intro}
      <div className="film-stage"><LoopCard scene={suspended} allowed={enabled} hero />
      <div className="film-motion-control">{reduced ? <span className="motion-status">Reduced motion enabled</span>
        : <button type="button" className="motion-setting" aria-pressed={enabled} onClick={toggle}>Ambient motion <strong>{enabled ? 'On' : 'Off'}</strong></button>}</div></div>
    </section>
    <div className="dashboard-cover film-energy"><div className="shell">{children}</div></div>
    <section className="shell ambient-gallery film-cutaways" aria-labelledby="scene-title">
      <div className="ambient-heading"><div><h2 id="scene-title">Open up the everyday.</h2><p>See the equipment each space depends on.</p></div></div>
      <div className="ambient-grid">{scenes.slice(0,2).map(scene => <LoopCard key={scene.file} scene={scene} allowed={enabled} />)}</div>
    </section>
    <section className="film-abuja" aria-labelledby="abuja-story"><div className="shell">
      <div className="ambient-heading"><div><h2 id="abuja-story">An Abuja evening</h2><p>From the courtyard to the room that needs backup.</p></div></div>
      <div className="exterior-grid">
        <figure><img src={base + '/ambient/abuja-evening.jpg'} width={1000} height={625} alt="Fictional Abuja courtyard home at blue hour" loading="lazy" decoding="async" /><figcaption>Courtyard at blue hour</figcaption></figure>
        <figure><img src={base + '/ambient/abuja-facade.jpg'} width={1000} height={625} alt="Closer view of the same fictional courtyard facade" loading="lazy" decoding="async" /><figcaption>Closer to the entrance</figcaption></figure>
      </div>
      <StudioContrast />
    </div></section>
    <section className="shell film-essentials" aria-labelledby="essentials-title"><div><h2 id="essentials-title">The loads that count.</h2><p>A fridge, fan, laptop, router and light add up differently. Change the mix in Planner to see what that means for your battery and inverter estimates.</p></div><LoopCard scene={scenes[2]} allowed={enabled} /></section>
  </div>;
}
