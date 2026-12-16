export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const href = (u) => (/^(https?:\/\/|\/(?!\/))/.test(u) ? esc(u) : '#');
export const ext = (u, label, cls = '') => `<a class="${cls}" href="${href(u)}"${u.startsWith('/') ? '' : ' target="_blank" rel="noopener"'}>${label}</a>`;
export const icon = (n, s = 96) => `<img src="/img/${n}.webp" width="${s}" height="${s}" alt="" loading="lazy" decoding="async">`;
/** Подключает 3D после загрузки страницы, чтобы не задерживать текст. */
export function loadScenes(ready) {
  const go = () => { const s = document.createElement('script'); s.src = '/scenes.js'; s.onload = ready; document.body.append(s); };
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(go); else addEventListener('load', () => idle(go));
}
export function near(id, make) {
  const el = $(id); if (!el) return;
  new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); try { make(el); } catch (err) { console.warn('3D недоступно, остаётся картинка:', err.message); } } }, { rootMargin: '500px' }).observe(el);
}
