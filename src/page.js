// Внутренние страницы: 3D-фигура в шапке, просмотр фото, календарь.
import './shell.js';
import { ui } from './data.js';
import { $, $$, esc, href, loadScenes, near } from './util.js';
const { lang, obj, events } = window.MANAS, t = ui[lang], loc = lang === 'kg' ? 'ky' : lang;
loadScenes(() => near('#c-obj', (c) => window.ManasScenes.faculty(c, obj)));

// меню факультета: не выходит за край экрана, закрывается по Esc и щелчку мимо
const drops = $$('.facnav details');
drops.forEach((d) => d.addEventListener('toggle', () => { if (!d.open) return; const u = $('ul', d); u.style.left = '0px'; const over = u.getBoundingClientRect().right - (document.documentElement.clientWidth - 14); if (over > 0) u.style.left = `${-over}px`; }));
const fold = (focus) => drops.forEach((d) => { if (d.open) { d.open = false; if (focus) $('summary', d).focus(); } });
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.facnav details')) fold(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fold(true); });

const shots = $$('.photo'), box = $('#light');
if (shots.length) {
  let i = 0; const img = $('img', box);
  const show = (n) => { i = (n + shots.length) % shots.length; img.src = shots[i].href; $('#light-n').textContent = `${i + 1} / ${shots.length}`; };
  shots.forEach((a, n) => a.addEventListener('click', (e) => { e.preventDefault(); show(n); box.showModal(); }));
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) show(i + +b.dataset.go); else if (e.target === box || e.target.closest('[data-close]')) box.close(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
}

if (events) {
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, now = iso(new Date());
  const last = events.reduce((m, e) => (e.d > m ? e.d : m), ''), from = now.slice(0, 7) <= last.slice(0, 7) ? now : last || now; let cur = new Date(+from.slice(0, 4), +from.slice(5, 7) - 1, 1);
  const cap = (s) => s[0].toLocaleUpperCase(loc) + s.slice(1);
  const draw = () => {
    const key = iso(cur).slice(0, 7), list = events.filter((e) => e.d.startsWith(key)).sort((a, b) => a.d.localeCompare(b.d)), by = {}; list.forEach((e) => (by[e.d] ??= []).push(e));
    $('#cal-title').textContent = cap(cur.toLocaleDateString(loc, { month: 'long', year: 'numeric' }));
    const days = new Date(cur.getFullYear(), cur.getMonth() + 1, 0).getDate(), pad = (cur.getDay() + 6) % 7;
    $('#cal-days').innerHTML = '<span></span>'.repeat(pad) + Array.from({ length: days }, (_, n) => { const d = `${key}-${String(n + 1).padStart(2, '0')}`, c = by[d]?.length; return c ? `<a href="#d-${d}" class="${d === now ? 'now' : ''}" aria-label="${n + 1}: ${c}">${n + 1}<i>${c > 1 ? c : ''}</i></a>` : `<span class="${d === now ? 'now' : ''}">${n + 1}</span>`; }).join('');
    $('#cal-list').innerHTML = list.length ? Object.entries(by).map(([d, es]) => `<li id="d-${d}"><b>${+d.slice(8)}<small>${esc(new Date(`${d}T12:00`).toLocaleDateString(loc, { weekday: 'short' }))}</small></b><div>${es.map((e) => `<a href="${href(e.u ?? '')}">${esc(e.t)}</a>`).join('')}</div></li>`).join('') : `<li class="none">${esc(t.noEvents)}</li>`;
  };
  $('#cal-week').innerHTML = Array.from({ length: 7 }, (_, n) => `<span>${esc(new Date(2024, 0, 1 + n).toLocaleDateString(loc, { weekday: 'short' }))}</span>`).join('');
  $$('[data-month]').forEach((b) => b.addEventListener('click', () => { cur = +b.dataset.month ? new Date(cur.getFullYear(), cur.getMonth() + +b.dataset.month, 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1); draw(); }));
  draw();
}
