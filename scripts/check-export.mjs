import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const prefix = '/website-practices/';
const root = resolve('out');
const routes = new Map([
  ['', 'Plan power for'],
  ['planner/', 'Outage planner'],
  ['examples/abuja/', 'Eight hours, five everyday loads'],
  ['report/', 'Installer report'],
  ['method/', 'How the estimates work'],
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
for (const name of ['courtyard', 'shop', 'equipment', 'courtyard-motion-poster']) {
  if (!(await stat(resolve(root, 'editorial', name + '.jpg'))).isFile()) throw new Error('Missing Blender derivative: ' + name);
}
console.log('Verified five Pages routes and ' + checked.size + ' linked exports under ' + prefix);
const motion = await stat(resolve(root, 'editorial/courtyard-motion.mp4'));
if (!motion.isFile() || motion.size < 10_000 || motion.size > 1_500_000) {
  throw new Error('The motion clip is missing, incomplete, or exceeds the cover asset budget.');
}
console.log('Verified cover motion (' + motion.size + ' bytes).');
