// Runs after the build. A /feature/<id> link is rewritten to index.html, so any
// relative asset path there would resolve under /feature/ and open a blank page.
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const html = await readFile('dist/index.html', 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((ref) => !/^(https?:|data:)/.test(ref));
const relative = refs.filter((ref) => !ref.startsWith('/'));
if (refs.length === 0 || relative.length > 0) {
  console.error('dist/index.html must use root-absolute asset paths:', relative);
  process.exit(1);
}
for (const ref of refs) await access(path.join('dist', ref));
console.log(`dist check passed: ${refs.length} root-absolute assets.`);
