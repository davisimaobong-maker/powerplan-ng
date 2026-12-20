type QuoteSource = readonly [label: string, url: string];
type QuoteExample = {
  id: string; name: string; capacity: number; watts: number; voltage: string; integrated?: boolean;
  battery: string; inverter: string; labor: string; sources: readonly QuoteSource[];
};

export const installationSource = 'https://www.thrillhouse.com.ng/wp-content/uploads/2026/11/SOLAR.EQUIPMENTTOOLSACCESSORIES.6th-November.2026.pdf#page=22';
export const installerDirectory = 'https://web.nemsa.gov.ng/directories?certificateType=ELECTRICAL_INSTALLATION_CONTRACTOR';

const soeric = ['3 kW inverter listing', 'https://tabal.ng/product/soeric-vms-v-3-2k-24/'] as const;
export const quoteExamples = [
  { id: 'small', name: 'Small all-in-one', capacity: 1.28, watts: 1500, voltage: 'Integrated 12 V class', integrated: true,
    battery: '0', inverter: '826348', labor: '30000',
    sources: [['All-in-one price', 'https://hamzealdigital.com/inverters/srne-eot01s-hybrid-inverter-1-5kw-and-1-28kwh'],
      ['Manufacturer specifications', 'https://www.srnesolar.com/productdetail/Energy-Storage-System-EOT-1-3kW.html']] },
  { id: 'compact', name: 'Compact backup', capacity: 2.56, watts: 3000, voltage: '24 V class',
    battery: '614250', inverter: '362250', labor: '45000',
    sources: [['Compact battery price', 'https://tabal.ng/brand/itel/'], soeric] },
  { id: 'extended', name: 'Longer backup', capacity: 5.12, watts: 3000, voltage: '24 V class',
    battery: '1037300', inverter: '362250', labor: '50000',
    sources: [['Larger 24 V battery price', 'https://ogabassey.com/lithium-batteries/itel-ipl-25200x-24v-5kwh-lithium-battery'], soeric] },
  { id: 'high-power', name: 'Higher running power', capacity: 5.12, watts: 5000, voltage: '48 V class',
    battery: '1207500', inverter: '598000', labor: '75000',
    sources: [['48 V-class battery price', 'https://tabal.ng/product/pylontech-uf5000/'],
      ['5 kW inverter listing', 'https://www.betapawa.com/p/srne-5kw-48v-hybrid-inverter-hyp4850s100-h']] },
] as const satisfies readonly QuoteExample[];

export const defaultQuote = quoteExamples[1];
export type QuoteId = (typeof quoteExamples)[number]['id'];
export type QuotePrices = { battery: string; inverter: string; labor: string; extras: string };

export function examplePrices(option: QuoteExample): QuotePrices {
  return { battery: option.battery, inverter: option.inverter, labor: option.labor, extras: '0' };
}

export function quoteTotals(prices: QuotePrices, integrated = false) {
  const battery = integrated ? 0 : inputNumber(prices.battery, 0, 100000000);
  const inverter = inputNumber(prices.inverter, 0, 100000000);
  const labor = inputNumber(prices.labor, 0, 100000000);
  const extras = inputNumber(prices.extras, 0, 100000000);
  if (battery === null || inverter === null || labor === null || extras === null) return null;
  const equipment = battery + inverter;
  return { equipment, labor, extras, total: equipment + labor + extras };
}

export function inputNumber(value: string, min: number, max: number) {
  if (!value.trim()) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

export function comparePowerCosts(input: {
  demandKWh: number; hours: number; years: number; tariff: number; fuelPrice: number;
  litresPerHour: number; chargingEfficiency: number; solarShare: number;
  upfront: readonly [number, number, number]; monthlyUpkeep: readonly [number, number, number];
}) {
  const gridCost = input.demandKWh / input.chargingEfficiency * input.tariff;
  const running = [input.hours * input.litresPerHour * input.fuelPrice, gridCost, gridCost * (1 - input.solarShare)];
  return running.map((cost, index) => {
    const monthly = cost + input.monthlyUpkeep[index];
    return { monthly, total: input.upfront[index] + monthly * 12 * input.years };
  });
}

export function rechargePanels(input: {
  capacity: number; from: number; to: number; panelWatts: number; sunHours: number; yieldFraction: number;
}) {
  const recharge = input.capacity * Math.max(0, input.to - input.from);
  const perPanel = input.panelWatts * input.sunHours * input.yieldFraction / 1000;
  return { recharge, perPanel, count: Math.ceil(recharge / perPanel) };
}

export function monthlyUse(watts: number, units: number, dailyHours: number, days: number) {
  return watts * units * dailyHours * days / 1000;
}
