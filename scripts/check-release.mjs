// Read-only checks. No account creation or load generation.
import { createHash } from 'node:crypto';
import { validAssetPath } from './release-assets.mjs';

const origin = new URL(process.argv[2] || 'http://127.0.0.1:4213').origin;
let failed = 0;
async function check(label, fn) {
  try { await fn(); console.log('PASS ' + label); }
  catch (error) { failed++; console.error('FAIL ' + label + ': ' + error.message); }
}
const expect = (condition, message) => { if (!condition) throw Error(message); };
const get = path => fetch(origin + path, { signal: AbortSignal.timeout(15000), redirect: 'error' });

await check('Public entry pages', async () => {
  for (const path of ['/', '/login', '/signup']) {
    const response = await get(path);
    expect(response.ok, path + ' HTTP ' + response.status);
    expect((await response.text()).includes('CGPA Booster'), 'Missing project title');
    expect(response.headers.has('content-security-policy'), 'Missing CSP');
  }
});
await check('Database connectivity only', async () => {
  const response = await get('/api/health');
  expect(response.ok, 'Health HTTP ' + response.status);
  const data = await response.json();
  expect(data.ok && data.database, 'Database probe failed');
});
await check('Protected routes reject signed-out requests', async () => {
  for (const path of ['/api/state', '/api/admin/students']) {
    const response = await get(path);
    expect([401, 403].includes(response.status), path + ' HTTP ' + response.status);
  }
});
await check('Bot configuration hides private keys', async () => {
  const response = await get('/api/auth/config');
  expect(response.ok, 'Config unavailable');
  const data = await response.json();
  expect(!Object.keys(data).some(key => /secret|pepper|password/i.test(key)), 'Unexpected private field');
  if (!['127.0.0.1', 'localhost'].includes(new URL(origin).hostname)) expect(data.enabled === true, 'Bot protection is not enabled');
});
await check('Release asset integrity', async () => {
  const response = await get('/release.json');
  expect(response.ok, 'Release record unavailable');
  const release = await response.json();
  const assets = Object.entries(release.assets || {});
  expect(assets.length > 0 && assets.length <= 200, 'Invalid asset count');
  for (const [path, hash] of assets) expect(validAssetPath(path) && /^[a-f0-9]{64}$/.test(hash), 'Invalid asset record');
  const errors = [];
  for (let index = 0; index < assets.length; index += 4) {
    const results = await Promise.allSettled(assets.slice(index, index + 4).map(async ([path, expected]) => {
      const asset = await get('/' + path);
      expect(asset.ok, path + ' unavailable');
      const actual = createHash('sha256').update(Buffer.from(await asset.arrayBuffer())).digest('hex');
      expect(actual === expected, path + ' differs from release record');
    }));
    for (const result of results) if (result.status === 'rejected') errors.push(result.reason.message);
  }
  expect(!errors.length, errors.join('; '));
  console.log('UI release ' + release.id + ' and API contract ' + release.apiContract + ' checked across ' + assets.length + ' assets.');
});
console.log('These checks do not prove signup, saving, uploads, moderation, email delivery or hosted capacity. Follow the signed-in release checklist.');
process.exitCode = failed ? 1 : 0;
