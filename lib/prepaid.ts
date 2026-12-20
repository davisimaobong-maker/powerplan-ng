export const demoMeterNumber = 'DEMO-ABUJA-01';

function decimal(value: string, minimum: number, maximum: number) {
  const trimmed = value.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return null;
  const number = Number(trimmed);
  return number >= minimum && number <= maximum ? number : null;
}

export function simulatePrepaidPurchase(amountText: string, rateText: string, feeText: string) {
  const amount = decimal(amountText, 0.01, 1000000);
  const rate = decimal(rateText, 0.01, 10000);
  const fee = decimal(feeText, 0, 1000000);
  if (amount === null || rate === null || fee === null || fee >= amount) return null;
  const energyCredit = (Math.round(amount * 100) - Math.round(fee * 100)) / 100;
  return { amount, rate, fee, energyCredit, units: energyCredit / rate };
}

export function dailyEnergy(watts: number, quantity: number, hours: string) {
  const duration = decimal(hours, 0, 24);
  return duration === null ? null : watts * quantity * duration / 1000;
}
