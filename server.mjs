// Новый сайт Манаса. npm start → http://localhost:5178
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { bundle } from './build.mjs';
import { searchIndex, state, LANGS } from './lib/site.mjs';
import { handle } from './lib/handler.mjs';
import { sync } from './scripts/sync.mjs';
const gz = promisify(gzip), PUB = new URL('./public/', import.meta.url), dev = process.argv.includes('--dev');
const T = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2' };
await bundle();

async function files(q, r) {
  const p = new URL(q.url, 'http://localhost').pathname;
  if (!/^\/((img|fonts)\/)?[\w-]+\.(js|css|webp|woff2)$/.test(p)) return handle(q, r);
  try {
    let body = await readFile(new URL(`.${p}`, PUB)); const type = T[extname(p)], zip = /gzip/.test(q.headers['accept-encoding'] ?? '') && /js|css/.test(extname(p)); if (zip) body = await gz(body);
    r.writeHead(200, { 'content-type': type, 'cache-control': dev ? 'no-store' : 'public, max-age=3600', 'x-content-type-options': 'nosniff', ...(zip ? { 'content-encoding': 'gzip', vary: 'accept-encoding' } : {}) }).end(q.method === 'HEAD' ? undefined : body);
  } catch { r.writeHead(404).end('Not found'); }
}
createServer(files).listen(+process.env.PORT || 5178, process.env.HOST || '127.0.0.1', function () { console.log(`http://localhost:${this.address().port}`); });

// автообновление: новости каждые 10 минут, все разделы раз в сутки (и при запуске, если прошло больше суток)
let busy = false;
const DAY = 24 * 3600e3;
const run = async () => {
  if (busy) return; busy = true;
  try { const full = Date.now() - state.at > DAY, r = await sync({ full }); if (full) console.log(`Проверено страниц: ${r.pages}, не открылись: ${r.broken.length}`); for (const l of LANGS) await searchIndex(l); } catch (e) { console.error('sync', e.message); } finally { busy = false; }
};
if (!process.argv.includes('--no-sync')) { setTimeout(run, 2000); setInterval(run, 10 * 60e3); }
