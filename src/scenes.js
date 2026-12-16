// Три живые сцены: герой, факультеты, кампус. Загружается после первой отрисовки страницы.
import * as THREE from 'three';
import { build, campus, C } from './objects.js';
import { Stage, Spring, jelly, calm } from './stage.js';
import { SPOTS } from './spots.js';

/** Вращение перетаскиванием + проминание под пальцем. */
function grab(stage, mesh, { mat, base = [0, 0], radius = 1, onPoke, free = false }) {
  const yaw = new Spring(base[1], 46, 5.2), pitch = new Spring(base[0], 60, 7), amp = new Spring(0, 260, 8), twist = new Spring(0, 90, 5);
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), u = mat?.userData.u; if (u) u.uR.value = radius;
  const cv = stage.canvas; let down = null;
  const hit = (e) => {
    const b = cv.getBoundingClientRect(); ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(ptr, stage.cam); return ray.intersectObject(mesh, true)[0];
  };
  cv.addEventListener('pointerdown', (e) => {
    const h = hit(e); down = { x: e.clientX, y: e.clientY, yaw: yaw.to, pitch: pitch.to, moved: 0 };
    if (h && u) { u.uHit.value.copy(mesh.worldToLocal(h.point.clone())); u.uDir.value.copy(ray.ray.direction).transformDirection(mesh.matrixWorld.clone().invert()); amp.to = .7 * radius; onPoke?.(h); }
    cv.setPointerCapture(e.pointerId); cv.classList.add('is-held'); stage.wake();
  });
  cv.addEventListener('pointermove', (e) => {
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved = Math.max(down.moved, Math.hypot(dx, dy));
      yaw.to = down.yaw + dx * .009; pitch.to = THREE.MathUtils.clamp(down.pitch + (e.pointerType === 'mouse' ? dy * .005 : 0), -.5, .75);
      twist.s += THREE.MathUtils.clamp(e.movementX * .012, -.3, .3);
    }
    stage.wake();
  });
  const up = (e) => {
    if (!down) return; const tap = down.moved < 6; down = null; amp.to = 0; cv.classList.remove('is-held');
    if (!free) { yaw.to = base[1] + Math.round((yaw.to - base[1]) / (Math.PI * 2)) * Math.PI * 2; pitch.to = base[0]; }
    if (tap && e.type === 'pointerup') api.onTap?.(hit(e)); stage.wake(2500);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const api = {
    yaw, pitch, amp, twist, hit,
    step(dt) {
      mesh.rotation.y = yaw.step(dt); mesh.rotation.x = pitch.step(dt); amp.step(dt); twist.step(dt);
      if (u) { u.uAmp.value = amp.v; u.uTwist.value = twist.v; }
      return !!down || yaw.busy || pitch.busy || amp.busy || twist.busy;
    }
  };
  return api;
}
const live = (cv) => cv.closest('[data-stage]').classList.add('is-live');

function hero(cv) {
  const st = new Stage(cv, { fov: 30, z: 11 }), mat = jelly(), geo = build('ornament'); geo.center();
  const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); g.add(m); st.scene.add(g);
  const pop = new Spring(calm.matches ? 1 : .55, 70, 6); pop.to = 1;
  const pebbles = [[-2.9, 1.9, -.6, .34, C.sun], [2.85, 2.15, -1, .46, C.navy], [-2.75, -1.55, .5, .5, C.sky], [2.5, -1.75, .7, .3, C.red], [3.15, -.1, -.5, .2, C.snow], [-1.85, 2.75, -.4, .17, C.snow]].map(([x, y, z, r, c]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.MeshPhysicalMaterial({ color: c, roughness: .32, clearcoat: .6, clearcoatRoughness: .3, envMapIntensity: .6 }));
    const p = { b, home: new THREE.Vector3(x, y, z), x: new Spring(x * .3, 34, 4.2), y: new Spring(y * .3, 34, 4.2), z };
    p.x.to = x; p.y.to = y; st.scene.add(b); return p;
  });
  const h = grab(st, m, { mat, base: [.08, -.3], radius: 1.25, onPoke: () => pebbles.forEach((p) => { p.x.s += p.home.x * .7; p.y.s += p.home.y * .7; }) });
  // камешки сторонятся курсора
  const v = new THREE.Vector3();
  cv.addEventListener('pointermove', (e) => {
    const b = cv.getBoundingClientRect(); v.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2, .5).unproject(st.cam).sub(st.cam.position).normalize();
    v.multiplyScalar(-st.cam.position.z / v.z).add(st.cam.position);
    for (const p of pebbles) { const dx = p.home.x - v.x, dy = p.home.y - v.y, d = Math.hypot(dx, dy) + .01, f = Math.max(0, 1.3 - d) * .9; p.x.to = p.home.x + (dx / d) * f; p.y.to = p.home.y + (dy / d) * f; }
  });
  st.onsize = (w, hh) => { st.cam.position.z = w / hh < 1.15 ? 11.2 * Math.max(1, 1.15 / (w / hh)) : 11.2; };
  st.size();
  st.tick = (dt, t) => {
    const s = pop.step(dt); g.scale.set(1 + (s - 1) * .7, s, 1 + (s - 1) * .7);
    h.step(dt); const k = calm.matches ? 0 : 1;
    g.rotation.y = Math.sin(t * .6) * .16 * k; g.position.y = Math.sin(t * .9) * .07 * k;
    pebbles.forEach((p, i) => p.b.position.set(p.x.step(dt), p.y.step(dt) + Math.sin(t * .8 + i * 1.7) * .09 * k, p.z));
    return !calm.matches;
  };
  st.wake(); live(cv);
}

function faculty(cv, name) {
  const st = new Stage(cv, { fov: 28, z: 8.6 }), mat = jelly(), cache = {};
  const geo = (n) => (cache[n] ??= (() => { const g = build(n); g.center(); g.computeBoundingSphere(); const k = 1.72 / g.boundingSphere.radius; g.scale(k, k, k); return g; })());
  const m = new THREE.Mesh(geo(name), mat), g = new THREE.Group(); g.add(m); st.scene.add(g);
  const size = new Spring(calm.matches ? 1 : .2, 150, 9); size.to = 1; let next = null;
  const h = grab(st, m, { mat, base: [.2, -.42], radius: .85 });
  st.tick = (dt) => {
    let s = size.step(dt);
    if (next && (s < .25 || calm.matches)) { m.geometry = geo(next); next = null; size.to = 1; h.yaw.v = h.yaw.to - 2.6; h.twist.s = 7; }
    s = Math.max(.02, s); g.scale.set(s, s + size.s * .012, s);
    return h.step(dt) | size.busy || !!next;
  };
  st.wake(); live(cv);
  return { set(n) { next = n; size.to = calm.matches ? 1 : 0; size.s = -6; st.wake(2500); } };
}

function campusScene(cv, { pick, label, start }) {
  const st = new Stage(cv, { fov: 27, z: 13, y: 5.9, shadow: 5 }); st.cam.lookAt(0, .35, 0);
  const world = new THREE.Group(), mat = jelly(), houses = {}; mat.clearcoat = .2; mat.roughness = .55;
  const land = new THREE.Mesh(campus.ground(), mat); land.receiveShadow = land.castShadow = true; world.add(land);
  for (const k in SPOTS) {
    const [x, y, z, r] = SPOTS[k], b = new THREE.Mesh(campus[k](), mat); b.position.set(x, y, z); b.rotation.y = r; b.castShadow = b.receiveShadow = true; b.userData.key = k;
    houses[k] = { b, y, s: new Spring(calm.matches ? 1 : .01, 170, 8) }; world.add(b);
  }
  Object.values(houses).forEach((o, i) => setTimeout(() => { o.s.to = 1; st.wake(2500); }, calm.matches ? 0 : 250 + i * 110)); Object.values(houses).forEach((o) => (o.s.to = o.s.v));
  st.scene.add(world);
  const h = grab(st, world, { base: [0, 0], free: true }); h.pitch.to = 0; let cur = start; const v = new THREE.Vector3();
  h.onTap = (x) => { const k = x?.object.userData.key; if (k) pick(k); };
  cv.addEventListener('pointermove', (e) => { if (!e.buttons && e.pointerType === 'mouse') cv.style.cursor = h.hit(e)?.object.userData.key ? 'pointer' : ''; });
  st.onsize = (w, hh) => { const k = Math.max(1, 1.5 / (w / hh)) * .95; st.cam.position.set(0, 5.9 * k, 13 * k); st.cam.lookAt(0, .35, 0); }; st.size();
  const set = (k) => { cur = k; const [x, , z] = SPOTS[k]; h.yaw.to = -Math.atan2(x, z + 3.2) * .9; houses[k].s.s = 7; st.wake(2500); };
  st.tick = (dt) => {
    h.pitch.to = Math.max(-.12, Math.min(.3, h.pitch.to)); let busy = h.step(dt);
    for (const k in houses) { const o = houses[k], s = Math.max(.01, o.s.step(dt)), q = (k === cur ? 1.16 : 1); o.b.scale.set(q * (1 + (1 - s) * .5) * Math.min(1, s * 3), q * s, q * (1 + (1 - s) * .5) * Math.min(1, s * 3)); busy = busy || o.s.busy; }
    houses[cur].b.getWorldPosition(v); v.y += 1.75; v.project(st.cam);
    label.style.transform = `translate(${((v.x + 1) / 2) * cv.clientWidth}px, ${((1 - v.y) / 2) * cv.clientHeight}px) translate(-50%,-100%)`;
    return busy;
  };
  set(start); live(cv); return { set };
}
window.ManasScenes = { hero, faculty, campus: campusScene };
