'use client';

import { useEffect, useRef, useState } from 'react';

export function SpaceMedia({ poster, video, title }: { poster: string; video?: string; title: string }) {
  const frame = useRef<HTMLElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [canPlay, setCanPlay] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setCanPlay(!media.matches);
      if (media.matches) setShowVideo(false);
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const node = frame.current;
    if (!node || !video || !canPlay || showVideo) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setShowVideo(true);
    }, { threshold: .35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [canPlay, showVideo, video]);

  function replay() {
    const node = player.current;
    if (!node) return;
    node.currentTime = 0;
    void node.play().catch(() => {});
  }

  return <figure ref={frame} className="space-media">
    <div className="space-film">
      {video && showVideo
        ? <video ref={player} src={video} poster={poster} muted playsInline autoPlay aria-label={title + ' animated cutaway'} />
        : <img src={poster} width={1000} height={625} alt={'PowerPlan illustration of ' + title.toLowerCase()} />}
    </div>
    {video && showVideo && <button className="button motion-action" type="button" onClick={replay}>Replay cutaway <span aria-hidden="true">↻</span></button>}
  </figure>;
}
