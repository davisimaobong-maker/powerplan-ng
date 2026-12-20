'use client';

import { useEffect, useState } from 'react';

const id = 'G-22QB8D5R75';
const path = '/powerplan-ng';
const consentKey = 'powerplan-ng:analytics:v1';
type Choice = 'allow' | 'decline';

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  'ga-disable-G-22QB8D5R75'?: boolean;
};

function inScope() {
  return location.origin === 'https://davisimaobong-maker.github.io' &&
    (location.pathname === path || location.pathname.startsWith(path + '/'));
}

function startAnalytics() {
  if (!inScope()) return;
  const state = window as AnalyticsWindow;
  state[`ga-disable-${id}`] = false;
  if (document.getElementById('powerplan-analytics-tag')) return;
  const queue = state.dataLayer ??= [];
  function gtag(..._args: unknown[]) { queue.push(arguments); }
  gtag('js', new Date());
  gtag('config', id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_path: path + '/',
    page_location: location.origin + location.pathname,
    page_referrer: '',
  });
  const script = document.createElement('script');
  script.id = 'powerplan-analytics-tag';
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(script);
}

export function VisitAnalytics() {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [prompt, setPrompt] = useState(false);

  useEffect(() => {
    if (!inScope()) return;
    let previous: string | null = null;
    try { previous = localStorage.getItem(consentKey); } catch {}
    if (previous === 'allow' || previous === 'decline') {
      setChoice(previous);
      if (previous === 'allow') startAnalytics();
    } else {
      setPrompt(true);
    }
  }, []);

  function choose(next: Choice) {
    try { localStorage.setItem(consentKey, next); } catch {}
    setChoice(next);
    setPrompt(false);
    if (next === 'allow') {
      startAnalytics();
    } else {
      (window as AnalyticsWindow)[`ga-disable-${id}`] = true;
      for (const name of document.cookie.split(';').map(pair => pair.trim().split('=')[0])) {
        if (/^_ga(?:_|$)/.test(name)) document.cookie = name + '=; Max-Age=0; Path=' + path + '/; Secure';
      }
    }
  }

  return <div className="shell analytics-settings">
    <button type="button" onClick={() => setPrompt(open => !open)} aria-expanded={prompt}>Analytics preferences</button>
    {prompt && <section aria-label="Analytics preferences">
      <p>Allow Google Analytics to count visits to PowerPlan? Analytics uses cookies after you allow it. Your calculator inputs and saved setups stay in your browser.</p>
      <div className="actions">
        <button type="button" onClick={() => choose('allow')}>Allow analytics</button>
        <button type="button" onClick={() => choose('decline')}>Decline analytics</button>
      </div>
      {choice && <small>Current choice: {choice === 'allow' ? 'Allowed' : 'Declined'}</small>}
      <p><a href="https://policies.google.com/technologies/partner-sites">How Google uses data from sites</a></p>
    </section>}
  </div>;
}
