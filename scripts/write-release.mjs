import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { buildRelease } from './release-assets.mjs';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const release = await buildRelease(publicDir);
await writeFile(new URL('../public/release.json', import.meta.url), `${JSON.stringify(release, null, 2)}\n`);
console.log(`Wrote ${release.id} with ${Object.keys(release.assets).length} assets.`);
