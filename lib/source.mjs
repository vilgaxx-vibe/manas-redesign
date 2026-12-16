// Получение страниц manas.edu.kg с кэшем на диске. Если старый сайт недоступен, отдаём последнюю копию.
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import zlib from 'node:zlib';
const gz = promisify(zlib.gzip), gunz = promisify(zlib.gunzip);

export const MAIN = 'manas.edu.kg';
export const LANGS = ['ru', 'kg', 'tr', 'en'];
// Поддомены на том же движке, которые показываем в новом дизайне: /ru/f/<код>
export const SUBS = ['mf', 'ilef', 'ef', 'iibf', 'fenf', 'gsf', 'ilhf', 'sporf', 'tf', 'turf', 'vetf', 'zf', 'ydyo', 'myo'];
/** На Vercel писать можно только во временную папку, а фоновая работа после ответа останавливается */
export const CLOUD = !!process.env.VERCEL;
const DIR = CLOUD ? pathToFileURL(`${tmpdir()}/manas-cache/`) : new URL('../data/cache/', import.meta.url);
const MIN = 60e3, HOUR = 60 * MIN;
const ttl = (url) => (/\/(ru|kg|tr|en)(\/(news|announce|event|manasinnewspapers|announcements\/all))?(\?|$)/.test(new URL(url).pathname) ? 9 * MIN : 12 * HOUR);

export const upstream = ({ lang, sub, path, page }) =>
  `https://${sub ? `${sub}.` : ''}${MAIN}/${lang}${path ? `/${path.split('/').map((s) => encodeURIComponent(s).replace(/%2B/g, '+')).join('/')}` : ''}${page > 1 ? `?page=${page}` : ''}`;

// не больше четырёх запросов к университету одновременно
let active = 0; const queue = [];
const slot = async () => { if (active >= (CLOUD ? 8 : 4)) await new Promise((r) => queue.push(r)); active++; };
const free = () => { active--; queue.shift()?.(); };
const inflight = new Map(), missing = new Map();
const file = (url) => new URL(`${createHash('sha1').update(url).digest('hex')}.gz`, DIR);

async function load(url) {
  await slot();
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20e3), headers: { 'user-agent': 'site-redesign-sync/1.0' } });
    const host = new URL(r.url).hostname.replace(/^www\./, '');
    if (r.status === 404 || r.status === 410 || !(host === MAIN || host.endsWith(`.${MAIN}`)) || !/html/.test(r.headers.get('content-type') ?? '')) { r.body?.cancel(); missing.set(url, Date.now()); return { status: 404 }; }
    if (!r.ok) { r.body?.cancel(); return { status: r.status }; }
    const html = await r.text(), rec = { url, at: Date.now(), html };
    await mkdir(DIR, { recursive: true });
    const f = file(url), tmp = new URL(`${f.href}.${process.pid}.tmp`);
    await writeFile(tmp, await gz(JSON.stringify(rec))); await rename(tmp, f);
    return { status: 200, ...rec };
  } catch (e) { return { status: 502, error: e.message }; } finally { free(); }
}
export const refresh = (url) => { if (!inflight.has(url)) inflight.set(url, load(url).finally(() => inflight.delete(url))); return inflight.get(url); };

/** Свежую копию отдаём сразу, устаревшую — тоже сразу, но обновляем в фоне. */
export async function get(url, { wait = CLOUD } = {}) {
  let rec = null;
  try { rec = JSON.parse(await gunz(await readFile(file(url)))); } catch {}
  if (rec) {
    const old = Date.now() - rec.at > ttl(url);
    if (old && wait) { const n = await refresh(url); if (n.status === 200) return n; }
    else if (old) refresh(url);
    return { status: 200, ...rec };
  }
  if (Date.now() - (missing.get(url) ?? 0) < 10 * MIN) return { status: 404 };
  return refresh(url);
}
