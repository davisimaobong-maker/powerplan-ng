import { defaultSettings, example, type Appliance } from './plan';

type Product = { name: string; group: string; watts: string; hours: string; icon?: string };
export const catalogue = {
  fridge: { name: 'Fridge', group: 'Kitchen', watts: '120', hours: '3' },
  freezer: { name: 'Chest freezer', group: 'Kitchen', watts: '160', hours: '3' },
  microwave: { name: 'Microwave', group: 'Kitchen', watts: '1100', hours: '0.15' },
  kettle: { name: 'Kettle (electric)', group: 'Kitchen', watts: '1500', hours: '0.15' },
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
  camera: { name: 'CCTV recorder and cameras', group: 'Home security', watts: '35', hours: '8' },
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
  oven: { name: 'Electric oven', group: 'Cooking appliances', watts: '2200', hours: '0.5' },
  toaster: { name: 'Toaster', group: 'Cooking appliances', watts: '900', hours: '0.1' },
  sandwich: { name: 'Sandwich maker', group: 'Cooking appliances', watts: '750', hours: '0.15' },
  dishwasher: { name: 'Dishwasher', group: 'Kitchen', watts: '1500', hours: '1' },
  rangehood: { name: 'Extractor hood', group: 'Kitchen', watts: '140', hours: '0.5' },
  juicer: { name: 'Juicer', group: 'Kitchen', watts: '600', hours: '0.2' },
  hairdryer: { name: 'Hair dryer', group: 'Personal care', watts: '1400', hours: '0.2' },
  clipper: { name: 'Hair clipper', group: 'Personal care', watts: '15', hours: '0.3' },
  straightener: { name: 'Hair straightener', group: 'Personal care', watts: '65', hours: '0.25' },
  sewing: { name: 'Sewing machine', group: 'Tools & home office', watts: '85', hours: '1' },
  printer: { name: 'Printer', group: 'Tools & home office', watts: '55', hours: '0.3' },
  drill: { name: 'Power drill', group: 'Tools & home office', watts: '550', hours: '0.2' },
  aquarium: { name: 'Aquarium filter', group: 'Pet & aquarium care', watts: '18', hours: '8' },
  humidifier: { name: 'Humidifier', group: 'Air & ventilation', watts: '30', hours: '3' },
  purifier: { name: 'Air purifier', group: 'Air & ventilation', watts: '50', hours: '4' },
  extractor: { name: 'Bathroom extractor fan', group: 'Air & ventilation', watts: '25', hours: '1' },
  doorbell: { name: 'Video doorbell', group: 'Home security', watts: '10', hours: '8' },
  alarm: { name: 'Alarm control panel', group: 'Home security', watts: '18', hours: '8' },
  lamp: { name: 'Desk lamp', group: 'Lighting', watts: '8', hours: '4' },
  speaker: { name: 'Bluetooth speaker charger', group: 'Entertainment', watts: '15', hours: '2' },
  dispenser: { name: 'Water dispenser', group: 'Laundry & utility', watts: '450', hours: '0.5' },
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
  solo: { title: 'Lights, fan and connectivity', copy: 'Prioritize lighting, a fan, phone charging and an internet connection. Add larger loads as needed.', keys: [...everyday], required: 4 },
  'work-from-home': { title: 'Working from home', copy: 'Keep your laptop, internet, phone and desk lighting available during a power cut.', keys: ['laptop','router','phone','lamp','fan','fridge'], required: 5 },
  'cold-storage': { title: 'Cold storage first', copy: 'Give the fridge and freezer first priority, then decide how much capacity is left for comfort and connectivity.', keys: ['fridge','freezer','led','router','fan'], required: 3 },
} satisfies Record<string, { title: string; copy: string; keys: ApplianceKey[]; required: number }>;

export const spaces = {
  courtyard: { title: 'Abuja courtyard', copy: 'Begin outside the home, then plan for entrance lighting, connectivity and the loads you need inside.', image: '/ambient/abuja-evening.jpg', keys: ['security', 'led', 'router', 'fridge'], required: 3 },
  entrance: { title: 'Courtyard entrance', copy: 'Plan the lights and connected devices that serve the entryway.', image: '/ambient/abuja-facade.jpg', keys: ['security', 'fluorescent', 'camera', 'router'], required: 3 },
  'recording-room': { title: 'Recording room', copy: 'Choose the studio loads that need to stay on while you work.', image: '/ambient/studio-backed.jpg', keys: ['laptop', 'audio', 'router', 'led', 'fan', 'ac'], required: 4 },
  shop: { title: 'Neighbourhood shop', copy: 'Prioritize cold storage, lighting, and checkout equipment for the outage window.', image: '/walkthrough/shop-12.jpg', keys: ['fridge', 'freezer', 'led', 'fan', 'router', 'desktop'], required: 5 },
} satisfies Record<string, { title: string; copy: string; image: string; keys: ApplianceKey[]; required: number }>;

type Starter = { title: string; keys: readonly ApplianceKey[]; required: number };
const starters: Record<string, Starter> = { ...profiles, ...spaces };

export const legacyProfiles: Record<string, keyof typeof profiles> = { 'solo-women': 'solo', 'solo-men': 'solo' };

export function resolveProfile(key: string) {
  return Object.hasOwn(legacyProfiles,key) ? legacyProfiles[key] : key;
}


export function makeStarter(key: string) {
  if (key === 'abuja') return { starterTitle: 'Fictional Abuja household', items: example(), settings: { ...defaultSettings }, fictional: true };
  key = resolveProfile(key);
  if (!Object.hasOwn(starters, key)) return null;
  const preset = starters[key];
  return { starterTitle: preset.title, items: preset.keys.map((id, index) => fromCatalogue(id, key + '-' + id, index < preset.required)), settings: { ...defaultSettings }, fictional: true };
}
