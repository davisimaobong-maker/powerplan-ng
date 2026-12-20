'use client';

import { useEffect, useState } from 'react';
import { type Appliance, type Settings, defaultSettings } from './plan';
import { makeStarter, profiles } from './catalogue';

const key = 'powerplan-ng:plan:v1';
export type SavedPlan = { items: Appliance[]; settings: Settings; fictional: boolean; starterTitle?: string };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSavedPlan(value: unknown): value is SavedPlan {
  if (!isObject(value) || !Array.isArray(value.items) || !isObject(value.settings) || typeof value.fictional !== 'boolean') return false;
  const settings = value.settings;
  return (value.starterTitle === undefined || typeof value.starterTitle === 'string') &&
    Object.keys(defaultSettings).every(field => typeof settings[field] === 'string') &&
    value.items.every(item => isObject(item) &&
      ['id', 'name', 'watts', 'hours', 'units', 'startup'].every(field => typeof item[field] === 'string') &&
      typeof item.enabled === 'boolean' && typeof item.essential === 'boolean');
}

function readPlan() {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!isSavedPlan(value)) return null;
    if (value.starterTitle === 'Living alone · Women' || value.starterTitle === 'Living alone · Men' || value.starterTitle === 'Living alone') {
      return { ...value, starterTitle: profiles.solo.title };
    }
    return value;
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
    const url = new URL(location.href);
    const requested = url.searchParams.get('preset') ?? url.searchParams.get('example');
    const starter = page === 'planner' && requested ? makeStarter(requested) : null;
    const previouslySaved = readPlan();
    if (starter || (page === 'planner' && !previouslySaved)) {
      const initial = starter ?? makeStarter('abuja');
      setPlan(initial);
      if (initial) setStorageAvailable(persist(initial));
      if (starter) {
        url.searchParams.delete('example');
        url.searchParams.delete('preset');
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
