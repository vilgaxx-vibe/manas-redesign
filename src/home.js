// Главная страница: сервисы, факультеты, поступление, кампус, новости.
import './shell.js';
import { faculties, schools, services, admission, spots, people, ui, site } from './data.js';
import { $, $$, esc, href, ext, icon, loadScenes, near } from './util.js';

const { lang, home: content } = window.MANAS, t = ui[lang];
const state = { who: 'all', fac: 0, adm: 0, spot: 'dorm', tab: 'news' };
let scenes = {};
// --- секции ---
const radios = (name, items, cur) => items.map(([v, l]) => `<label class="chip"><input type="radio" name="${name}" value="${v}" ${String(v) === String(cur) ? 'checked' : ''}><span>${l}</span></label>`).join('');
function drawServices() {
  $('#svc').innerHTML = services.filter((s) => state.who === 'all' || s.who.includes(state.who)).map((s) => `<li>${ext(s.url(lang), `${icon(s.icon, 92)}<span>${esc(s.name[lang])}</span>`)}</li>`).join('');
}
function drawFaculty() {
  const f = faculties[state.fac];
  $('#fac-name').textContent = t.facName(f.name[lang]);
  $('#fac-go').href = f.url(lang);
  const p = $('#fac-tel'); p.hidden = !f.phone; if (f.phone) { p.textContent = `+996 (312) ${f.phone}`; p.href = `tel:+996312${f.phone.replace(/\D/g, '')}`; }
  $('#fac-poster').src = `img/${f.icon}.webp`;
}
function pickFaculty(i) {
  state.fac = (i + faculties.length) % faculties.length; drawFaculty(); scenes.fac?.set(faculties[state.fac].icon);
  const r = $(`input[name=fac][value="${state.fac}"]`); r.checked = true;
  const box = $('#fac-list'); if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: r.parentElement.offsetLeft - 24, behavior: 'smooth' });
}
function drawAdmission() {
  const a = admission[state.adm];
  $('#adm-out').innerHTML = `<div class="adm-pic">${icon(a.icon, 240)}</div><div class="adm-text"><p class="adm-num"><b>${a.big}</b> ${esc(a.unit[lang])}</p><p class="adm-free">${t.free}</p><div class="row">${a.links.map(([l, u], i) => ext(u(lang), esc(l[lang]), i ? 'btn btn-line' : 'btn btn-navy')).join('')}</div></div>`;
}
function drawSpot() {
  const s = spots[state.spot]; $('#spot-label').textContent = s.name[lang];
  $('#spot-out').innerHTML = `<h3>${esc(s.name[lang])}</h3><p>${esc(s.fact[lang])}</p>${ext(site(lang, s.path), t.more, 'btn btn-sun')}`;
}
function pickSpot(k) { state.spot = k; drawSpot(); scenes.campus?.set(k); $(`input[name=spot][value=${k}]`).checked = true; }
function drawNews() {
  const list = content[state.tab], item = (n) => n.href, date = (d) => (d ? `<time datetime="${d}">${d.split('-').reverse().join('.')}</time>` : '');
  if (state.tab === 'ann') $('#news').innerHTML = `<ul class="anns">${list.map((n) => `<li><a href="${href(item(n))}">${date(n.date)}<span>${esc(n.title)}</span></a></li>`).join('')}</ul>`;
  else {
    if (!list.length) { $('#news').innerHTML = ''; return; }
    const pic = (n, w, h) => `<span class="pic"><img src="${href(n.img)}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"></span>`, [a, ...rest] = list;
    $('#news').innerHTML = `<div class="news"><a class="lead" href="${href(item(a))}">${pic(a, 750, 500)}<h3>${esc(a.title)}</h3><p>${esc(a.lead)}</p>${date(a.date)}</a><ul>${rest.map((n) => `<li><a href="${href(item(n))}">${pic(n, 300, 200)}<span><b>${esc(n.title)}</b>${date(n.date)}</span></a></li>`).join('')}</ul></div>`;
  }
  const all = $('#news-all'); all.textContent = state.tab === 'ann' ? t.allAnn : t.allNews; all.href = site(lang, state.tab === 'ann' ? 'announce' : 'news');
}

function draw() {
  $('#who').innerHTML = radios('who', ['all', 's', 'a', 'w'].map((k) => [k, t[k]]), state.who);
  $('#fac-list').innerHTML = radios('fac', faculties.map((f, i) => [i, esc(f.name[lang])]), state.fac);
  $('#also').innerHTML = schools.map(([n, u]) => `<li>${ext(u(lang), esc(n[lang]))}</li>`).join('');
  $('#adm-list').innerHTML = radios('adm', admission.map((a, i) => [i, esc(a.name[lang])]), state.adm);
  $('#spot-list').innerHTML = radios('spot', Object.entries(spots).map(([k, s]) => [k, esc(s.name[lang])]), state.spot);
  $('#tabs').innerHTML = radios('tab', [['news', t.news], ['ann', t.ann]], state.tab);
  $('#balls').innerHTML = people.map(([n, l, c], i) => `<li class="b${i}"><span class="ball ${c}" style="--s:${Math.sqrt(n / 3952).toFixed(3)}"></span><span class="cap"><b>${n.toLocaleString(lang === 'kg' ? 'ru' : lang)}</b> ${esc(l[lang])}</span></li>`).join('');
  drawServices(); drawFaculty(); drawAdmission(); drawSpot(); drawNews();
}
document.addEventListener('change', (e) => {
  const { name, value } = e.target;
  if (name === 'who') { state.who = value; drawServices(); }
  if (name === 'fac') pickFaculty(+value);
  if (name === 'adm') { state.adm = +value; drawAdmission(); }
  if (name === 'spot') pickSpot(value);
  if (name === 'tab') { state.tab = value; drawNews(); }
});
$('#fac-prev').addEventListener('click', () => pickFaculty(state.fac - 1));
$('#fac-next').addEventListener('click', () => pickFaculty(state.fac + 1));
draw();

// --- 3D: каждая сцена создаётся, когда до неё долистали ---
loadScenes(() => {
  near('#c-hero', (c) => window.ManasScenes.hero(c));
  near('#c-fac', (c) => { scenes.fac = window.ManasScenes.faculty(c, faculties[state.fac].icon); });
  near('#c-campus', (c) => { scenes.campus = window.ManasScenes.campus(c, { pick: pickSpot, label: $('#spot-label'), start: state.spot }); });
});
