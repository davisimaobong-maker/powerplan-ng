import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const prefix = '/website-practices/';
const root = resolve('out');
const html = await readFile(resolve(root, 'index.html'), 'utf8');
if (!html.includes('PowerPlan NG') || !html.includes('Plan comparison')) {
  throw new Error('The exported entry point does not include the planner.');
}
const assets = new Set(
  [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((match) => match[1])
);
if (!assets.has(prefix + 'powerplan-home.jpg') ||
    ![...assets].some((url) => url.startsWith(prefix + '_next/'))) {
  throw new Error('Expected the Blender poster and Next.js bundle in the static export.');
}
for (const url of assets) {
  if (!url.startsWith(prefix)) throw new Error('Invalid base path: ' + url);
  const file = resolve(root, url.slice(prefix.length));
  if (!file.startsWith(root + sep) || !(await stat(file)).isFile()) {
    throw new Error('Exported asset is missing: ' + url);
  }
}
console.log('Verified the planner and ' + assets.size + ' assets under ' + prefix);
