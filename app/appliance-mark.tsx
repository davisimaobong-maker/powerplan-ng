const marks = [
  { names: /fridge|freezer|refrigerator/i, shape: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 7h14M8 6v2m0 5v3' },
  { names: /fan/i, shape: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm0 7 1-4m-1 4 4 2m-4-2-4 2m4 5v3m-4 0h8' },
  { names: /router|wi-fi|wifi/i, shape: 'M3 13h18v6H3zM6 13V5m12 8V5M7 16h1m3 0h1m3 0h1' },
  { names: /led|lamp|light/i, shape: 'M9 17v-2a5 5 0 1 1 6 0v2m-6 0h6m-5 3h4M12 1v1m-8 3 1 1m14 0 1-1' },
  { names: /laptop|computer/i, shape: 'M5 5h14v11H5zM2 19h20l-3-3H5l-3 3Z' },
];
export function ApplianceMark({ name }: { name: string }) {
  const shape = marks.find(mark => mark.names.test(name))?.shape ?? 'M13 2 5 14h6l-1 8 9-12h-6l1-8Z';
  return <span className="appliance-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={shape} /></svg></span>;
}
