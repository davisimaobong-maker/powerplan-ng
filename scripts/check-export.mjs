import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const prefix = '/website-practices/';
const root = resolve('out');
const routes = new Map([
  ['', 'Plan power for what matters'],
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
console.log('Verified five Pages routes, ' + checked.size + ' linked exports, and four lightweight motion loops under ' + prefix);
