'use client';

import { useEffect, useRef, useState } from 'react';
import { base } from '../lib/content';
import { calculate, defaultSettings, example, fmt } from '../lib/plan';
import { SiteLink as Link } from './shared';

const roomLinks: Record<string,string> = { shop: 'shop', exterior: 'courtyard', facade: 'entrance', interior: 'recording-room' };
const motionKey = 'powerplan-ng:ambient-motion';
const path = (name: string) => base + '/walkthrough/' + name;
const ambient = (name: string) => base + '/ambient/' + name;
const framePath = (scene: string, index: number) => path(scene + '-' + String(index).padStart(2, '0') + '.jpg');
const snapshot = calculate(example(), defaultSettings).results!.all!;
const chapters = [
  { id: 'opening', from: 0, to: .115, copy: 'Suspended power assembly', image: path('architecture.jpg') },
  { id: 'technical', from: .115, to: .225, copy: 'Outage energy overview', image: null },
  { id: 'shop', from: .225, to: .34, copy: 'Neighbourhood shop cutaway', image: framePath('shop', 12) },
  { id: 'exterior', from: .34, to: .49, copy: 'Abuja courtyard at blue hour', image: ambient('abuja-evening.jpg') },
  { id: 'facade', from: .49, to: .59, copy: 'Courtyard facade', image: ambient('abuja-facade.jpg') },
  { id: 'interior', from: .59, to: .77, copy: 'Recording room during an outage', image: ambient('studio-backed.jpg') },
  { id: 'equipment', from: .77, to: .885, copy: 'Everyday essentials', image: ambient('everyday-essentials.jpg') },
  { id: 'method', from: .885, to: .949, copy: 'From watts to a plan', image: null },
  { id: 'finish', from: .949, to: 1.06, copy: 'Plan your backup', image: null },
] as const;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };
const phase = (value: number, start: number, end: number) => clamp((value - start) / (end - start));
const blend = (from: number, to: number, t: number) => from + (to - from) * t;

function Snapshot() {
  return <dl className="walk-readouts">
    <div><dt>Required nominal battery</dt><dd>{fmt(snapshot.nominalKWh, 3)} <small>kWh</small></dd></div>
    <div><dt>Appliance energy</dt><dd>{fmt(snapshot.wh / 1000, 3)} <small>kWh AC</small></dd></div>
    <div><dt>Continuous inverter target</dt><dd>{fmt(snapshot.continuousW, 1)} <small>W</small></dd></div>
  </dl>;
}

function StaticStory() {
  return <div className="walk-static shell">
    <div className="static-opening">
      <h1 id="walk-static-title">PowerPlan <em>NG</em></h1>
      <p>Compare battery and inverter estimates for the appliances you need during an outage.</p>
      <Link className="button walk-primary" href="/planner/">Go to planner ↗</Link>
      <img src={path('architecture.jpg')} width={1120} height={630} alt="Fictional Abuja courtyard and power equipment lift" />
    </div>
    <section><h2>Energy in an eight-hour outage</h2><p>Illustrative results from the fictional Abuja household.</p><Snapshot /></section>
    <div className="walk-static-grid">
      {chapters.filter(chapter => chapter.image && chapter.id !== 'opening').map(chapter => <figure key={chapter.id}>
        {roomLinks[chapter.id]
          ? <Link href={'/spaces/' + roomLinks[chapter.id] + '/'} className="static-space-link"><img src={chapter.image!} width={704} height={396} loading="lazy" alt="" /><span>Enter {chapter.copy} ↗</span></Link>
          : <img src={chapter.image!} width={704} height={396} loading="lazy" alt="" />}
        <figcaption>{chapter.copy}</figcaption>
      </figure>)}
    </div>
    <p className="actions"><Link className="button" href="/method/">Read the method</Link><Link className="button walk-primary" href="/planner/">Open Planner</Link></p>
  </div>;
}

export function ScrollWalkthrough() {
  const story = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(true);
  const [off, setOff] = useState(false);
  const enabled = !reduced && !off;

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches || !CSS.supports('position', 'sticky'));
    sync();
    media.addEventListener('change', sync);
    try { setOff(localStorage.getItem(motionKey) === 'off'); } catch {}
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const wrapper = story.current;
    const surface = stage.current;
    if (!enabled || !wrapper || !surface) return;
    const layers = [...surface.querySelectorAll<HTMLElement>('[data-walk-layer]')];
    const imageCache = new Map<string, HTMLImageElement>();
    let scheduled = 0;
    const requested = new Set<string>();
    const frames = {
      shop: surface.querySelectorAll<HTMLImageElement>('[data-frames="shop"] img'),
      studio: surface.querySelectorAll<HTMLImageElement>('[data-frames="studio"] img'),
    };
    const properties = new Map<string, string>();
    let start = 0;
    let travel = 1;
    let width = 0;
    let height = 0;
    let lastProgress = -1;
    let framesChanged = false;
    let measure = true;

    function set(name: string, value: string) {
      if (properties.get(name) === value) return;
      surface!.style.setProperty(name, value);
      properties.set(name, value);
    }

    function preload(type: keyof typeof frames) {
      if (requested.has(type)) return;
      requested.add(type);
      for (let index = 0; index <= 12; index++) {
        const url = framePath(type, index);
        const image = new Image();
        image.fetchPriority = 'low';
        image.addEventListener('load', frameLoaded, { once: true });
        image.src = url;
        imageCache.set(url, image);
      }
    }

    function update() {
      scheduled = 0;
      if (!wrapper || !surface) return;
      if (measure) {
        start = wrapper.getBoundingClientRect().top + scrollY;
        width = surface.clientWidth;
        height = surface.clientHeight;
        travel = Math.max(1, wrapper.offsetHeight - height);
        measure = false;
      }
      const t = clamp((scrollY - start) / travel);
      if (t === lastProgress && !framesChanged) return;
      lastProgress = t;
      framesChanged = false;
      if (t > .025 && t < .38) preload('shop');
      if (t > .37 && t < .76) preload('studio');
      const active = chapters.find(chapter => t >= chapter.from && t < chapter.to) ?? chapters[0];
      if (surface.dataset.scene !== active.id) surface.dataset.scene = active.id;
      for (const layer of layers) {
        const chapter = chapters.find(item => item.id === layer.dataset.walkLayer);
        if (!chapter) continue;
        const fadeIn = chapter.from === 0 ? 1 : ease(phase(t, chapter.from - .016, chapter.from + .013));
        const fadeOut = 1 - ease(phase(t, chapter.to - .015, chapter.to + .014));
        const opacity = String(fadeIn * fadeOut);
        if (layer.style.opacity !== opacity) layer.style.opacity = opacity;
        const visibility = opacity === '0' && chapter.id !== active.id ? 'hidden' : 'visible';
        if (layer.style.visibility !== visibility) layer.style.visibility = visibility;
        const isActive = chapter.id === active.id;
        if (layer.dataset.active !== String(isActive)) { layer.dataset.active = String(isActive); layer.inert = !isActive; }
      }

      const technical = ease(phase(t,.072,.147)) * (1 - ease(phase(t,.211,.241)));
      set('--technical', String(technical));
      set('--architecture-alpha', String(1 - ease(phase(t,.13,.223))));
      const crossing = ease(phase(t,.075,.195));
      const batteryX = t < .075 ? blend(63,25,ease(phase(t,.027,.075))) : blend(25,108,crossing);
      set('--battery-x', batteryX * width / 100 + 'px');
      set('--battery-y', blend(43,61,ease(phase(t,.07,.17))) * height / 100 + 'px');
      const faded = 1 - ease(phase(t,.169,.215));
      set('--battery-alpha', String(faded));
      set('--letter-rise', -18 * ease(phase(t,.035,.112)) + 'vh');
      set('--architecture-scale', String(1 + .12 * ease(phase(t,0,.134))));
      set('--facade-scale', String(1 + .15 * phase(t,.46,.602)));
      set('--room-drift', String(1 + .045 * ease(phase(t,.594,.768))));
      set('--courtyard-depth', String(1 + .12 * ease(phase(t,.335,.505))));
      set('--interior-light', String(ease(phase(t,.686,.755))));
      set('--interior-still', String(ease(phase(t,.664,.698))));
      set('--equipment-shift', blend(10,0,ease(phase(t,.753,.855))) + '%');

      function sequence(name: keyof typeof frames, progress: number) {
        if (!surface) return;
        const images = frames[name];
        const index = 12 * clamp(progress);
        const first = Math.floor(index);
        const second = Math.min(12,first + 1);
        [first,second].forEach((frame,position) => {
          const element = images[position];
          const url = framePath(name,frame);
          const cached = imageCache.get(url);
          if (element && cached?.complete && cached.naturalWidth && element.getAttribute('src') !== url) element.src = url;
        });
        const ready = images[0].getAttribute('src') === framePath(name, first)
          && images[1].getAttribute('src') === framePath(name, second);
        images[1].style.opacity = ready ? String(index - first) : '0';
      }
      if (t > .2 && t < .36) sequence('shop',ease(phase(t,.235,.325)));
      if (t > .562 && t < .708) sequence('studio',ease(phase(t,.596,.671)));
    }
    const schedule = () => { if (!scheduled) scheduled = requestAnimationFrame(update); };
    addEventListener('scroll',schedule,{ passive: true });
    function frameLoaded() { framesChanged = true; schedule(); }
    const resize = new ResizeObserver(() => { measure = true; frameLoaded(); });
    resize.observe(wrapper);
    resize.observe(surface);
    update();
    return () => {
      removeEventListener('scroll',schedule);
      resize.disconnect();
      cancelAnimationFrame(scheduled);
      for (const image of imageCache.values()) image.removeEventListener('load', frameLoaded);
    };
  }, [enabled]);

  function toggle() {
    const next = !off;
    setOff(next);
    try { localStorage.setItem(motionKey,next ? 'off' : 'on'); } catch {}
    window.dispatchEvent(new Event('powerplan-motion-change'));
  }

  return <div className="walkthrough" data-motion={enabled ? 'on' : 'off'}>
    <div className="walk-motion shell"><a href="#energy-overview">Skip to energy overview</a>{reduced
      ? <span>Reduced motion · still scenes</span>
      : <button type="button" aria-pressed={enabled} onClick={toggle}>Scroll motion <strong>{enabled ? 'On' : 'Off'}</strong></button>}
    </div>
    {!enabled ? <StaticStory /> : <section ref={story} className="walk-track" aria-labelledby="walk-title">
      <div ref={stage} className="walk-stage" data-scene="opening">
        <div className="walk-blueprint" aria-hidden="true" />
        <img className="walk-architecture" src={path('architecture.jpg')} width={1120} height={630} alt="" />
        <div className="walk-opening" data-walk-layer="opening" data-active="true">
          <h1 id="walk-title">PowerPlan <em>NG</em></h1>
          <div className="walk-opening-copy"><p>Estimate backup power for the loads that matter.</p><Link className="button walk-primary" href="/planner/">Go to planner ↗</Link></div>
        </div>
        <img className="walk-battery" src={path('battery.png')} width={640} height={480} alt="" />
        <section className="walk-technical" data-walk-layer="technical">
          <div><p>Fictional Abuja household · 8-hour outage</p><h2>Energy overview</h2></div>
          <Snapshot />
          <Link href="#energy-overview">Explore the numbers ↓</Link>
        </section>
        <section className="walk-shot walk-shop" data-walk-layer="shop">
          <div className="walk-shot-copy"><p>Neighbourhood shop</p><h2>See what stays on.</h2></div><Link className="walk-room-link" href="/spaces/shop/">Enter the shop ↗</Link>
          <div className="walk-frame" data-frames="shop"><img src={framePath('shop',0)} alt="Concept cutaway of a neighbourhood shop" /><img src={framePath('shop',0)} alt="" /></div>
        </section>
        <section className="walk-shot walk-exterior" data-walk-layer="exterior">
          <img src={ambient('abuja-evening.jpg')} alt="Fictional Abuja courtyard at blue hour" />
          <div className="walk-shot-copy"><p>Abuja · Blue hour</p><h2>When the grid goes quiet.</h2></div><Link className="walk-room-link" href="/spaces/courtyard/">Enter the courtyard ↗</Link>
        </section>
        <section className="walk-shot walk-facade" data-walk-layer="facade">
          <img src={ambient('abuja-facade.jpg')} alt="Closer view of the same courtyard entrance" />
          <div className="walk-shot-copy"><p>Courtyard · Entrance</p><h2>In closer.</h2></div><Link className="walk-room-link" href="/spaces/entrance/">Explore the entrance ↗</Link>
        </section>
        <section className="walk-shot walk-interior" data-walk-layer="interior">
          <div className="walk-frame" data-frames="studio"><img src={framePath('studio',0)} alt="Recording room roof opening to reveal its equipment" /><img src={framePath('studio',0)} alt="" /></div>
          <div className="walk-room-light"><img src={ambient('studio-grid-off.jpg')} alt="" /><img src={ambient('studio-backed.jpg')} alt="" /></div>
          <div className="walk-shot-copy"><p>Recording room · Same camera, two lighting states</p><h2>From grid off to backup on.</h2></div><Link className="walk-room-link" href="/spaces/recording-room/">Enter recording room ↗</Link>
        </section>
        <section className="walk-shot walk-equipment" data-walk-layer="equipment">
          <div className="walk-diagonal" aria-hidden="true" />
          <div className="walk-shot-copy"><h2>The loads<br/>that count.</h2></div>
          <img src={ambient('everyday-essentials.jpg')} alt="Concept study of a fridge, fan, laptop, router and light" />
        </section>
        <section className="walk-shot walk-method" data-walk-layer="method">
          <h2>From watts<br/>to a plan.</h2>
          <div className="actions"><Link href="/method/">How it works ↗</Link><Link href="/examples/abuja/">Abuja example ↗</Link><Link href="/report/">Installer report ↗</Link></div>
        </section>
        <section className="walk-shot walk-finish" data-walk-layer="finish">
          <div><h2>Plan your<br/>backup.</h2><Link className="button walk-primary" href="/planner/">Open Planner ↗</Link></div>
          <img src={path('battery.png')} alt="" />
        </section>
      </div>
    </section>}
  </div>;
}
