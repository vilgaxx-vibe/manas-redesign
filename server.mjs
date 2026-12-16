// Новый сайт Манаса. npm start → http://localhost:5178
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { bundle } from './build.mjs';
import { route, respond, searchIndex, state, LANGS } from './lib/site.mjs';
import { renderError } from './lib/render.mjs';
import { sync } from './scripts/sync.mjs';
const gz = promisify(gzip), PUB = new URL('./public/', import.meta.url), dev = process.argv.includes('--dev');
const T = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2' };
await bundle();

async function handle(q, r) {
  const u = new URL(q.url, 'http://localhost'), send = async (status, type, body, cache = 'no-cache') => {
    const zip = /gzip/.test(q.headers['accept-encoding'] ?? '') && !/webp|woff2/.test(type); if (zip) body = await gz(body);
    r.writeHead(status, { 'content-type': type, 'cache-control': cache, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', ...(zip ? { 'content-encoding': 'gzip', vary: 'accept-encoding' } : {}) }); r.end(q.method === 'HEAD' ? undefined : body);
  };
  if (!['GET', 'HEAD'].includes(q.method)) return send(405, 'text/plain', 'Method not allowed');
  if (u.pathname === '/') { r.writeHead(302, { location: '/ru' }).end(); return; }
  if (/^\/((img|fonts)\/)?[\w-]+\.(js|css|webp|woff2)$/.test(u.pathname)) {
    try { return await send(200, T[extname(u.pathname)], await readFile(new URL(`.${u.pathname}`, PUB)), dev ? 'no-store' : 'public, max-age=3600'); } catch { return send(404, 'text/plain', 'Not found'); }
  }
  const s = u.pathname.match(/^\/(ru|kg|tr|en)\/search\.json$/);
  if (s) return send(200, 'application/json; charset=utf-8', JSON.stringify(await searchIndex(s[1])));
  const req = route(u.pathname, u.searchParams);
  const res = req ? await respond(req) : { status: 404, html: renderError(LANGS.find((l) => u.pathname.startsWith(`/${l}/`)) ?? 'ru', 404) };
  return send(res.status, 'text/html; charset=utf-8', res.html);
}
createServer((q, r) => handle(q, r).catch((e) => { console.error(q.url, e); if (!r.headersSent) r.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }); r.end('Ошибка сервера'); }))
  .listen(+process.env.PORT || 5178, process.env.HOST || '127.0.0.1', function () { console.log(`http://localhost:${this.address().port}`); });

// автообновление: новости каждые 10 минут, все разделы раз в сутки (и при запуске, если прошло больше суток)
let busy = false;
const DAY = 24 * 3600e3;
const run = async () => {
  if (busy) return; busy = true;
  try { const full = Date.now() - state.at > DAY, r = await sync({ full }); if (full) console.log(`Проверено страниц: ${r.pages}, не открылись: ${r.broken.length}`); for (const l of LANGS) await searchIndex(l); } catch (e) { console.error('sync', e.message); } finally { busy = false; }
};
if (!process.argv.includes('--no-sync')) { setTimeout(run, 2000); setInterval(run, 10 * 60e3); }
