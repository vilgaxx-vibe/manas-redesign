// Мягкие «надутые» объекты. Каждый объект — одна геометрия с цветом в вершинах: один draw call.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const C = {
  red: '#d3122f', navy: '#1d3b86', sky: '#7fb2ff', sun: '#ffbe2e', snow: '#ffffff',
  leaf: '#35a673', mint: '#8fdcb8', coral: '#ff7d66', ink: '#14264f', sand: '#ffe3ae', plum: '#7a4fc9', bark: '#a8663a'
};

const tint = (g, color) => {
  if (g.index) g = g.toNonIndexed();
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
  return g;
};
const put = (g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) =>
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...(Array.isArray(s) ? s : [s, s, s]))));

const box = (w, h, d, color, p, r, rad = 0.16) => put(tint(new RoundedBoxGeometry(w, h, d, 5, Math.min(rad, w / 2.01, h / 2.01, d / 2.01)), color), p, r);
const ball = (r, color, p, s) => put(tint(new THREE.SphereGeometry(r, 40, 28), color), p, undefined, s);
const pill = (r, len, color, p, rot) => put(tint(new THREE.CapsuleGeometry(r, len, 10, 28), color), p, rot);
const ring = (R, r, color, p, rot, arc = Math.PI * 2) => put(tint(new THREE.TorusGeometry(R, r, 20, 72, arc), color), p, rot);
const cone = (r, h, color, p) => {
  // скруглённый конус
  const pts = [[0, 0], [r * .9, 0], [r, h * .05], [r * .97, h * .12], [r * .2, h * .9], [r * .1, h * .97], [0, h]].map(([x, y]) => new THREE.Vector2(x, y));
  return put(tint(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(40).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), 40), color), p);
};
const puff = (shape, depth, color, p, r, bevel = .14) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel * .4, bevelSegments: 8, curveSegments: 28 });
  g.translate(0, 0, -depth / 2);
  return put(tint(g, color), p, r);
};
/** Трубка по точкам с круглыми концами. */
export const tube = (pts, r, color, { closed = false, seg = 120, mirror = false, tension = .5 } = {}) => {
  const v = pts.map(([x, y, z = 0]) => new THREE.Vector3(mirror ? -x : x, y, z));
  const curve = new THREE.CatmullRomCurve3(v, closed, 'catmullrom', tension);
  const parts = [tint(new THREE.TubeGeometry(curve, seg, r, 22, closed), color)];
  if (!closed) parts.push(ball(r, color, v[0].toArray()), ball(r, color, v.at(-1).toArray()));
  return mergeGeometries(parts);
};
const both = (f) => [f(false), f(true)];

const heartShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, -1.15);
  s.bezierCurveTo(-.5, -.75, -1.35, -.2, -1.35, .5); s.bezierCurveTo(-1.35, 1.1, -.4, 1.45, 0, .7);
  s.bezierCurveTo(.4, 1.45, 1.35, 1.1, 1.35, .5); s.bezierCurveTo(1.35, -.2, .5, -.75, 0, -1.15);
  return s;
};
const gearShape = (n = 9, R = 1.2, r = .93, hole = .42) => {
  const s = new THREE.Shape(), st = (Math.PI * 2) / n, p = [];
  for (let i = 0; i < n; i++) for (const [f, q] of [[.06, r], [.17, R], [.43, R], [.54, r]]) p.push([Math.cos((i + f) * st) * q, Math.sin((i + f) * st) * q]);
  p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h);
  return s;
};
const pageShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.bezierCurveTo(.35, .3, .95, .32, 1.4, .12); s.lineTo(1.4, -.06); s.bezierCurveTo(.95, .14, .35, .12, 0, -.18); s.closePath();
  return s;
};

export const builders = {
  // Ромб с бараньими рогами «кочкор мүйүз» — мотив иконок и герба Манаса
  ornament: () => {
    const r = .3;
    return [
      ...both((m) => tube([[0, -2.35], [.75, -1.6], [1.5, -.9], [2.15, -.2], [2.2, .55], [1.6, .95], [1.02, .55], [1.08, -.02], [1.5, .12]], r, C.red, { mirror: m })),
      ...both((m) => tube([[0, -1.2], [.48, -.72], [.5, -.45], [0, .05]], r * .92, C.snow, { mirror: m, tension: .4 })),
      ...both((m) => tube([[0, .78], [.6, 1.32], [1.22, 1.88]], r * .95, C.red, { mirror: m })),
      ...both((m) => tube([[0, 1.5], [.42, 1.9], [.86, 2.32]], r * .95, C.navy, { mirror: m })),
      ball(.36, C.sun, [0, 2.42, 0])
    ];
  },
  eng: () => [puff(gearShape(), .34, C.navy, [-.25, .15, 0]), puff(gearShape(8, .66, .48, .2), .3, C.sun, [1.12, -.93, .12], [0, 0, .2], .1), ring(.46, .1, C.sky, [-.25, .15, .3])],
  comm: () => [box(2.3, 1.5, .62, C.red, [-.2, .35, 0], [0, 0, 0], .3), cone(.3, .75, C.red, [0, 0, 0]).applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI * .85).setPosition(-.75, -.3, 0)),
    ...[-.8, -.2, .4].map((x) => ball(.17, C.snow, [x, .35, .33])), box(1.35, .9, .5, C.sky, [.95, -.75, .35], [0, 0, 0], .24)],
  hum: () => [
    ...[0, 1].flatMap((k) => [puff(pageShape(), 1.7, C.snow, [0, .12, 0], [Math.PI / 2.9, k ? Math.PI : 0, 0], .05), puff(pageShape(), 1.9, C.navy, [0, -.14, -.02], [Math.PI / 2.9, k ? Math.PI : 0, 0], .08)]).map((g) => g),
    tube([[0, .3, .55], [.06, -.1, 1.05], [0, -.6, 1.12]], .09, C.red), tube([[.3, .95, -.1], [.75, 1.3, -.2], [1.2, 1.35, -.3]], .09, C.sun), tube([[-.3, .95, -.1], [-.75, 1.3, -.2], [-1.2, 1.35, -.3]], .09, C.sun)],
  econ: () => [pill(.3, .35, C.sky, [-1.05, -.65, 0]), pill(.3, .95, C.navy, [-.3, -.35, 0]), pill(.3, 1.6, C.red, [.45, -.02, 0]),
    put(tint(new THREE.CylinderGeometry(.5, .5, .2, 48), C.sun), [1.2, -.62, .3], [Math.PI / 2, 0, -.3]), ring(.47, .11, C.sun, [1.2, -.62, .3], [0, -.3, 0]),
    tube([[-1.2, .35, .1], [-.6, .8, .1], [-.2, .75, .1], [.1, 1.25, .1]], .09, C.sun)],
  sci: () => [ball(.46, C.red), ...[0, 1, 2].map((i) => put(tint(new THREE.TorusGeometry(1.3, .075, 16, 90), [C.navy, C.sky, C.navy][i]), [0, 0, 0], [1.25, 0, 0]).applyMatrix4(new THREE.Matrix4().makeRotationZ(i * Math.PI / 3))),
    ball(.2, C.sun, [1.3, 0, 0]), ball(.2, C.sun, [-.65, 1.126, 0]), ball(.2, C.sun, [-.65, -1.126, 0])],
  art: () => {
    const s = new THREE.Shape(); s.moveTo(-1.3, .1); s.bezierCurveTo(-1.3, 1.1, -.2, 1.35, .6, 1.05); s.bezierCurveTo(1.5, .7, 1.5, -.2, .9, -.3); s.bezierCurveTo(.4, -.35, .5, -.8, .25, -1.05); s.bezierCurveTo(-.2, -1.4, -1.3, -.9, -1.3, .1);
    const h = new THREE.Path(); h.absellipse(-.2, -.6, .2, .17, 0, Math.PI * 2, true); s.holes.push(h);
    return [puff(s, .16, C.sand), ball(.23, C.red, [-.8, .15, .2], [1, 1, .6]), ball(.23, C.navy, [-.4, .72, .2], [1, 1, .6]), ball(.23, C.leaf, [.28, .78, .2], [1, 1, .6]), ball(.23, C.plum, [.85, .3, .2], [1, 1, .6]),
      pill(.09, 1.5, C.red, [1, -.75, .4], [0, 0, .7]), pill(.13, .25, C.sun, [.32, .06, .4], [0, 0, .7])];
  },
  theo: () => [box(2.1, .95, 1.5, C.snow, [0, -.85, 0]), put(tint(new THREE.SphereGeometry(.88, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), C.sky), [0, -.4, 0], [0, 0, 0], [1, 1.1, .85]), ring(.87, .09, C.sun, [0, -.38, 0], [Math.PI / 2, 0, 0]).applyMatrix4(new THREE.Matrix4().makeScale(1, 1, .86)),
    pill(.05, .2, C.sun, [0, .65, 0]), ring(.2, .06, C.sun, [0, .98, 0], [0, 0, Math.PI * .7], Math.PI * 1.45),
    box(.46, .72, .12, C.navy, [0, -.95, .74], [0, 0, 0], .2), ...[-1.32, 1.32].flatMap((x) => [pill(.16, 1.7, C.snow, [x, -.32, .1]), ring(.19, .07, C.sun, [x, .35, .1], [Math.PI / 2, 0, 0]), cone(.19, .5, C.sky, [x, .62, .1])])],
  sport: () => [...[-1, 1].flatMap((k) => [put(tint(new THREE.CylinderGeometry(.1, .1, .01, 8), C.red), [k, 0, 0]), box(.36, 1.7, 1.7, C.red, [k * .78, 0, 0], [0, 0, 0], .17), box(.32, 1.2, 1.2, C.navy, [k * 1.16, 0, 0], [0, 0, 0], .15), pill(.14, .1, C.sun, [k * 1.42, 0, 0], [0, 0, Math.PI / 2])]), pill(.15, 1.3, C.sun, [0, 0, 0], [0, 0, Math.PI / 2])].map((g) => g.applyMatrix4(new THREE.Matrix4().makeRotationZ(.35))),
  med: () => [puff(heartShape(), .42, C.red, [0, 0, 0], [0, 0, 0], .24), box(.95, .3, .2, C.snow, [0, .2, .46], [0, 0, 0], .1), box(.3, .95, .2, C.snow, [0, .2, .46], [0, 0, 0], .1)],
  tour: () => [box(2.2, 1.6, .85, C.coral, [0, -.15, 0], [0, 0, 0], .3), ...[-.62, .62].map((x) => box(.2, 1.66, .91, C.navy, [x, -.15, 0], [0, 0, 0], .08)), tube([[-.42, .62], [-.4, 1.05], [0, 1.12], [.4, 1.05], [.42, .62]], .1, C.navy), ball(.2, C.sun, [-.7, -1.02, .15]), ball(.2, C.sun, [.7, -1.02, .15]), ball(.22, C.sun, [0, -.1, .4], [1, 1, .4])],
  vet: () => [ball(.72, C.navy, [0, -.5, 0], [1.1, .88, .6]), ball(.33, C.navy, [-1, .12, 0], [.85, 1.15, .7]), ball(.36, C.navy, [-.4, .72, 0], [.85, 1.2, .7]), ball(.36, C.navy, [.4, .72, 0], [.85, 1.2, .7]), ball(.33, C.navy, [1, .12, 0], [.85, 1.15, .7]),
    ball(.4, C.coral, [0, -.5, .28], [1.1, .85, .5]), ball(.17, C.coral, [-1, .12, .17], [.9, 1.15, .5]), ball(.19, C.coral, [-.4, .72, .19], [.9, 1.15, .5]), ball(.19, C.coral, [.4, .72, .19], [.9, 1.15, .5]), ball(.17, C.coral, [1, .12, .17], [.9, 1.15, .5])],
  agri: () => {
    const leaf = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.1, .65, .7, .9, 1.25, .85); s.bezierCurveTo(1.25, .3, .75, -.1, 0, 0); return s; };
    return [ball(1, C.bark, [0, -1.05, 0], [1.2, .5, .9]), tube([[0, -.8], [.04, -.2], [0, .45]], .12, C.leaf), puff(leaf(), .1, C.leaf, [0, .1, 0], [0, -.3, 0], .12), put(puff(leaf(), .1, C.mint, [0, 0, 0], [0, 0, 0], .12), [0, .35, 0], [0, Math.PI + .3, 0], .85), ball(.17, C.sun, [.8, -.72, .5]), ball(.13, C.sun, [-.75, -.75, .5])];
  },

  // сервисы
  cap: () => [box(2.3, .16, 2.3, C.navy, [0, .4, 0], [.0, Math.PI / 4, 0], .08), put(tint(new THREE.CylinderGeometry(.78, .7, .7, 48), C.navy), [0, -.02, 0]), ring(.71, .07, C.red, [0, -.33, 0], [Math.PI / 2, 0, 0]), tube([[0, .52, 0], [.8, .5, .4], [1.12, .25, .55], [1.14, -.5, .56]], .05, C.sun), pill(.12, .25, C.sun, [1.14, -.65, .56]), ball(.1, C.sun, [0, .52, 0])].map((g) => g.applyMatrix4(new THREE.Matrix4().makeRotationX(.35))),
  clock: () => [put(tint(new THREE.CylinderGeometry(1.12, 1.12, .3, 64), C.snow), [0, 0, 0], [Math.PI / 2, 0, 0]), ring(1.14, .2, C.red), tube([[0, 0, .26], [0, .68, .26]], .085, C.navy), tube([[0, 0, .26], [.46, -.28, .26]], .085, C.navy), ball(.15, C.sun, [0, 0, .3]), pill(.15, .2, C.red, [-.75, 1.1, 0], [0, 0, .65]), pill(.15, .2, C.red, [.75, 1.1, 0], [0, 0, -.65])],
  cal: () => [box(2.1, 2, .5, C.snow, [0, -.1, 0], [0, 0, 0], .24), box(2.14, .62, .56, C.red, [0, .68, 0], [0, 0, 0], .24), ...[-.5, .5].map((x) => pill(.1, .3, C.navy, [x, 1.05, .05])), ...[0, 1, 2, 3, 4, 5].map((i) => box(.36, .34, .16, i === 4 ? C.sun : C.sky, [-.58 + (i % 3) * .58, .05 - Math.floor(i / 3) * .55, .24], [0, 0, 0], .07))],
  books: () => [box(2, .45, 1.4, C.navy, [0, -.85, 0], [0, .1, 0], .14), box(1.86, .28, 1.34, C.snow, [.1, -.85, .06], [0, .1, 0], .06), box(1.8, .45, 1.3, C.red, [.05, -.37, 0], [0, -.18, 0], .14), box(1.9, .45, 1.35, C.sun, [-.05, .11, 0], [0, .16, 0], .14), box(.42, 1.35, 1, C.sky, [-.2, 1, 0], [0, .2, -.28], .14)],
  globe: () => [ball(1, C.sky, [0, .15, 0]), ball(.55, C.leaf, [-.35, .55, .6], [1, .7, .55]), ball(.45, C.leaf, [.45, -.1, .72], [.8, 1.1, .5]), ball(.3, C.leaf, [-.5, -.35, .7], [1, .8, .5]), ring(1.22, .08, C.navy, [0, .15, 0], [0, 0, -.9], Math.PI * 1.15), pill(.1, .3, C.navy, [0, -1.15, 0]), box(1.1, .22, .8, C.navy, [0, -1.38, 0], [0, 0, 0], .1)],
  bowl: () => [put(tint(new THREE.SphereGeometry(1.15, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), C.navy), [0, .05, 0], [0, 0, 0], [1, .85, 1]), ring(1.12, .12, C.snow, [0, .05, 0], [Math.PI / 2, 0, 0]), put(tint(new THREE.CylinderGeometry(1.08, 1.08, .08, 48), C.sand), [0, .06, 0]), ball(.3, C.red, [-.35, .16, .25]), ball(.26, C.leaf, [.35, .16, .35]), ball(.28, C.sun, [.15, .16, -.35]), ...[-.4, .05, .5].map((x) => tube([[x, .65, 0], [x + .14, .9, 0], [x - .08, 1.15, 0], [x + .06, 1.4, 0]], .06, C.snow))].map((g) => g.applyMatrix4(new THREE.Matrix4().makeRotationX(.4))),
  screen: () => [box(2.5, 1.65, .28, C.navy, [0, .25, 0], [0, 0, 0], .13), box(2.2, 1.36, .12, C.sky, [0, .25, .13], [0, 0, 0], .05), box(.3, .5, .2, C.navy, [0, -.75, 0]), box(1.1, .16, .7, C.navy, [0, -1, 0], [0, 0, 0], .08), puff((() => { const s = new THREE.Shape(); s.moveTo(-.22, -.32); s.lineTo(.34, 0); s.lineTo(-.22, .32); s.closePath(); return s; })(), .08, C.red, [0, .25, .24], [0, 0, 0], .08)],
  pencil: () => [pill(.3, 1.6, C.sun, [0, .25, 0]), put(tint(new THREE.CylinderGeometry(.31, .31, .26, 40), C.sky), [0, 1, 0]), ball(.31, C.coral, [0, 1.16, 0]), put(cone(.3, .7, C.sand, [0, 0, 0]), [0, -.6, 0], [Math.PI, 0, 0]), ball(.11, C.ink, [0, -1.22, 0], [1, 1.2, 1])].map((g) => g.applyMatrix4(new THREE.Matrix4().makeRotationZ(-.65))),
  people: () => [[-.85, -.1, -.3, C.sky], [.85, -.1, -.3, C.sun], [0, 0, .25, C.red]].flatMap(([x, y, z, c]) => [ball(.4, C.sand, [x, y + .75, z]), put(tint(new THREE.SphereGeometry(.66, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), c), [x, y - .75, z], [0, 0, 0], [1, 1.45, .75])]),
  chart: () => [put(tint(new THREE.TorusGeometry(.8, .34, 24, 60, Math.PI * 1.1), C.navy), [0, 0, 0], [0, 0, .5]), put(tint(new THREE.TorusGeometry(.8, .34, 24, 40, Math.PI * .5), C.red), [0, 0, .04], [0, 0, 4.05]), put(tint(new THREE.TorusGeometry(.8, .34, 24, 30, Math.PI * .28), C.sun), [0, 0, .08], [0, 0, 5.75])],
  key: () => [ring(.55, .2, C.sun, [-.7, .4, 0]), tube([[-.28, .05, 0], [1.1, -.95, 0]], .17, C.sun), tube([[.62, -.6, 0], [.4, -.92, 0]], .14, C.sun), tube([[1.08, -.93, 0], [.86, -1.24, 0]], .14, C.sun)],
  mail: () => [box(2.4, 1.6, .42, C.snow, [0, 0, 0], [0, 0, 0], .2), tube([[-1.02, .62, .22], [0, -.15, .26], [1.02, .62, .22]], .09, C.red, { tension: .05 }), ball(.28, C.sun, [1.12, .78, .2])]
};

export const build = (name) => mergeGeometries(builders[name]());

// --- кампус: каждый домик отдельно, чтобы подпрыгивал ---
const windows = (w, rows, cols, z, y0, color = C.sun) => Array.from({ length: rows * cols }, (_, i) => box(.13, .15, .06, color, [-w / 2 + (w / (cols - 1)) * (i % cols), y0 + Math.floor(i / cols) * .28, z], [0, 0, 0], .03));
const tree = (x, z, s = 1, c = C.leaf) => mergeGeometries([pill(.045 * s, .16 * s, C.bark, [x, .1 * s, z]), ball(.2 * s, c, [x, .4 * s, z], [1, 1.2, 1])]);
export const campus = {
  ground: () => mergeGeometries([
    put(tint(new THREE.SphereGeometry(1, 72, 40), C.leaf), [0, -.36, 0], [0, 0, 0], [4.3, .38, 3.2]), put(tint(new THREE.SphereGeometry(1, 60, 40), C.bark), [0, -1.0, 0], [0, 0, 0], [3.75, .9, 2.75]),
    cone(1.2, 2.3, C.navy, [-1.5, -.15, -1.75]), cone(1.45, 3, C.navy, [.1, -.2, -1.95]), cone(1.05, 2, C.navy, [1.6, -.15, -1.7]),
    ball(.44, C.snow, [-1.5, 1.68, -1.75], [.82, 1.08, .82]), ball(.52, C.snow, [.1, 2.2, -1.95], [.84, 1.15, .84]), ball(.38, C.snow, [1.6, 1.45, -1.7], [.85, 1.05, .85]),
    tube([[-3.1, .0, .55], [-1.7, .04, .5], [-.4, .05, .62], [.9, .05, .45], [2.2, .03, .7], [3.2, -.03, .4]], .12, C.sand), tube([[-.4, .05, .62], [-.2, .03, 1.5], [.1, -.04, 2.35]], .12, C.sand),
    ...[[-3.3, -.3, 1], [-2.9, -.9, 1.2], [-3.4, .95, .8], [-.95, 1.75, .9], [.75, 1.9, .85], [2.75, -.75, 1.2], [3.35, -.1, .9], [-.55, -.35, .9], [1, -.35, .8], [3, 1.35, .75], [-2.6, 1.75, .85]].map(([x, z, s], i) => tree(x, z, s, i % 3 ? C.leaf : C.mint))]),
  dorm: () => mergeGeometries([box(1.25, 1.35, .7, C.coral, [0, .62, 0], [0, 0, 0], .16), box(.6, .95, .74, C.snow, [.72, .42, .02], [0, 0, 0], .14), ...windows(.8, 3, 4, .34, .42), box(.24, .34, .08, C.navy, [0, .16, .35], [0, 0, 0], .06)]),
  library: () => mergeGeometries([box(1.3, .3, .85, C.navy, [0, .15, 0], [0, 0, 0], .1), box(1.2, .28, .8, C.snow, [.02, .43, 0], [0, .12, 0], .1), box(1.25, .3, .82, C.red, [0, .71, 0], [0, -.08, 0], .1), box(1.1, .28, .75, C.sun, [.02, .99, 0], [0, .16, 0], .1)]),
  food: () => mergeGeometries([box(1.25, .6, .85, C.snow, [0, .3, 0], [0, 0, 0], .16), ...[-.45, -.15, .15, .45].map((x, i) => pill(.15, .3, i % 2 ? C.snow : C.red, [x, .62, .38], [1.1, 0, 0])), ...[-.35, 0, .35].map((x) => box(.2, .24, .06, C.sky, [x, .24, .42], [0, 0, 0], .05)), put(tint(new THREE.SphereGeometry(.26, 32, 16, 0, 6.3, Math.PI / 2, Math.PI / 2), C.navy), [0, .98, 0]), ball(.16, C.sun, [0, .98, 0], [1.3, .6, 1.3])]),
  med: () => mergeGeometries([box(1, .85, .75, C.snow, [0, .42, 0], [0, 0, 0], .18), box(.42, .14, .1, C.red, [0, .55, .39], [0, 0, 0], .05), box(.14, .42, .1, C.red, [0, .55, .39], [0, 0, 0], .05), box(1.06, .16, .8, C.sky, [0, .88, 0], [0, 0, 0], .08)]),
  sport: () => mergeGeometries([put(tint(new THREE.CylinderGeometry(.8, .8, .1, 60), C.mint), [0, .04, 0], [0, 0, 0], [1.15, 1, .75]), put(tint(new THREE.TorusGeometry(.8, .11, 18, 70), C.red), [0, .08, 0], [Math.PI / 2, 0, 0], [1.15, 1, .75]), tube([[-.6, .08, -.16], [-.6, .36, -.16], [-.6, .36, .16], [-.6, .08, .16]], .03, C.snow, { tension: .05 }), tube([[.6, .08, -.16], [.6, .36, -.16], [.6, .36, .16], [.6, .08, .16]], .03, C.snow, { tension: .05 }), ball(.12, C.snow, [.1, .2, .05])]),
  clubs: () => mergeGeometries([put(tint(new THREE.CylinderGeometry(.62, .64, .46, 48), C.snow), [0, .23, 0]), put(tint(new THREE.SphereGeometry(.68, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), C.snow), [0, .42, 0], [0, 0, 0], [1, .72, 1]), ring(.64, .065, C.red, [0, .43, 0], [Math.PI / 2, 0, 0]), ring(.2, .05, C.sun, [0, .89, 0], [Math.PI / 2, 0, 0]), box(.3, .42, .1, C.red, [0, .2, .61], [0, 0, 0], .05), ...[-.6, .6].map((a) => ball(.09, C.navy, [Math.sin(a) * .63, .22, Math.cos(a) * .63], [1, 1, .5]))])
};
