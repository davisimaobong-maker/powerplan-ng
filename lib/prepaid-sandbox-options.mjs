export const sandboxProviders = [
  { id: 'abuja-electric', name: 'Abuja Electricity (AEDC)' },
  { id: 'ikeja-electric', name: 'Ikeja Electric (IKEDC)' },
  { id: 'eko-electric', name: 'Eko Electricity (EKEDC)' },
];
export const defaultProvider = sandboxProviders[0].id;
export const sandboxMeter = '1111111111111';
export const sandboxAmount = 2000;
export const minimumSandboxAmount = 1000;
export const maximumSandboxAmount = 5000;

export function validSandboxProvider(value) {
  return sandboxProviders.some(provider => provider.id === value);
}

export function validSandboxAmount(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= minimumSandboxAmount && value <= maximumSandboxAmount;
}
