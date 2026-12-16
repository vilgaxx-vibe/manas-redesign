// Обновляет копию содержимого. npm run sync — все разделы; npm run sync -- --all — вместе с полным архивом новостей.
import { pathToFileURL } from 'node:url';
import { get, upstream, LANGS, SUBS } from '../lib/source.mjs';
import { model, route, home, state, saveState } from '../lib/site.mjs';

export async function sync({ full = false, all = false, log = () => {} } = {}) {
  const quick = LANGS.flatMap((lang) => ['', 'news', 'announce', 'event'].map((path) => ({ lang, sub: '', path, page: 1 })));
  if (!full) { 
    let pages = 0;
    for (const r of quick) {
      const m = await model(r, { wait: true }); pages++;
      for (const n of m.page?.list ?? []) { const u = n.href.startsWith('/') && route(n.href); if (u) { await get(upstream(u)); pages++; } } // тексты новых статей
    }
    return { pages };
  }
  const seen = new Map(), broken = [], q = [];
  const back = new Map(), add = (href, from) => {
    if (!href?.startsWith('/')) return; const u = new URL(href, 'http://x'), r = route(u.pathname, u.searchParams); if (!r) return;
    if (!all && /^(news|activity)\/\d+$/.test(r.path) && !r.sub) return; if (!all && r.page > 10) return;
    const k = upstream(r); if (!seen.has(k)) { seen.set(k, from); back.set(k, href); q.push(r); }
  };
  LANGS.forEach((l) => { add(`/${l}`, ''); SUBS.forEach((s) => add(`/${l}/f/${s}`, '')); ['news', 'announce', 'event'].forEach((p) => add(`/${l}/${p}`, '')); });
  for (const l of LANGS) (await home(l)).menu.forEach((m) => m.groups.forEach((g) => g.links.forEach(([, h]) => add(h, `/${l}`))));
  state.broken.forEach((h) => add(h, 'прошлая проверка')); // вдруг страница снова работает
  let busy = 0;
  const worker = async () => {
    while (q.length || busy) {
      const r = q.shift(); if (!r) { await new Promise((s) => setTimeout(s, 50)); continue; }
      busy++; const url = upstream(r);
      try {
        const m = await model(r, { wait: true });
        if (m.status !== 200) broken.push([m.status, url, seen.get(url)]);
        else if (r.path || r.sub) {
          const p = m.page; [...p.menu.flatMap((x) => x.links ?? [x]), ...p.side, ...p.list, ...(p.dept ?? []), ...(p.ann ?? []), ...(all ? p.events ?? [] : []).map((e) => ({ href: e.u }))].forEach((x) => add(x.href, url));
          for (const h of p.text.matchAll(/href="(\/[^"#]+)/g)) add(h[1].replace(/&amp;/g, '&'), url);
          if (p.last > 1 && r.page === 1) for (let n = 2; n <= p.last; n++) add(`/${r.lang}${r.sub ? `/f/${r.sub}` : ''}/${r.path}?page=${n}`, url);
        }
      } catch (e) { broken.push([e.message, url, seen.get(url)]); } finally { busy--; }
      if (seen.size % 100 === 0) log(`${seen.size - q.length} / ${seen.size}`);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  // сеть могла моргнуть: каждую неудачу перепроверяем, и только повторная считается битой ссылкой
  const dead = []; for (const b of broken) { const r = await get(b[1]); if (r.status !== 200) dead.push(b); }
  // если не открылось слишком много, это сбой сайта, а не битые ссылки
  const outage = dead.length > seen.size * 0.2; if (!outage) await saveState(dead.map((b) => back.get(b[1])));
  return { pages: seen.size, outage, broken: dead, urls: [...seen.keys()] };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const t = Date.now(), r = await sync({ full: true, all: process.argv.includes('--all'), log: console.log });
  console.log(`Страниц: ${r.pages}, за ${Math.round((Date.now() - t) / 1000)} с. Не открылись: ${r.broken.length}`); r.broken.forEach((b) => console.log(b.join('  ')));
}
