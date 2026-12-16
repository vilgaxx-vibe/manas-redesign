// Общее для всех страниц: меню, поиск, язык, замена недоступных фото.
import { ui } from './data.js';
import { $, $$, esc, href } from './util.js';
const { lang } = window.MANAS, t = ui[lang];

let openBtn = null;
const panel = (b) => document.getElementById(b.getAttribute('aria-controls'));
function closeMega(focus) { if (!openBtn) return; openBtn.setAttribute('aria-expanded', 'false'); panel(openBtn).hidden = true; if (focus) openBtn.focus(); openBtn = null; }
$('#nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const same = b === openBtn; closeMega(); if (same) return; panel(b).hidden = false; b.setAttribute('aria-expanded', 'true'); openBtn = b; });
document.addEventListener('pointerdown', (e) => { if (openBtn && !e.target.closest('.top')) closeMega(); });
$('.top').addEventListener('focusout', (e) => { if (openBtn && e.relatedTarget && !e.relatedTarget.closest('.top')) closeMega(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMega(true); if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } });

$$('.lang select').forEach((s) => s.addEventListener('change', () => { location.href = location.pathname.replace(/^\/(ru|kg|tr|en)(?=\/|$)/, `/${s.value}`); }));

// поиск: список страниц загружается при первом открытии
const dlg = $('#search'), q = $('#q'), res = $('#results'), sheet = $('#sheet'); let index = null;
const norm = (s) => s.toLocaleLowerCase(lang === 'tr' ? 'tr' : undefined).replace(/ё/g, 'е').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u0305\u0307-\u036f]/g, '');
async function ready() {
  if (index) return; res.setAttribute('aria-busy', 'true');
  try { const r = await fetch(`/${lang}/search.json`); if (!r.ok) throw 0; index = (await r.json()).map(([label, u, where]) => ({ label, u, where, n: norm(label), w: norm(where) })); } catch { res.innerHTML = `<li class="empty">${esc(t.downText)}</li>`; }
  res.removeAttribute('aria-busy'); if (index) search();
}
function search() {
  if (!index) return; const raw = q.value.trim(), w = norm(raw).split(/\s+/).filter(Boolean);
  const score = (i) => (i.n.startsWith(w[0]) ? 2 : 0) + (i.n.includes(w[0]) ? 1 : 0);
  const hit = w.length ? index.filter((i) => w.every((x) => i.n.includes(x) || i.w.includes(x))).sort((a, b) => score(b) - score(a)) : index;
  $('#q-status').textContent = raw && hit.length ? t.sCount(hit.length) : '';
  res.innerHTML = hit.length ? hit.slice(0, raw ? 40 : 8).map((i) => `<li><a href="${href(i.u)}"${i.u.startsWith('/') ? '' : ' target="_blank" rel="noopener"'}><b>${esc(i.label)}</b><span>${esc(i.where)}</span></a></li>`).join('') : `<li class="empty">${esc(t.sEmpty(raw))}</li>`;
}
function openSearch() { if (dlg.open) return; if (sheet.open) sheet.close(); closeMega(); q.value = ''; search(); dlg.showModal(); q.focus(); ready(); }
$$('[data-search]').forEach((b) => b.addEventListener('click', openSearch)); q.addEventListener('input', search);
$('#search form').addEventListener('submit', (e) => { e.preventDefault(); if (q.value.trim()) $('a', res)?.click(); });
dlg.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dlg.close(); return; } // иначе поле type=search съедает первый Esc
  if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return; e.preventDefault();
  const a = [q, ...$$('a', res)], i = a.indexOf(document.activeElement); a[(i + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length].focus();
});
$('#burger').addEventListener('click', () => sheet.showModal());
[dlg, sheet].forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

// фото недоступно: в карточке остаётся орнамент, в тексте картинка убирается
const broken = (i) => { const p = i.closest('.pic'); if (p) p.classList.add('no-pic'); else if (i.closest('.photo')) i.closest('.photo').remove(); else if (i.matches('.prose img, .banner')) { const b = i.parentElement; i.remove(); if (b.matches('p') && !b.textContent.trim() && !b.children.length) b.remove(); } };
document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') broken(e.target); }, true);
$$('img').forEach((i) => { if (i.complete && i.getAttribute('src') && !i.naturalWidth && i.loading !== 'lazy') broken(i); });
