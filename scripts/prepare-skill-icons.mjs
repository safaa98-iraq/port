// One-time asset preparation; no icon library or CDN is required at runtime.
// Input: selected SVGs from the Simple Icons 16.35.0 npm archive in artifacts/.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const slugs = ['html5', 'css', 'javascript', 'typescript', 'react', 'nextdotjs', 'tailwindcss', 'php', 'laravel', 'nodedotjs', 'express', 'mysql', 'postgresql', 'prisma', 'git', 'github'];
const symbols = await Promise.all(slugs.map(async slug => {
  const svg = await readFile(`artifacts/simple-icons/package/icons/${slug}.svg`, 'utf8');
  const paths = svg.match(/<path\b[^>]*\/>/g);
  if (!paths?.length) throw new Error(`Missing SVG paths for ${slug}`);
  return `<symbol id="${slug}" viewBox="0 0 24 24">${paths.join('')}</symbol>`;
}));
await mkdir('public/images/skills', { recursive: true });
await writeFile('public/images/skills/icons.svg', `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join('')}</svg>\n`);
console.log(`Prepared ${symbols.length} monochrome skill icons.`);
