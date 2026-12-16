// Собирает ответ на любой адрес нового сайта.
import { get, upstream, LANGS, SUBS } from './source.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { parsePage, parseHome, parseFaculty, broken } from './parse.mjs';
import { renderHome, renderPage, renderError } from './render.mjs';
import { faculties, services, spots, ui } from '../src/data.js';

const homes = new Map();
export async function home(lang) {
  const r = await get(upstream({ lang }));
  if (r.status !== 200) return homes.get(lang)?.v ?? { menu: [], news: [], ann: [] };
  if (homes.get(lang)?.at !== r.at) homes.set(lang, { at: r.at, v: parseHome(r.html, lang) });
  return homes.get(lang).v;
}

/** Адрес → { lang, sub, path, page } или null */
export function route(pathname, query) {
  let p; try { p = decodeURIComponent(pathname); } catch { return null; }
  const m = p.match(/^\/(ru|kg|tr|en)(?:\/(.*?))?\/?$/); if (!m) return null;
  let path = m[2] ?? '', sub = ''; const f = path.match(/^f\/([a-z]+)(?:\/(.*))?$/);
  if (f) { if (!SUBS.includes(f[1])) return null; [, sub, path = ''] = f; }
  if (path.length > 160 || /[\x00-\x1f\\?#<>"]|\.\.|\/\//.test(path) || /^(admin|site|debug|gii)(\/|$)/i.test(path)) return null;
  const page = Math.min(500, Math.max(1, parseInt(query?.get('page') ?? '1', 10) || 1));
  return { lang: m[1], sub, path, page };
}
export async function model(req, opt) {
  const r = await get(upstream(req), opt); if (r.status !== 200) return r;
  return { status: 200, page: (req.sub && !req.path ? parseFaculty : parsePage)(r.html, req) };
}
export async function respond(req) {
  const h = await home(req.lang);
  if (!req.sub && !req.path) return { status: 200, html: renderHome(req.lang, h) };
  const r = await model(req); if (r.status !== 200) { const s = r.status === 404 ? 404 : 503; return { status: s, html: renderError(req.lang, s, h.menu) }; }
  if (!r.page.title && !r.page.text) return { status: 404, html: renderError(req.lang, 404, h.menu) };
  return { status: 200, html: renderPage(req, r.page, h.menu) };
}

// --- список недоступных страниц и время последней полной проверки ---
const STATE = new URL('../data/sync.json', import.meta.url);
export const state = { at: 0, broken: [] };
try { Object.assign(state, JSON.parse(await readFile(STATE, 'utf8'))); } catch { try { state.broken = JSON.parse(await readFile(new URL('../src/broken.json', import.meta.url), 'utf8')); } catch {} } // broken.json — список на день выпуска
state.broken.forEach((h) => broken.add(h));
export async function saveState(list) { Object.assign(state, { at: Date.now(), broken: list }); broken.clear(); list.forEach((h) => broken.add(h)); homes.clear(); cacheIdx.clear(); await writeFile(STATE, JSON.stringify(state, null, 1)); }

// --- поиск: сервисы, меню, разделы факультетов, новости ---
const cacheIdx = new Map();
export async function searchIndex(lang) {
  const c = cacheIdx.get(lang); if (c && Date.now() - c.at < 10 * 60e3) return c.v;
  const t = ui[lang], seen = new Set(), out = [], add = (label, u, where) => { const k = label.toLowerCase() + u; if (label && u && !seen.has(k)) { seen.add(k); out.push([label, u, where]); } };
  services.forEach((s) => add(s.name[lang], s.url(lang), t.svc.replace(/\?$/, '')));
  faculties.forEach((f) => add(t.facName(f.name[lang]), f.url(lang), t.fac));
  Object.values(spots).forEach((s) => add(s.name[lang], `/${lang}/${s.path}`, t.campus));
  (await home(lang)).menu.forEach((m) => m.groups.forEach((g) => g.links.forEach(([l, u]) => add(l, u, g.title || m.title))));
  const facs = Promise.all(SUBS.map((sub) => model({ lang, sub, path: '', page: 1 }).catch(() => ({}))));
  const lists = Promise.all(['news', 'announce'].map(async (path) => {
    const one = (page) => model({ lang, sub: '', path, page }).catch(() => ({})), first = await one(1);
    const rest = await Promise.all(Array.from({ length: Math.min(first.page?.last ?? 1, 10) - 1 }, (_, i) => one(i + 2)));
    return [path, [first, ...rest]];
  }));
  for (const r of await facs) r.page?.menu.forEach((m) => (m.links ?? [{ label: m.title, href: m.href }]).forEach((l) => add(l.label, l.href, r.page.brand)));
  for (const [path, pages] of await lists) pages.forEach((r) => r.page?.list.forEach((n) => add(n.title, n.href, `${path === 'news' ? t.news : t.ann}${n.date ? `, ${n.date.split('-').reverse().join('.')}` : ''}`)));
  cacheIdx.set(lang, { at: Date.now(), v: out }); return out;
}
export { LANGS, SUBS };
