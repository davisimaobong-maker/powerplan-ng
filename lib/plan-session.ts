'use client';

import { useEffect, useState } from 'react';
import { defaultSettings, example, type Appliance, type Settings } from './plan';

const key = 'powerplan-ng:plan:v1';
export type SavedPlan = { items: Appliance[]; settings: Settings; fictional: boolean };

function sample(): SavedPlan {
  return { items: example(), settings: { ...defaultSettings }, fictional: true };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSavedPlan(value: unknown): value is SavedPlan {
  if (!isObject(value) || !Array.isArray(value.items) || !isObject(value.settings) || typeof value.fictional !== 'boolean') return false;
  const settings = value.settings;
  return Object.keys(defaultSettings).every(field => typeof settings[field] === 'string') &&
    value.items.every(item => isObject(item) &&
      ['id', 'name', 'watts', 'hours', 'units', 'startup'].every(field => typeof item[field] === 'string') &&
      typeof item.enabled === 'boolean' && typeof item.essential === 'boolean');
}

function readPlan() {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    return isSavedPlan(value) ? value : null;
  } catch {
    return null;
  }
}

function persist(plan: SavedPlan) {
  try {
    localStorage.setItem(key, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}

export function usePlanSession(page: 'planner' | 'report') {
  const [plan, setPlan] = useState<SavedPlan | null>(null);
  const [ready, setReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    const loadExample = page === 'planner' && new URLSearchParams(location.search).get('example') === 'abuja';
    const previouslySaved = readPlan();
    if (loadExample || (page === 'planner' && !previouslySaved)) {
      const initial = sample();
      setPlan(initial);
      setStorageAvailable(persist(initial));
      if (loadExample) {
        const url = new URL(location.href);
        url.searchParams.delete('example');
        history.replaceState(history.state, '', url);
      }
    } else {
      setPlan(previouslySaved);
    }
    setReady(true);

    function syncSavedPlan() {
      const latest = readPlan();
      if (latest || page === 'report') setPlan(latest);
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) syncSavedPlan();
    }
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) syncSavedPlan();
    }
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('storage', onStorage);
    };
  }, [page]);

  function update(next: SavedPlan) {
    setPlan(next);
    setStorageAvailable(persist(next));
  }
  return { plan, ready, update, storageAvailable };
}
