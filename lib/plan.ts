export type Appliance = {
  id: string; name: string; watts: string; hours: string; units: string;
  startup: string; essential: boolean; enabled: boolean;
};

export type Settings = { window: string; battery: string; usable: string; efficiency: string; headroom: string };

export const defaultSettings: Settings = { window: '8', battery: '2', usable: '80', efficiency: '90', headroom: '20' };

export function example(): Appliance[] {
  return [
    { id: 'fridge', name: 'Fridge', watts: '120', hours: '3', units: '1', startup: '480', essential: true, enabled: true },
    { id: 'fan', name: 'Fan', watts: '55', hours: '6', units: '1', startup: '100', essential: true, enabled: true },
    { id: 'lights', name: 'LED lights', watts: '9', hours: '5', units: '4', startup: '9', essential: true, enabled: true },
    { id: 'router', name: 'Router', watts: '12', hours: '8', units: '1', startup: '12', essential: true, enabled: true },
    { id: 'laptop', name: 'Laptop', watts: '65', hours: '4', units: '1', startup: '65', essential: false, enabled: true },
  ];
}

function number(value: string, min: number, max: number) {
  if (!value.trim()) return null;
  const result = Number(value);
  return Number.isFinite(result) && result >= min && result <= max ? result : null;
}

export function calculate(items: Appliance[], settings: Settings) {
  const window = number(settings.window, 0.1, 24);
  const battery = number(settings.battery, 0.001, 10000);
  const usable = number(settings.usable, 0.1, 100);
  const efficiency = number(settings.efficiency, 0.1, 100);
  const headroom = number(settings.headroom, 0, 100);
  const assumptions = { window, battery, usable, efficiency, headroom };
  const issues: Record<string, string> = {};
  if (window === null) issues.window = 'Enter 0.1–24 hours.';
  if (battery === null) issues.battery = 'Enter 0.001–10,000 kWh.';
  if (usable === null) issues.usable = 'Enter 0.1–100%.';
  if (efficiency === null) issues.efficiency = 'Enter 0.1–100%.';
  if (headroom === null) issues.headroom = 'Enter 0–100%.';
  const rows = items.map(item => {
    const watts = number(item.watts, 0, 100000);
    const hours = window === null ? null : number(item.hours, 0, window);
    const units = number(item.units, 1, 1000);
    const startup = item.startup.trim() && watts !== null ? number(item.startup, watts, 1000000) : null;
    const errors: Record<string, string> = {};
    if (!item.name.trim()) errors.name = 'Enter an appliance name.';
    if (watts === null) errors.watts = 'Enter 0–100,000 W.';
    if (hours === null) errors.hours = window === null ? 'Enter a valid outage window first.' : 'Enter hours from 0 to ' + window + '.';
    if (units === null || !Number.isInteger(units)) errors.units = 'Enter a whole number from 1 to 1,000.';
    if (item.startup.trim() && startup === null) errors.startup = 'Enter at least the running W, or leave blank if unknown.';
    return { ...item, errors, load: Object.keys(errors).length || watts === null || hours === null || units === null
      ? null : { watts, hours, units, startup, wh: watts * hours * units } };
  });
  const active = rows.filter(row => row.enabled);
  if (window === null || battery === null || usable === null || efficiency === null || headroom === null) return { issues, rows, assumptions, results: null };
  const fraction = usable / 100;
  const conversion = efficiency / 100;
  const comparisonAC = battery * fraction * conversion;
  const plan = (group: typeof rows) => {
    if (group.some(row => !row.load)) return null;
    const loads = group.flatMap(row => row.load ? [row.load] : []);
    const running = loads.filter(load => load.hours > 0);
    const wh = loads.reduce((sum, load) => sum + load.wh, 0);
    const runningW = running.reduce((sum, load) => sum + load.watts * load.units, 0);
    const extraStartup = Math.max(0, ...running.map(load => (load.startup ?? load.watts) - load.watts));
    return {
      wh, runningW, continuousW: runningW * (1 + headroom / 100),
      peakW: runningW + extraStartup,
      unknownStartup: running.some(load => load.startup === null),
      usableKWh: wh / conversion / 1000,
      nominalKWh: wh / (fraction * conversion) / 1000,
      runtime: wh > 0 ? comparisonAC * 1000 / (wh / window) : null,
    };
  };
  const disabled = plan(rows.filter(row => !row.enabled));
  return { issues, rows, assumptions, results: {
    essentials: plan(active.filter(row => row.essential)), all: plan(active),
    comparisonAC, saved: disabled?.nominalKWh ?? null,
  } };
}
export type Plan = NonNullable<NonNullable<ReturnType<typeof calculate>['results']>['all']>;
export const fmt = (value: number, digits = 2) => value.toLocaleString('en-NG', { maximumFractionDigits: digits });
