import path from 'node:path';
import { rm } from 'node:fs/promises';
const root = path.resolve('out');
for (const relative of ['projects/__empty__', 'ar/projects/__empty__', 'en/projects/__empty__']) {
  const target = path.resolve(root, relative);
  if (!target.startsWith(root + path.sep)) throw new Error('Invalid export cleanup target');
  await rm(target, { recursive: true, force: true });
}
console.log('Static export finalized. No reserved project routes remain.');
