'use client';

import { useEffect, useRef, useState } from 'react';
import { base } from '../lib/content';
import { Artwork } from './shared';

const scenes = [
  { key: 'courtyard-motion-poster', title: 'Courtyard home', description: 'An Abuja courtyard imagined in motion', alt: 'Amber courtyard home, green canopy and battery on a teal platform' },
  { key: 'shop', title: 'Neighbourhood shop', description: 'A neighbourhood shop concept', alt: 'Small storefront with a striped awning and a display counter' },
  { key: 'equipment', title: 'Everyday essentials', description: 'An equipment study', alt: 'Still life of a compact battery, table fan and router' },
] as const;

export function SceneSelector() {
  const [selected, setSelected] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLElement>(null);
  const scene = scenes[selected];

  useEffect(() => {
    const target = stage.current;
    if (!target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        setLoaded(true);
        setPlaying(true);
      }
    }, { threshold: 0.38 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    if (playing) {
      if (player.ended) player.currentTime = 0;
      void player.play().catch(() => setPlaying(false));
    } else player.pause();
  }, [playing, loaded]);

  function select(index: number) {
    setSelected(index);
    setLoaded(false);
    setPlaying(false);
    setFailed(false);
  }

  return <div className="motion-showcase">
    <figure id="cover-scene" ref={stage} className="motion-figure">
      <div className="motion-stage">
        {selected === 0 && loaded && !failed
          ? <video ref={video} src={base + '/editorial/courtyard-motion.mp4'} poster={base + '/editorial/courtyard-motion-poster.jpg'}
              width={768} height={480} muted playsInline preload="none" aria-label="Original animation of a fictional Abuja courtyard home"
              onEnded={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }} />
          : <Artwork name={scene.key} alt={scene.alt} priority />}
        {selected === 0 && !failed && <button type="button" className="motion-button" onClick={() => { setLoaded(true); setPlaying(!playing); }}>
          <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span> {playing ? 'Pause motion' : 'Play motion'}
        </button>}
      </div>
      <figcaption aria-live="polite">{scene.description} · Original Blender concept{failed && ' · Still preview'}</figcaption>
    </figure>
    <div className="scene-controls" role="group" aria-label="Choose a cover scene">{scenes.map((item, index) =>
      <button key={item.key} type="button" aria-pressed={index === selected} aria-controls="cover-scene" onClick={() => select(index)}>{item.title}</button>)}</div>
  </div>;
}
