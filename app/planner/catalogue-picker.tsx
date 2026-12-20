'use client';

import { useState } from 'react';
import { catalogue, type ApplianceKey } from '../../lib/catalogue';

const products = (Object.keys(catalogue) as ApplianceKey[])
  .sort((a, b) => catalogue[a].name.localeCompare(catalogue[b].name));
const groups = [...new Set(products.map(key => catalogue[key].group))].sort();
const aliases: Partial<Record<ApplianceKey, string>> = { tv: 'tv', ev: 'ev vehicle car charger', ac: 'ac', kettle: 'electric kettle' };

export function CataloguePicker({ onAdd, usage = 'backup' }: {
  onAdd: (key: ApplianceKey) => void;
  usage?: 'backup' | 'prepaid';
}) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [choice, setChoice] = useState<ApplianceKey | ''>('');
  const [announcement, setAnnouncement] = useState('');
  const term = query.trim().toLowerCase();
  const matches = products.filter(key => {
    const item = catalogue[key];
    const name = item.name.toLowerCase();
    return (!group || item.group === group) &&
      (term.length === 1 ? name.startsWith(term) : name.includes(term) || (aliases[key] ?? '').includes(term));
  });
  const initials = matches.reduce<Record<string, ApplianceKey[]>>((index, key) => {
    const letter = catalogue[key].name[0];
    (index[letter] ??= []).push(key);
    return index;
  }, {});
  const selected = choice && matches.includes(choice) ? choice : '';
  return <details className="catalogue-picker">
    <summary>Browse appliance catalogue <span aria-hidden="true">＋</span></summary>
    <div className="catalogue-fields">
      <label>Search appliances<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try A, kettle or TV" /></label>
      <label>Category<select value={group} onChange={event => setGroup(event.target.value)}><option value="">All categories</option>{groups.map(value => <option key={value}>{value}</option>)}</select></label>
    </div>
    <p role="status">{matches.length ? matches.length + (matches.length === 1 ? ' matching appliance' : ' matching appliances') : 'No matching appliances. Try another name or category.'}</p>
    <div className="catalogue-results" role="region" aria-label="Alphabetical appliance matches">
      {Object.entries(initials).map(([letter, keys]) => <section key={letter} aria-label={'Appliances starting with ' + letter}>
        <h3>{letter}</h3>
        <ul>{keys.map(key => <li key={key}><button type="button" aria-pressed={selected === key} onClick={() => setChoice(key)}>{catalogue[key].name}</button></li>)}</ul>
      </section>)}
    </div>
    <div className="catalogue-add">
      <button type="button" disabled={!selected} onClick={() => {
        if (!selected) return;
        onAdd(selected);
        setAnnouncement(catalogue[selected].name + ' added to your plan.');
      }}>{selected ? 'Add ' + catalogue[selected].name : 'Add to plan'}</button>
      {selected && <p>{catalogue[selected].watts ? 'Check the sample rating against your appliance label.' : usage === 'prepaid'
        ? 'Enter the charger’s input in watts from its label or manual.'
        : 'Enter the charger’s rated AC input in watts. Ask a qualified installer to check whether your backup system can support it.'}</p>}
    </div>
    <p role="status" className="catalogue-status">{announcement}</p>
  </details>;
}
