// Превращает страницу старого сайта в чистые данные: заголовок, текст, карточки, галерея, меню раздела.
import * as cheerio from 'cheerio';
import sanitize from 'sanitize-html';
import { MAIN, SUBS } from './source.mjs';

const FILE = /\.(pdf|docx?|xlsx?|pptx?|zip|rar|jpe?g|jfif|png|gif|webp|svg|mp4|mp3)$/i;
/** Адреса, которые на старом сайте не открываются: ссылку убираем, текст оставляем. Список обновляет sync. */
export const broken = new Set();
export const clean = (s) => (s ?? '').replace(/[\s ​]+/g, ' ').trim();

/** Ссылка старого сайта → адрес в новом. Файлы и чужие сайты остаются как есть. */
export function localize(raw, { sub = '', lang, path = '' }) {
  let h = (raw ?? '').trim(); const doi = h.match(/^(?:https?:\/\/)?(?:dx\.|www\.)?(?:doi(?:\.org)?)?[\s:/]*(10\.\d{4,}\/\S+)$/i);
  // ссылки, введённые на старом сайте с ошибкой: DOI, почта и адреса без https://
  if (doi) h = `https://doi.org/${doi[1]}`; else if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(h)) h = `mailto:${h}`; else if (/^([\w-]+\.)+(com|org|net|edu|info|kg|ru|tr|uz|kz|uk|de|eu|io)(\/|$)/i.test(h)) h = `https://${h}`; else if (/^\/?wos\//.test(h)) h = `https://www.webofscience.com/${h.replace(/^\//, '')}`;
  else if (/^[-\d.]*$/.test(h) || (!/^(https?:|mailto:|tel:|[/#])/i.test(h) && /[\s№]/.test(h) && !/\.\w{3,4}$/.test(h))) return null;
  if (!h || /^(javascript|data|vbscript):/i.test(h)) return null;
  if (h.startsWith('#')) return h.length > 1 ? h : null;
  if (/^tel:/i.test(h)) { const n = h.slice(4).replace(/[^\d+]/g, ''); return n ? `tel:${n}` : null; }
  if (/^mailto:/i.test(h)) return /@/.test(h) ? `mailto:${h.slice(7).trim()}` : null;
  let u; try { u = new URL(h, `https://${sub ? `${sub}.` : ''}${MAIN}/${lang}/${path}`); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.replace(/^www\./, ''), own = host === MAIN ? '' : SUBS.find((s) => host === `${s}.${MAIN}`);
  if (own === undefined) return u.href;
  let p; try { p = decodeURIComponent(u.pathname); } catch { p = u.pathname; }
  if (FILE.test(p) || /^\/(uploads?|images|img|docs|assets)\//.test(p)) { u.protocol = 'https:'; return u.href; }
  const m = p.match(/^\/(ru|kg|tr|en)(?=\/|$)/), l = m ? m[1] : lang;
  p = p.slice(m ? 3 : 0).replace(/^\/+|\/+$/g, '').replace(/^index\.php$/, '').trim();
  if (/^School.Of.Vocational.Education/i.test(p)) return `/${l}/f/myo`; // на старом сайте здесь 404
  const page = u.searchParams.get('page');
  return `/${l}${own ? `/f/${own}` : ''}${p ? `/${p.split('/').map((s) => encodeURIComponent(s).replace(/%2B/g, '+')).join('/')}` : ''}${/^\d+$/.test(page ?? '') && +page > 1 ? `?page=${page}` : ''}${u.hash.length > 1 ? u.hash : ''}`;
}
const picture = (raw, ctx) => { const s = String(raw || '').trim(); if (!s || /no-image|\/logo(326)?\.(png|jpg)|\/img\/(tr|kg|usa|russia)/.test(s) || /^data:/.test(s)) return null; try { const u = new URL(s, `https://${ctx.sub ? `${ctx.sub}.` : ''}${MAIN}/`); if (!/^https?:$/.test(u.protocol)) return null; if (u.hostname.endsWith(MAIN)) u.protocol = 'https:'; return u.href; } catch { return null; } };

const MONTHS = [/^(янв|jan|oca|yan)/i, /^(фев|feb|şub)/i, /^(мар|mar)/i, /^(апр|apr|nis)/i, /^(ма[йя]|may)/i, /^(июн|jun|haz)/i, /^(июл|jul|tem)/i, /^(авг|aug|ağu)/i, /^(сен|sep|eyl)/i, /^(окт|oct|eki)/i, /^(ноя|nov|kas)/i, /^(дек|dec|ara)/i];
export function date(s) {
  s = clean(s); let m;
  if ((m = s.match(/(\d{4})-(\d\d)-(\d\d)/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = s.match(/(\d\d)\.(\d\d)\.?\s*(\d{4})/))) return `${m[3]}-${m[2]}-${m[1]}`;
  const p2 = (n) => String(n).padStart(2, '0');
  if ((m = s.match(/(\d{1,2})\s+(\p{L}+)\.?,?\s+(\d{4})/u)) || ((m = s.match(/(\p{L}+)\.?\s+(\d{1,2}),?\s+(\d{4})/u)) && (m = [0, m[2], m[1], m[3]]))) { const i = MONTHS.findIndex((x) => x.test(m[2])); if (i >= 0) return `${m[3]}-${p2(i + 1)}-${p2(m[1])}`; }
  return '';
}

/** Карточки новостей, объявлений, клубов и альбомов во всех вариантах вёрстки старого сайта. */
function cards($, root, ctx) {
  const out = [], seen = new Set();
  const add = (c) => { c.title = clean(c.title); if (!c.title || !c.href || seen.has(c.href)) return; seen.add(c.href); out.push(c); };
  $(root).find('article, .blog-item, a.announcement-item, .event-poster, .gallery-container, .color-box-wrapper, a:has(> .card)').each((_, e) => {
    const b = $(e), heads = b.find('h6, h5, h3, h2, a.h4').filter((_, x) => clean($(x).text()));
    const a = b.is('a') ? b : b.find('h6 a, h2 a, a.h4').first().length ? b.find('h6 a, h2 a, a.h4').first() : b.find('a[href]').first();
    const titleEl = b.is('.color-box-wrapper') || a.is('h6 a, h2 a, a.h4') ? a : heads.first();
    const img = b.find('img').attr('src') ?? (b.is('.color-box-wrapper') ? b.next().find('img').attr('src') : null);
    const lead = clean(b.find('.post-news-body p').text());
    const stamp = b.is('a') && !titleEl.length ? clean(b.text()).match(/^(\d\d)\s+(\d\d)\/(\d{4})\s+(.+)$/) : null;
    if (stamp) return add({ title: stamp[4], href: localize(b.attr('href'), ctx), img: null, date: `${stamp[3]}-${stamp[2]}-${stamp[1]}`, tag: '', lead: '', kind: 'ann' });
    add({ title: titleEl.length ? titleEl.text() : a.text(), href: localize(a.attr('href'), ctx), img: picture(img, ctx), date: date(b.find('.post-news-meta, .date-box, .post-category, .small, small.text-muted').first().text() || b.text().match(/\d{4}-\d\d-\d\d/)?.[0]), tag: b.is('article') && heads.length > 1 && !$(heads[0]).find('a').length ? clean($(heads[0]).text()) : '', lead: lead.slice(0, 240), kind: b.is('.announcement-item') ? 'ann' : b.is('.event-poster') ? 'event' : 'news' });
  });
  return out;
}

const BLOCK = 'p,div,ul,ol,table,h1,h2,h3,h4,h5,h6,blockquote,figure,section,iframe,details';
function body($, root, ctx, title) {
  const r = $(root);
  r.find('script,style,noscript,form,button,input,select,.blueback,.snackbars,#fb-root,.scroll-top,.owl-carousel,.sidebar,aside,.luxury-nav-wrapper,.pagination,.list-inline,.breadcrumb,i,.icon,.avatar-placeholder').each((_, e) => { const x = $(e); if (e.tagName === 'i' && clean(x.text())) return; x.remove(); });
  // невидимый на старом сайте белый текст не показываем
  r.find('[style]').filter((_, e) => /(^|;)\s*color:\s*(#f{3}(f{3})?|white)\b/i.test($(e).attr('style')) && !$(e).closest('[style*="background"]').length).remove();
  // карточки людей
  r.find('.staff-card').each((_, e) => {
    const x = $(e), name = clean(x.find('.staff-name').text()), src = picture(x.find('.staff-photo').attr('src'), ctx), n = $('<figure class="person"></figure>'), cap = $('<figcaption></figcaption>').append($('<b></b>').text(name));
    if (src) n.append($('<img>').attr({ src, alt: name }));
    x.find('.staff-duty br').replaceWith('\n'); x.find('.staff-duty').text().split('\n').map(clean).filter(Boolean).forEach((d) => cap.append($('<span></span>').text(d)));
    x.find('.staff-contact-item').each((_, c) => { const l = $(c).find('a[href]').first(), h = l.attr('href'); if (h) cap.append($('<a></a>').attr('href', h).text(/^mailto:/i.test(h) ? h.slice(7) : clean(l.text()))); else if (clean($(c).text())) cap.append($('<span></span>').text(clean($(c).text()))); });
    const extra = x.clone(); extra.find('.staff-name,.staff-duty,.staff-contact-list,.staff-photo-wrap,svg').remove(); if (clean(extra.text())) cap.append($('<span></span>').text(clean(extra.text())));
    n.append(cap); x.replaceWith(n);
  });
  r.find('.member, .admin-card').each((_, e) => {
    const x = $(e), src = picture(x.find('img').attr('src'), ctx), name = clean(x.find('h4,h5').first().text()), rest = x.find('p, span.badge, small').toArray().map((p) => clean($(p).text())).filter((s, i, a) => s && s !== name && a.indexOf(s) === i);
    const links = x.find('a[href^="mailto:"], a[href^="tel:"]').toArray().map((a) => $.html(a)).join(' ');
    const n = $('<figure class="person"></figure>'); if (src) n.append($('<img>').attr({ src, alt: name }));
    const cap = $('<figcaption></figcaption>').append($('<b></b>').text(name)); rest.filter((s) => !links.includes(s)).forEach((s) => cap.append($('<span></span>').text(s))); cap.append(links); n.append(cap); x.replaceWith(n);
  });
  r.find('table').each((_, t) => { const x = $(t), cells = x.find('td,th'); if (cells.length === 1) x.replaceWith(cells.html() ?? ''); else if (x.attr('border') === '0' && x.find('img').length) x.addClass('plain'); });
  r.find('h1').each((_, e) => { e.tagName = 'h2'; }); r.find('h4,h5,h6').each((_, e) => { e.tagName = 'h3'; });
  r.find('div, section, main').toArray().reverse().forEach((e) => { const x = $(e); if (!x.find(BLOCK).length && clean(x.text())) e.tagName = 'p'; });
  r.find('a').each((_, e) => { const x = $(e), h = localize(x.attr('href'), ctx); if (h && !broken.has(h)) { x.attr('href', h); if (!/^[#/]|^(tel|mailto):/.test(h)) x.attr({ target: '_blank', rel: 'noopener' }); if (/\.(pdf|docx?|xlsx?|pptx?|zip|rar)($|\?)/i.test(h)) x.addClass('doc'); } else x.removeAttr('href'); if (!clean(x.text()) && !x.find('img').length) x.remove(); });
  r.find('img').each((_, e) => { const x = $(e), s = picture(x.attr('src'), ctx); s ? x.attr({ src: s, loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' }) : x.remove(); });
  // «жирный абзац» — это подзаголовок
  r.find('p').each((_, e) => { const x = $(e), t = clean(x.text()), s = clean(x.find('strong,b').toArray().filter((b) => !$(b).parents('strong,b').length).map((b) => $(b).text()).join('')); if (t && t.replace(/\s/g, '') === s.replace(/\s/g, '') && t.length < 110 && !x.find('a,img,br').length && !x.closest('table,li,figure').length) { e.tagName = 'h3'; x.text(t.replace(/:$/, '')); } });
  r.find('h2,h3').filter((_, e) => { const t = clean($(e).text()).toLowerCase(); return !t || t === title.toLowerCase(); }).remove();
  // пустые обёртки убираем до очистки
  r.find('p,li,h2,h3,strong,b,em,ul,ol,blockquote,figure,span').toArray().reverse().forEach((e) => { const x = $(e); if (!clean(x.text()) && !x.find('img,iframe').length) x.remove(); });
  let html = sanitize(r.html() ?? '', {
    allowedTags: ['h2', 'h3', 'p', 'ul', 'ol', 'li', 'a', 'strong', 'b', 'em', 'br', 'sup', 'sub', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'iframe', 'blockquote', 'figure', 'figcaption', 'span'],
    allowedAttributes: { a: ['href', 'target', 'rel', 'class'], img: ['src', 'alt', 'loading', 'decoding', 'referrerpolicy'], iframe: ['src', 'title', 'loading', 'allowfullscreen'], td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan', 'scope'], table: ['class'], figure: ['class'], '*': ['id'] },
    allowedClasses: { a: ['doc'], table: ['plain'], figure: ['person'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'], allowProtocolRelative: false,
    allowedIframeHostnames: ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com', 'www.openstreetmap.org', 'www.google.com'],
    transformTags: { iframe: (tag, at) => ({ tagName: 'iframe', attribs: { src: at.src ?? '', title: at.title || title, loading: 'lazy', allowfullscreen: '' } }) },
exclusiveFilter: (f) => f.tag === 'iframe' && !f.attribs.src
  });
  return html.replace(/\s+/g, ' ').trim().replace(/(<br \/>\s*){2,}/g, '<br />').replace(/<p>\s*<br \/>\s*/g, '<p>').replace(/<table/g, '<div class="table"><table').replace(/<\/table>/g, '</table></div>').replace(/(?:<figure class="person">[\s\S]*?<\/figure>\s*)+/g, (m) => `<div class="people-grid">${m}</div>`).trim();
}

const links = ($, sel, ctx) => { const seen = new Set(); return $(sel).toArray().map((a) => ({ label: clean($(a).text()), href: localize($(a).attr('href'), ctx) })).filter((l) => l.label && l.href && !broken.has(l.href) && !seen.has(l.href) && seen.add(l.href)); };

/** Меню сайта факультета */
function subMenu($, ctx) {
  const nav = $('.navbar .navbar-nav, #navmenu > ul').first(), out = [];
  nav.children('li').each((_, li) => {
    const a = $(li).children('a').first(), kids = links($, $(li).find('ul a'), ctx).filter((l) => !/^\/(ru|kg|tr|en)\/(students|page)\//.test(l.href));
    if ($(li).find('img').length) return; // переключатель языка
    const own = kids.filter((k) => k.href.startsWith(`/${ctx.lang}/f/`) || !k.href.startsWith('/'));
    if (own.length && own.some((k) => k.href.startsWith('/'))) out.push({ title: clean(a.text()), links: own });
    else if (!kids.length) { const h = localize(a.attr('href'), ctx); if (h && h !== `/${ctx.lang}/f/${ctx.sub}` && clean(a.text())) out.push({ title: clean(a.text()), href: h }); }
  });
  return out;
}

export function parsePage(html, ctx) {
  const $ = cheerio.load(html.replace(/<!--[\s\S]*?-->/g, '').replace(/инностранн/g, 'иностранн'));
  const menu = ctx.sub ? subMenu($, ctx) : [];
  const brand = ctx.sub ? clean($('.brand-fac').first().text() || $('.logo h1').text()).replace('инностранных', 'иностранных') : '';
  const ev = !ctx.sub && ctx.path === 'event' ? events(html, ctx) : null;
  $('script,style,header,footer,.topbar,.navbar,nav:not([aria-label]),.footer').remove();
  const here0 = `/${ctx.lang}${ctx.sub ? `/f/${ctx.sub}` : ''}/${ctx.path}`;
  $('.luxury-nav a.active').filter((_, e) => /[<?$]/.test($(e).attr('href') ?? '')).attr('href', `/${ctx.path}`); // у открытой вкладки на старом сайте испорчена ссылка
  const tabs = $('.luxury-nav a').length > 0;
  const side = links($, '.sidebar__nav a, .list-group a, .luxury-nav a', ctx);
  let title = clean($('.breadcrumb-classic h1').first().text() || $('.bg-breadcrumb h4').first().text() || $('.section-title h2, h1, h2').first().text());
  if (/announcements\/all$/.test(ctx.path)) title = clean($('.breadcrumb li').last().text()) || title;
  if (!title) { title = [...menu.flatMap((m) => m.links ?? [{ label: m.title, href: m.href }]), ...side].find((l) => l.href === here0)?.label ?? ''; }
  const isArticle = /(^|\/)(news|activity|publication)\/\d+$/.test(ctx.path);
  $('.breadcrumb-classic, .bg-breadcrumb').remove();
  const last = Math.max(1, ...$('.pagination a').toArray().map((a) => +(new URL($(a).attr('href') ?? '', 'https://x/').searchParams.get('page') ?? 1) || 1));
  const gallery = [...new Set($('a.thumbnail-default, a[data-lightgallery], .thumbnail-classic-img-wrap img, a[data-lightbox]').toArray().map((e) => picture($(e).attr('href') && !/^#/.test($(e).attr('href')) ? $(e).attr('href') : $(e).attr('src') ?? $(e).find('img').attr('src'), ctx)).filter((s) => s && FILE.test(new URL(s).pathname)))];
  $('a.thumbnail-default, a[data-lightgallery], .isotope, a[data-lightbox]').remove();
  // новости кафедры в боковой колонке
  const dept = $('.col-lg-4 .card-body h6 a').toArray().map((e) => { const w = clean($(e).closest('h6').nextAll('.small').first().text()).split('·'); return { title: clean($(e).text()), href: localize($(e).attr('href'), ctx), img: null, date: date(w[0]), tag: clean(w[1]), lead: '', kind: 'ann' }; }).filter((n) => n.title && n.href && !broken.has(n.href));
  if (dept.length) $('.col-lg-4').filter((_, e) => $(e).find('.card-body h6 a').length).remove();
  let list = [], root = 'body', when = '';
  if (isArticle) {
    root = $('article.article').first().length ? $('article.article').first() : $('.col-md-8').first().length ? $('.col-md-8').first() : $('.col-md-6').length > 1 ? $('.col-md-6').eq(1) : $('body');
    const h = root.find('h2, h1').first(); if (clean(h.text())) { title = clean(h.text()); h.remove(); }
    const iso = root.text().match(/\d{4}-\d\d-\d\d/); when = iso?.[0] ?? '';
    root.find('.post-news-meta, .meta-top').remove(); root.find('p').filter((_, p) => /^\d{4}-\d\d-\d\d$/.test(clean($(p).text()))).remove();
  } else {
    let main = $('.content-area, .note-block, .col-lg-9').first();
    // на части страниц такой блок — лишь одна из вкладок: тогда берём всю колонку
    const rest = $('body').clone(); rest.find('.sidebar, aside, .luxury-nav-wrapper, form, .breadcrumb').remove();
    if (main.length && clean(main.text()).length < clean(rest.text()).length * 0.5) main = $();
    list = main.length ? [] : cards($, 'body', ctx);
    if (main.length) { root = main; list = cards($, main, ctx); }
    if (list.length) $('article, .blog-item, a.announcement-item, .event-poster, .gallery-container, .color-box-wrapper, .color-box-wrapper + .mb-4, a:has(> .card)').remove();
  }
  const rootEl = typeof root === 'string' ? $(root) : root;
  const banner = !isArticle && rootEl.children('img').first().attr('src'); if (banner) rootEl.children('img').first().remove();
  let text = ev ? '' : body($, rootEl, ctx, title), hero = picture(banner, ctx);
  if (isArticle) { const m = text.match(/^(?:<p>)?<img [^>]*src="([^"]+)"[^>]*\/>(?:<\/p>)?/); if (m) { hero = m[1].replace(/&amp;/g, '&'); text = text.slice(m[0].length); } }
  if (/^activity\//.test(ctx.path)) text = text.replace(/(\d{4})-(\d\d)-(\d\d)/g, '$3.$2.$1').replace(/(\d\d\.\d\d\.\d{4})\s*[—–-]\s*\1/g, '$1');
  if (/(^|\/)faq$/.test(ctx.path)) text = faq(text);
  if (!title) { const h = text.match(/<h[23]>([\s\S]*?)<\/h[23]>/); if (h) { title = clean(cheerio.load(h[1]).text()); text = text.replace(h[0], ''); } else title = brand; }
  // вкладка кафедры: «Сотрудники», а название кафедры уходит в путь
  let parent = null; const tab = tabs ? side.findIndex((l) => l.href === here0) : -1; if (tab > 0) { parent = { label: title, href: side[0].href }; title = side[tab].label; }
  return { parent, title, brand, menu, side, list, dept, gallery: gallery.filter((g) => g !== hero), text, banner: hero, date: when, page: ctx.page || 1, last, events: ev, article: isArticle };
}

/** Вопросы и ответы → раскрывающиеся блоки */
function faq(html) {
  const parts = html.replace(/<\/?p>/g, '<br />').split(/<(?:strong|h3)>([\s\S]*?\?[\s\S]{0,60}?)<\/(?:strong|h3)>/); if (parts.length < 5) return html;
  const bal = (s) => sanitize(s.replace(/^(\s|<br \/>)+|(\s|<br \/>)+$/g, ''), { allowedTags: ['br', 'a', 'strong', 'em', 'ul', 'ol', 'li', 'h3'], allowedAttributes: { a: ['href', 'target', 'rel', 'class'] } });
  let out = clean(parts[0].replace(/<[^>]+>/g, '')) ? `<p>${bal(parts[0])}</p>` : '';
  for (let i = 1; i < parts.length; i += 2) out += `<details class="qa"><summary>${sanitize(parts[i], { allowedTags: [], allowedAttributes: {} })}</summary><div>${bal(parts[i + 1])}</div></details>`;
  return out;
}

function events(html, ctx) {
  const i = html.indexOf('"events":['); if (i < 0) return [];
  let d = 0, q = false, j = i + 9; const s = j;
  for (; j < html.length; j++) { const c = html[j]; if (q) { if (c === '\\') j++; else if (c === '"') q = false; } else if (c === '"') q = true; else if (c === '[') d++; else if (c === ']' && !--d) break; }
  try { return JSON.parse(html.slice(s, j + 1)).map((e) => ({ t: clean(e.title), d: String(e.start).slice(0, 10), e: e.end ? String(e.end).slice(0, 10) : '', u: localize(e.url, ctx) })).filter((e) => e.t && /^\d{4}-\d\d-\d\d$/.test(e.d)); } catch { return []; }
}

/** Главная старого сайта: меню, новости, объявления */
export function parseHome(html, lang) {
  const ctx = { lang, sub: '' }, $ = cheerio.load(html.replace(/<!--[\s\S]*?-->/g, '')), menu = [];
  $('.rd-navbar-nav').first().children('li').each((_, li) => {
    const a = $(li).children('a').first(), m = $(li).children('.rd-navbar-megamenu');
    if (!m.length) return;
    const groups = []; let g = null;
    m.find('h6, a').each((_, e) => {
      if (e.tagName === 'h6') { if (!$(e).find('a').length) groups.push(g = { title: clean($(e).text()), links: [] }); return; }
      const h = localize($(e).attr('href'), ctx), label = clean($(e).text()).replace('инностранных', 'иностранных');
      if (!h || !label || broken.has(h) || /exams\.manas\.edu\.kg\/index\.php\//.test(h)) return; // эти страницы на старом сайте отвечают 404
      if (!g) groups.push(g = { title: '', links: [] }); g.links.push([label, h]);
    });
    menu.push({ title: clean(a.text()), groups: groups.filter((x) => x.links.length) });
  });
  const all = cards($, 'body', ctx).filter((c) => /\/news\/\d+$/.test(c.href)), leads = {};
  $('article.post-news').each((_, e) => { const h = localize($(e).find('h6 a').attr('href'), ctx); leads[h] = clean($(e).find('.post-news-body').clone().find('h6,.post-news-meta').remove().end().text()); });
  const pub = all.filter((c) => +c.href.split('/').pop() > 1000).map((c) => ({ ...c, lead: (leads[c.href] ?? '').slice(0, 260) }));
  return { menu, news: pub.filter((c) => c.img).slice(0, 5), ann: pub.filter((c) => !c.img).slice(0, 6) };
}

/** Главная страница факультета */
export function parseFaculty(html, ctx) {
  const base = parsePage(html, ctx), $ = cheerio.load(html.replace(/<!--[\s\S]*?-->/g, '')); $('script,style,.navbar,.topbar,footer').remove();
  const list = cards($, 'body', ctx), facts = $('.facts h1').toArray().map((h) => ({ n: clean($(h).text()), l: clean($(h).nextAll('p').first().text()) })).filter((f) => /\d/.test(f.n) && f.l);
  const dean = $('.dekan-text').first(), col = dean.closest('.row'), greet = dean.length && clean(dean.text()).length > 20 ? { title: clean(col.find('h1').first().text()), photo: picture(col.find('img').first().attr('src'), ctx), who: clean(dean.nextAll('.border-top').first().text()), html: body($, dean, ctx, '') } : null;
  return { ...base, title: base.brand || base.title, list: list.filter((c) => c.kind !== 'ann'), ann: list.filter((c) => c.kind === 'ann'), facts, greet, text: '', gallery: base.gallery.slice(0, 12), home: true };
}
