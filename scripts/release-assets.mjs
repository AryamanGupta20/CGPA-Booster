import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const assetTypes = new Set(['.js', '.css', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.txt', '.xml']);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

// HTML is served through page routes and checked separately by the public page checks.
export async function buildRelease(publicDir) {
  const files = [];
  async function walk(directory, prefix = '') {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await walk(join(directory, entry.name), relative);
      else if (entry.isFile() && assetTypes.has(extname(entry.name).toLowerCase())) files.push(relative);
    }
  }
  await walk(publicDir);
  const assets = {};
  for (const file of files.sort()) assets[file] = sha256(await readFile(join(publicDir, file)));
  const id = `ui-${sha256(JSON.stringify(assets)).slice(0, 12)}`;
  return { id, apiContract: 1, backendChanges: false, assets };
}

export function validAssetPath(path) {
  return typeof path === 'string' && /^[a-zA-Z0-9_./-]+$/.test(path) &&
    !path.startsWith('/') && !path.split('/').some(part => !part || part === '.' || part === '..');
}
