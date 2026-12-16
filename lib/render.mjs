// Шаблоны страниц нового дизайна.
import { readFile } from 'node:fs/promises';
import { faculties, ui } from '../src/data.js';
import { CLOUD, LANGS, MAIN, upstream } from './source.mjs';
const src = (f) => readFile(new URL(`../src/${f}`, import.meta.url), 'utf8');
const [homeHtml, footHtml] = await Promise.all(['home.html', 'footer.html'].map(src));
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const LNAME = { ru: 'Русский', kg: 'Кыргызча', tr: 'Türkçe', en: 'English' };
const out = (u) => (u.startsWith('/') || u.startsWith('#') ? '' : ' target="_blank" rel="noopener"');
const a = (u, label, cls = '', more = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(u)}"${out(u)}${more}>${label}</a>`;
const day = (d) => (d ? `<time datetime="${d}">${d.split('-').reverse().join('.')}</time>` : '');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
const svg = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const BACK = svg('m14.5 5-7 7 7 7'), FWD = svg('m9.5 5 7 7-7 7'), X = svg('m6 6 12 12M18 6 6 18');

// подставляет переводы в разметку: data-t — текст, data-aria — подпись, data-path — ссылка
const fill = (html, t, lang) => html.replace(/(<[^>]*\sdata-t="(\w+)"[^>]*>)[^<]*/g, (_, tag, k) => tag + esc(t[k])).replace(/\sdata-t="\w+"/g, '')
  .replace(/\sdata-aria="(\w+)"/g, (_, k) => ` aria-label="${esc(t[k])}"`).replace(/data-path="([^"]+)" target="_blank" rel="noopener"/g, (_, p) => `href="/${lang}/${p}"`);

const groups = (m) => m.groups.map((g) => `<div class="mega-group">${g.title ? `<h3>${esc(g.title)}</h3>` : ''}<ul>${g.links.map(([l, u]) => `<li>${a(u, esc(l))}</li>`).join('')}</ul></div>`).join('');
const langs = (lang) => `<select>${LANGS.map((l) => `<option value="${l}"${l === lang ? ' selected' : ''}>${LNAME[l]}</option>`).join('')}</select>`;

export function shell({ lang, title, desc, main, data, script, menu = [], path = '', index = true }) {
  const t = ui[lang], full = title ? `${title} | ${t.title}` : t.title, why = `/${lang}/about_manas/why-manas`;
  const ms = menu.map((m, i) => ({ ...m, title: i ? m.title : t.about }));
  const foot = fill(footHtml, t, lang).replace(/<select><\/select>/g, langs(lang)).replace('<input id="q"', `<input id="q" placeholder="${esc(t.sPh)}"`)
    .replace('<div id="sheet-body"></div>', () => `<div id="sheet-body">${ms.map((m) => `<details><summary>${esc(m.title)}</summary>${groups(m)}</details>`).join('')}${a(why, esc(t.why), 'sheet-link')}</div>`);
  return `<!doctype html>
<html lang="${lang === 'kg' ? 'ky' : lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc || t.lead)}">
<meta property="og:title" content="${esc(title || t.title)}">
<meta property="og:description" content="${esc(desc || t.lead)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#cfe0ff">${index && !CLOUD ? '' : '\n<meta name="robots" content="noindex">'}
${index ? LANGS.map((l) => `<link rel="alternate" hreflang="${l === 'kg' ? 'ky' : l}" href="/${l}${path}">`).join('\n') : ''}
<link rel="icon" type="image/webp" href="/img/ornament.webp">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
${CLOUD ? `<p class="concept">${esc(t.foot)} <a href="https://${MAIN}/${lang}">${MAIN}</a></p>\n` : ''}<header class="top">
  <div class="bar">
    <a class="brand" href="/${lang}"><img src="https://${MAIN}/images/logo326.png" width="46" height="46" alt=""><span id="brand">${t.name.map((n) => `<span>${esc(n)}</span>`).join(' ')}</span></a>
    <nav id="nav" aria-label="${esc(t.menu)}">${ms.map((m, i) => `<button type="button" aria-expanded="false" aria-controls="mega-${i}">${esc(m.title)}</button>`).join('')}${a(why, esc(t.why))}</nav>
    <button class="round" type="button" data-search aria-label="${esc(t.search)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>
    <label class="lang"><span class="sr">${esc(t.lang)}</span>${langs(lang)}</label>
    <button class="round" id="burger" type="button" aria-label="${esc(t.menu)}">${svg('M4 8h16M4 16h10')}</button>
  </div>
  ${ms.map((m, i) => `<div class="mega" id="mega-${i}" hidden>${groups(m)}</div>`).join('')}
</header>
${main}
${foot}
<script>window.MANAS=${json({ lang, ...data })}</script>
<script src="/${script}.js" defer></script>
</body>
</html>`;
}

export const renderHome = (lang, home) => shell({ lang, menu: home.menu, main: fill(homeHtml, ui[lang], lang), data: { home: { news: home.news, ann: home.ann } }, script: 'home' });

// какая 3D-фигура подходит странице
const OBJ = [[/^gallery/, 'art'], [/^(news|manasinnewspapers)|newspaper|manas-in-web|bulletin|media$/, 'comm'], [/^announce|contact|bilgi/, 'mail'], [/^(event|activity)/, 'cal'], [/^clubs|\/clubs|council|leadership|rector|senate|board|president|\/hr|commission/, 'people'], [/librar/, 'books'], [/food|kanteen/, 'bowl'], [/health/, 'med'], [/sport|sks$|sosyal/, 'sport'], [/dormitory|yurt|lojman|security/, 'key'], [/glance/, 'chart'], [/\/it|video|tvmanas|radio|presentation/, 'screen'], [/iro|exchange|agreement|ankara/, 'globe'], [/kariyer|sks-ogem|pdrm|consulting/, 'tour'], [/admission|registration|points|prospective|faq|scholar/, 'pencil'], [/construct|yapi|satinalma|yerleske|schema|structure|shema/, 'eng'], [/sustain/, 'agri'], [/students|oidb/, 'cap'], [/history|docs|periodical|mission|values|accreditation|bap/, 'hum']];
export const objectFor = (sub, path) => (sub ? faculties.find((f) => f.sub === sub)?.icon ?? (sub === 'myo' ? 'eng' : 'comm') : OBJ.find(([r]) => r.test(path))?.[1] ?? 'ornament');

const pic = (src, w = 400, h = 270) => `<span class="pic${src ? '' : ' no-pic'}">${src ? `<img src="${esc(src)}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">` : ''}</span>`;
const tiles = (list) => `<ul class="tiles">${list.map((c) => `<li>${a(c.href, `${pic(c.img)}<b>${esc(c.title)}</b>${c.tag ? `<span class="tag">${esc(c.tag)}</span>` : ''}${day(c.date)}`)}</li>`).join('')}</ul>`;
const rows = (list) => `<ul class="anns">${list.map((c) => `<li>${a(c.href, `${day(c.date) || '<span></span>'}<span>${esc(c.title)}${c.tag ? `<small>${esc(c.tag)}</small>` : ''}</span>`)}</li>`).join('')}</ul>`;
const photos = (list, t) => (list.length ? `<section class="photos" aria-label="${esc(t.photos)}">${list.map((s, i) => `<a class="photo" href="${esc(s)}" aria-label="${esc(t.photo(i + 1))}"><img src="${esc(s)}" alt="" loading="lazy" decoding="async"></a>`).join('')}</section>
<dialog id="light" aria-label="${esc(t.photos)}"><img src="data:," alt=""><p id="light-n" role="status"></p><button class="round" type="button" data-go="-1" aria-label="${esc(t.prevPhoto)}">${BACK}</button><button class="round" type="button" data-go="1" aria-label="${esc(t.nextPhoto)}">${FWD}</button><button class="round" type="button" data-close aria-label="${esc(t.close)}">${X}</button></dialog>` : '');
/** Длинный текст: начало видно сразу, остальное раскрывается */
const split = (html, t) => { let i = html.indexOf('</p>'); while (i >= 0 && i < 420) { const n = html.indexOf('</p>', i + 4); if (n < 0) break; i = n; } const a1 = i < 0 ? html : html.slice(0, i + 4), b1 = i < 0 ? '' : html.slice(i + 4).trim(); return `<div class="prose">${a1}</div>${b1.length > 40 ? `<details class="long"><summary>${esc(t.more)}</summary><div class="prose">${b1}</div></details>` : ''}`; };
const same = (h, u) => h.split(/[?#]/)[0] === u;

export function renderPage(req, p, menu) {
  const { lang, sub, path } = req, t = ui[lang], base = `/${lang}${sub ? `/f/${sub}` : ''}`, url = `${base}${path ? `/${path.split('/').map((s) => encodeURIComponent(s).replace(/%2B/g, '+')).join('/')}` : ''}`, obj = objectFor(sub, path);
  // заголовок остался без перевода — берём название из меню
  if (/^(ru|kg)$/.test(lang) && !/[а-яё]/i.test(p.title)) { const l = menu.flatMap((m) => m.groups.flatMap((g) => g.links)).find(([x, u]) => u === url && /[а-яё]/i.test(x)); if (l) p.title = l[0]; }
  const listing = /^(announce|announcements\/all)$/.test(path), news = /(^|\/)news\/\d+$/.test(path);
  const crumbs = [[t.home, `/${lang}`]]; if (sub && path) crumbs.push([p.brand || sub, base]); if (p.parent) crumbs.push([p.parent.label, p.parent.href]); if (!sub && news) crumbs.push([t.news, `/${lang}/news`]); if (/^clubs\//.test(path)) crumbs.push([{ ru: 'Клубы', kg: 'Клубдар', tr: 'Kulüpler', en: 'Clubs' }[lang], `/${lang}/students/clubs`]); if (/^gallery\//.test(path)) crumbs.push([t.photos, `/${lang}/gallery`]); if (/^activity\//.test(path)) crumbs.push([{ ru: 'Мероприятия', kg: 'Иш-чаралар', tr: 'Etkinlikler', en: 'Events' }[lang], `/${lang}/event`]);
  const side = p.side.length > 1 ? `<nav class="side" aria-label="${esc(t.section)}"><h2>${esc(t.section)}</h2><ul>${p.side.map((l) => `<li>${a(l.href, esc(l.label), '', same(l.href, url) ? ' aria-current="page"' : '')}</li>`).join('')}</ul></nav>` : '';
  const fac = p.menu.length ? `<nav class="facnav wrap" aria-label="${esc(t.fMenu)}"><ul>${p.menu.map((m) => `<li>${m.href ? a(m.href, esc(m.title), 'chiplink', same(m.href, url) ? ' aria-current="page"' : '') : `<details name="fac"><summary class="chiplink">${esc(m.title)}</summary><ul>${m.links.map((l) => `<li>${a(l.href, esc(l.label), '', same(l.href, url) ? ' aria-current="page"' : '')}</li>`).join('')}</ul></details>`}</li>`).join('')}</ul></nav>` : '';
  const pager = p.last > 1 ? `<nav class="pager" aria-label="${esc(t.pageOf(p.page, p.last))}">${p.page > 1 ? a(p.page === 2 ? url : `${url}?page=${p.page - 1}`, esc(t.pPrev), 'btn btn-line') : ''}<span>${esc(t.pageOf(p.page, p.last))}</span>${p.page < p.last ? a(`${url}?page=${p.page + 1}`, esc(t.pNext), 'btn btn-line') : ''}</nav>` : '';
  let main = '';
  if (p.home) {
    main = `${p.facts.length ? `<ul class="facts">${p.facts.map((f) => `<li><b>${esc(f.n)}</b> ${esc(f.l)}</li>`).join('')}</ul>` : ''}
${p.greet ? `<section class="greet">${p.greet.photo ? pic(p.greet.photo, 420, 480) : ''}<div><h2>${esc(p.greet.title)}</h2>${split(p.greet.html, t)}${p.greet.who ? `<p class="who">${esc(p.greet.who)}</p>` : ''}</div></section>` : ''}
${p.list.length ? `<section><h2>${esc(t.facEvents)}</h2>${tiles(p.list)}</section>` : ''}
${p.ann.length ? `<section><h2>${esc(t.ann)}</h2>${rows(p.ann)}${a(`${base}/announcements/all`, esc(t.allList), 'btn btn-line')}</section>` : ''}
${photos(p.gallery, t)}`;
  } else if (p.events) {
    main = `<div class="cal"><section class="cal-box" aria-labelledby="cal-title"><div class="cal-head"><button class="round" type="button" data-month="-1" aria-label="${esc(t.mPrev)}">${BACK}</button><h2 id="cal-title" aria-live="polite"></h2><button class="round" type="button" data-month="1" aria-label="${esc(t.mNext)}">${FWD}</button></div><div id="cal-week" aria-hidden="true"></div><div id="cal-days"></div><button class="btn btn-navy" type="button" data-month="0">${esc(t.today)}</button></section><section aria-label="${esc(t.upcoming)}"><ul id="cal-list"></ul></section></div>`;
  } else {
    const bodyHtml = `${p.banner ? `<img class="banner" src="${esc(p.banner)}" alt="">` : ''}${p.text ? `<div class="prose">${p.text}</div>` : ''}${p.list.length ? (listing ? rows(p.list) : tiles(p.list)) : ''}${p.dept.length ? `<section class="dept"><h2>${esc(t.news)}</h2>${rows(p.dept)}</section>` : ''}${photos(p.gallery, t)}${pager}`;
    const empty = !p.text && !p.list.length && !p.dept.length && !p.gallery.length ? `<p class="none">${esc(t.empty)}</p>` : '';
    main = `<div class="cols${side ? '' : ' solo'}${p.list.length || (!p.text && p.gallery.length) ? ' wide' : ''}">${side}<div class="col">${bodyHtml}${empty}</div></div>`;
  }
  const plain = p.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
  return shell({
    lang, title: p.parent ? `${p.title}, ${p.parent.label}` : p.title, desc: plain, menu, path: url.slice(3), script: 'page', data: { obj, ...(p.events ? { events: p.events } : {}) },
    main: `<main id="main" tabindex="-1" class="inner">
<section class="phead"><div class="phead-text"><nav class="crumbs" aria-label="${esc(t.home)}"><ol>${crumbs.map(([l, u]) => `<li>${a(u, esc(l))}</li>`).join('')}</ol></nav><h1${p.title.length > 60 ? ' class="long-title"' : ''}>${esc(p.title)}</h1>${day(p.date)}</div>
<div class="stage" data-stage><img class="poster" src="/img/${obj}.webp" width="240" height="240" alt=""><canvas id="c-obj" aria-hidden="true"></canvas></div></section>
${fac}<div class="wrap inner-body">${main}<p class="origin">${a(upstream(req), esc(t.source))}</p></div></main>`
  });
}

export function renderError(lang, status, menu = []) {
  const t = ui[lang], nf = status === 404;
  return shell({ lang, title: nf ? t.nf : t.down, menu, index: false, script: 'page', data: { obj: 'ornament' }, main: `<main id="main" tabindex="-1" class="inner"><section class="phead tall"><div class="phead-text"><h1>${esc(nf ? t.nf : t.down)}</h1><p>${esc(nf ? t.nfText : t.downText)}</p><div class="row">${a(`/${lang}`, esc(t.toHome), 'btn btn-red')}<button class="btn btn-white" type="button" data-search>${esc(t.search)}</button></div></div><div class="stage" data-stage><img class="poster" src="/img/ornament.webp" width="760" height="760" alt=""><canvas id="c-obj" aria-hidden="true"></canvas></div></section></main>` });
}
