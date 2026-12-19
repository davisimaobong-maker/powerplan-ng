import { defaultSettings, example, type Appliance } from './plan';

type Product = { name: string; group: string; watts: string; hours: string; icon?: string };
export const catalogue = {
  fridge: { name: 'Fridge', group: 'Kitchen', watts: '120', hours: '3' },
  freezer: { name: 'Chest freezer', group: 'Kitchen', watts: '160', hours: '3' },
  microwave: { name: 'Microwave', group: 'Kitchen', watts: '1100', hours: '0.15' },
  kettle: { name: 'Electric kettle', group: 'Kitchen', watts: '1500', hours: '0.15' },
  blender: { name: 'Blender', group: 'Kitchen', watts: '450', hours: '0.15' },
  cooker: { name: 'Induction cooktop', group: 'Kitchen', watts: '1800', hours: '0.5' },
  rice: { name: 'Rice cooker', group: 'Kitchen', watts: '700', hours: '0.5' },
  fryer: { name: 'Air fryer', group: 'Kitchen', watts: '1500', hours: '0.4' },
  fan: { name: 'Standing fan', group: 'Cooling', watts: '55', hours: '6' },
  ceiling: { name: 'Ceiling fan', group: 'Cooling', watts: '65', hours: '5' },
  ac: { name: 'Air conditioner', group: 'Cooling', watts: '1100', hours: '3' },
  led: { name: 'LED lights', group: 'Lighting', watts: '9', hours: '5' },
  fluorescent: { name: 'Fluorescent tube', group: 'Lighting', watts: '36', hours: '5' },
  incandescent: { name: 'Incandescent bulb', group: 'Lighting', watts: '60', hours: '4' },
  security: { name: 'Security floodlight', group: 'Lighting', watts: '30', hours: '4' },
  router: { name: 'Wi-Fi router', group: 'Connected devices', watts: '12', hours: '8' },
  laptop: { name: 'Laptop charger', group: 'Connected devices', watts: '65', hours: '4' },
  phone: { name: 'Phone charger', group: 'Connected devices', watts: '20', hours: '2' },
  tablet: { name: 'Tablet charger', group: 'Connected devices', watts: '30', hours: '2' },
  bank: { name: 'Power bank charger', group: 'Connected devices', watts: '20', hours: '2' },
  desktop: { name: 'Desktop and monitor', group: 'Connected devices', watts: '250', hours: '4' },
  camera: { name: 'CCTV recorder and cameras', group: 'Connected devices', watts: '35', hours: '8' },
  tv: { name: 'Television', group: 'Entertainment', watts: '95', hours: '3' },
  decoder: { name: 'TV decoder', group: 'Entertainment', watts: '20', hours: '3' },
  games: { name: 'Game console', group: 'Entertainment', watts: '180', hours: '2' },
  audio: { name: 'Speakers and audio interface', group: 'Entertainment', watts: '100', hours: '3' },
  washer: { name: 'Washing machine', group: 'Laundry & utility', watts: '500', hours: '1' },
  dryer: { name: 'Clothes dryer', group: 'Laundry & utility', watts: '2000', hours: '1' },
  iron: { name: 'Clothes iron', group: 'Laundry & utility', watts: '1200', hours: '0.35' },
  pump: { name: 'Water pump', group: 'Laundry & utility', watts: '750', hours: '0.4' },
  heater: { name: 'Electric water heater', group: 'Laundry & utility', watts: '1800', hours: '0.45' },
  vacuum: { name: 'Vacuum cleaner', group: 'Laundry & utility', watts: '850', hours: '0.35' },
  ebike: { name: 'E-bike charger', group: 'Vehicle charging', watts: '', hours: '1' },
  ev: { name: 'Electric car charger (EV)', group: 'Vehicle charging', watts: '', hours: '1' },
} satisfies Record<string, Product>;

export type ApplianceKey = keyof typeof catalogue;
export function fromCatalogue(key: ApplianceKey, id: string, essential = false): Appliance {
  const { name, watts, hours } = catalogue[key];
  return { id, name, watts, hours, units: '1', startup: '', essential, enabled: true };
}

const everyday = ['fan', 'led', 'phone', 'router', 'laptop', 'fridge'] as const;
export const profiles = {
  student: { title: 'Student & university living', copy: 'Start with the devices you use to study, stay connected, and get through an outage.', keys: ['laptop', 'phone', 'fan', 'led', 'router'], required: 4 },
  family: { title: 'Family household', copy: 'Prioritize cold storage, lighting, ventilation, and connectivity. Add cooking or laundry loads when you need them.', keys: ['fridge', 'freezer', 'fan', 'led', 'router', 'phone', 'tv', 'washer', 'pump'], required: 6 },
  solo: { title: 'Living alone', copy: 'Start with a compact plan and choose the loads that fit your own routine.', keys: [...everyday], required: 4 },
  'solo-women': { title: 'Living alone · Women', copy: 'A flexible solo-living starting point. Choose the equipment you actually use and set your own priorities.', keys: [...everyday], required: 4 },
  'solo-men': { title: 'Living alone · Men', copy: 'A flexible solo-living starting point. Choose the equipment you actually use and set your own priorities.', keys: [...everyday], required: 4 },
} satisfies Record<string, { title: string; copy: string; keys: ApplianceKey[]; required: number }>;

export const spaces = {
  courtyard: { title: 'Abuja courtyard', copy: 'Begin outside the home, then plan for entrance lighting, connectivity and the loads you need inside.', image: '/ambient/abuja-evening.jpg', keys: ['security', 'led', 'router', 'fridge'], required: 3 },
  entrance: { title: 'Courtyard entrance', copy: 'Plan the lights and connected devices that serve the entryway.', image: '/ambient/abuja-facade.jpg', keys: ['security', 'fluorescent', 'camera', 'router'], required: 3 },
  'recording-room': { title: 'Recording room', copy: 'Choose the studio loads that need to stay on while you work.', image: '/ambient/studio-backed.jpg', keys: ['laptop', 'audio', 'router', 'led', 'fan', 'ac'], required: 4 },
  shop: { title: 'Neighbourhood shop', copy: 'Prioritize cold storage, lighting, and checkout equipment for the outage window.', image: '/walkthrough/shop-12.jpg', keys: ['fridge', 'freezer', 'led', 'fan', 'router', 'desktop'], required: 5 },
} satisfies Record<string, { title: string; copy: string; image: string; keys: ApplianceKey[]; required: number }>;

type Starter = { keys: readonly ApplianceKey[]; required: number };
const starters: Record<string, Starter> = { ...profiles, ...spaces };

export function makeStarter(key: string) {
  if (key === 'abuja') return { items: example(), settings: { ...defaultSettings }, fictional: true };
  if (!Object.hasOwn(starters, key)) return null;
  const preset = starters[key];
  return { items: preset.keys.map((id, index) => fromCatalogue(id, key + '-' + id, index < preset.required)), settings: { ...defaultSettings }, fictional: true };
}
