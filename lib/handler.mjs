// Ответ на запрос: общий для своего сервера (server.mjs) и Vercel (api/index.mjs)
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { route, respond, searchIndex, LANGS } from './site.mjs';
import { renderError } from './render.mjs';
import { CLOUD } from './source.mjs';
const gz = promisify(gzip);

// На Vercel готовые страницы хранит его сеть: отдаёт сразу, а обновляет в фоне. Новости — 10 минут, остальное — 6 часов.
const edge = (fresh) => `public, max-age=0, s-maxage=${fresh}, stale-while-revalidate=604800`;
const NEWS = /^(news|announce|event|announcements\/all)?$/;

async function answer(q, r) {
  const u = new URL(q.url, 'http://localhost');
  const send = async (status, type, body, cache = 'no-cache') => {
    const zip = !CLOUD && /gzip/.test(q.headers['accept-encoding'] ?? ''); if (zip) body = await gz(body);
    r.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': cache, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', ...(CLOUD ? { 'x-robots-tag': 'noindex' } : {}), ...(zip ? { 'content-encoding': 'gzip', vary: 'accept-encoding' } : {}) });
    r.end(q.method === 'HEAD' ? undefined : body);
  };
  if (!['GET', 'HEAD'].includes(q.method)) return send(405, 'text/plain', 'Method not allowed');
  if (u.pathname === '/') { r.writeHead(302, { location: '/ru' }).end(); return; }
  const s = u.pathname.match(/^\/(ru|kg|tr|en)\/search\.json$/);
  if (s) return send(200, 'application/json', JSON.stringify(await searchIndex(s[1])), CLOUD ? edge(3600) : undefined);
  const req = route(u.pathname, u.searchParams);
  const res = req ? await respond(req) : { status: 404, html: renderError(LANGS.find((l) => u.pathname.startsWith(`/${l}/`)) ?? 'ru', 404) };
  return send(res.status, 'text/html', res.html, CLOUD && res.status === 200 ? edge(NEWS.test(req.path) ? 600 : 21600) : undefined);
}
export const handle = (q, r) => answer(q, r).catch((e) => { console.error(q.url, e); if (!r.headersSent) r.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }); r.end('Ошибка сервера'); });
