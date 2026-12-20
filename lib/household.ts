export const quoteExamples = [
  { id: 'compact', name: 'Compact backup', capacity: 2.56, watts: 3000, battery: '614250', inverter: '362250' },
  { id: 'extended', name: 'Longer backup', capacity: 5.12, watts: 3000, battery: '1037300', inverter: '362250' },
] as const;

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
