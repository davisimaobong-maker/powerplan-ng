'use client';

import { useState } from 'react';
import { catalogue, type ApplianceKey } from '../../lib/catalogue';

const products = Object.entries(catalogue) as [ApplianceKey, (typeof catalogue)[ApplianceKey]][];
const groups = [...new Set(products.map(([, product]) => product.group))];

export function CataloguePicker({ onAdd }: { onAdd: (key: ApplianceKey) => void }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [selected, setSelected] = useState<ApplianceKey | ''>('');
  const [announcement, setAnnouncement] = useState('');
  const matches = products.filter(([, item]) =>
    (!group || item.group === group) && (item.name + ' ' + item.group).toLowerCase().includes(query.trim().toLowerCase()));
  const choice = matches.some(([key]) => key === selected) ? selected : '';

  return <details className="catalogue-picker">
    <summary>Browse appliance catalogue <span aria-hidden="true">＋</span></summary>
    <div className="catalogue-fields">
      <label>Search appliances<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try freezer, fluorescent or EV" /></label>
      <label>Category<select value={group} onChange={event => setGroup(event.target.value)}><option value="">All categories</option>{groups.map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Choose an appliance<select value={choice} onChange={event => setSelected(event.target.value as ApplianceKey | '')}>
        <option value="">{matches.length ? matches.length + ' matches · choose one' : 'No matches'}</option>
        {matches.map(([key,item]) => <option value={key} key={key}>{item.name}</option>)}
      </select></label>
      <button type="button" disabled={!choice} onClick={() => { if(choice){ onAdd(choice); setAnnouncement(catalogue[choice].name + ' added to your plan.'); } }}>Add to plan</button>
    </div>
    {choice && <p>{catalogue[choice].watts ? 'An editable sample rating is included. Check the label on your appliance.' : 'Enter the charger’s rated AC input in watts. Ask a qualified installer to check whether your supply and backup system can support it.'}</p>}
    <p role="status" className="catalogue-status">{announcement}</p>
  </details>;
}
