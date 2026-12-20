import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const prefix = '/powerplan-ng/';
const root = resolve('out');
const routes = new Map([
  ['', 'PowerPlan'],
  ['planner/', 'Outage planner'],
  ['setup/', 'Plan your household power setup'],
  ['prepaid/', 'Abuja prepaid electricity demo'],
  ['examples/abuja/', 'Eight hours, five everyday loads'],
  ['report/', 'Installer report'],
  ['method/', 'How the estimates work'],
  ['homes/', 'Find a plan that fits'],
  ['homes/student/', 'Student'],
  ['homes/family/', 'Family household'],
  ['homes/solo/', 'Lights, fan and connectivity'],
  ['homes/solo-women/', 'Lights, fan and connectivity'],
  ['homes/solo-men/', 'Lights, fan and connectivity'],
  ['homes/work-from-home/', 'Working from home'],
  ['homes/cold-storage/', 'Cold storage first'],
  ['spaces/courtyard/', 'Abuja courtyard'],
  ['spaces/entrance/', 'Courtyard entrance'],
  ['spaces/recording-room/', 'Recording room'],
  ['spaces/shop/', 'Neighbourhood shop'],
]);
const checked = new Set();
for (const [route, heading] of routes) {
  const html = await readFile(resolve(root, route, 'index.html'), 'utf8');
  if (!html.includes(heading)) throw new Error('Missing heading for ' + route);
  const links = [...html.matchAll(/(?:src|href)="(\/(?!\/)[^"#?]+)(?:[^"]*)"/g)].map((match) => match[1]);
  if (!links.some(url => url.startsWith(prefix + '_next/'))) throw new Error('Missing Next.js bundle for ' + route);
  for (const url of new Set(links)) {
    if (!url.startsWith(prefix)) throw new Error('Invalid base path: ' + url);
    const subpath = url.slice(prefix.length);
    const file = resolve(root, subpath.endsWith('/') || !subpath ? subpath + 'index.html' : subpath);
    if (!file.startsWith(root + sep) || !(await stat(file)).isFile()) throw new Error('Missing export: ' + url);
    checked.add(url);
  }
}
for (const name of ['suspended-assembly', 'neighbourhood-shop', 'recording-room', 'everyday-essentials']) {
  const still = await stat(resolve(root, 'ambient', name + '.jpg'));
  const loop = await stat(resolve(root, 'ambient', name + '.mp4'));
  if (!still.isFile() || !loop.isFile() || still.size > 180_000 || loop.size < 10_000 || loop.size > 360_000) {
    throw new Error('Unavailable or oversized scene assets: ' + name);
  }
}
for (const name of ['abuja-evening', 'abuja-facade', 'studio-grid-off', 'studio-backed']) {
  const still = await stat(resolve(root, 'ambient', name + '.jpg'));
  if (!still.isFile() || still.size > 180_000) throw new Error('Unavailable or oversized still: ' + name);
}
console.log('Verified the Pages routes, ' + checked.size + ' linked exports, and four lightweight motion loops under ' + prefix);
for (const scene of ['shop', 'studio']) {
  for (let index = 0; index <= 12; index++) {
    const name = scene + '-' + String(index).padStart(2, '0') + '.jpg';
    const file = await stat(resolve(root, 'walkthrough', name));
    if (!file.isFile() || file.size > 110_000) throw new Error('Invalid cutaway frame: ' + name);
  }
}
for (const name of ['architecture.jpg', 'battery.webp']) {
  const file = await stat(resolve(root, 'walkthrough', name));
  if (!file.isFile() || file.size > 450_000) throw new Error('Invalid walkthrough artwork: ' + name);
}
console.log('Verified the continuous stage artwork and 26 scroll frames.');
