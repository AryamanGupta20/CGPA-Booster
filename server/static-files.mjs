import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { staticSecurityHeaders } from './security.mjs';

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
};

export async function staticResponse(request, publicDir) {
  const headers = new Headers({ ...staticSecurityHeaders, 'Cache-Control': 'no-cache' });
  if (!['GET', 'HEAD'].includes(request.method)) {
    headers.set('Allow', 'GET, HEAD');
    return new Response(null, { status: 405, headers });
  }
  const head = request.method === 'HEAD';
  async function send(file, status, type) {
    const bytes = await readFile(file);
    headers.set('Content-Type', type);
    headers.set('Content-Length', String(bytes.byteLength));
    return new Response(head ? null : bytes, { status, headers });
  }
  async function missing() {
    try { return await send(resolve(publicDir, '404.html'), 404, types['.html']); }
    catch { return new Response(head ? null : 'Not found', { status: 404, headers }); }
  }
  let path;
  try { path = decodeURIComponent(new URL(request.url).pathname); }
  catch { return missing(); }
  if (path === '/' || path.startsWith('/p/')) path = '/index.html';
  if (['/login', '/signup', '/dashboard'].includes(path)) path += '.html';
  if (path.includes('\\') || path.split('/').some(part => part === '..' || part.startsWith('.'))) return missing();
  const file = resolve(publicDir, '.' + path);
  const type = types[extname(file).toLowerCase()];
  if (!file.startsWith(resolve(publicDir) + sep) || !type) return missing();
  try { return await send(file, 200, type); }
  catch { return missing(); }
}
