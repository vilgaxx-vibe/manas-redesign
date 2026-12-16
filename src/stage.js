// Общая сцена: свет, мягкий материал с «желейной» деформацией, пружины, рендер только в кадре.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');

export class Spring {
  constructor(v = 0, k = 120, d = 9) { this.v = this.to = v; this.k = k; this.d = d; this.s = 0; }
  step(dt) {
    if (calm.matches) { this.v = this.to; this.s = 0; return this.v; }
    this.s += ((this.to - this.v) * this.k - this.s * this.d) * dt; this.v += this.s * dt; return this.v;
  }
  get busy() { return Math.abs(this.to - this.v) > 5e-4 || Math.abs(this.s) > 5e-3; }
}

/** Материал, который проминается под курсором и скручивается от рывка. */
export function jelly() {
  const u = { uHit: { value: new THREE.Vector3(0, 0, 9) }, uDir: { value: new THREE.Vector3(0, 0, -1) }, uAmp: { value: 0 }, uTwist: { value: 0 }, uR: { value: 1 } };
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .36, clearcoat: .55, clearcoatRoughness: .3, envMapIntensity: .55 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uHit, uDir; uniform float uAmp, uTwist, uR;')
      .replace('#include <begin_vertex>', `vec3 transformed = position;
        float jd = distance(position, uHit) / uR;
        transformed += uDir * uAmp * exp(-jd * jd * 1.3);
        float ja = uTwist * position.y, jc = cos(ja), js = sin(ja);
        transformed.xz = mat2(jc, -js, js, jc) * transformed.xz;`);
  };
  m.userData.u = u;
  return m;
}

export class Stage {
  constructor(canvas, { fov = 32, z = 9, y = 0, shadow = null } = {}) {
    this.canvas = canvas;
    const small = matchMedia('(max-width: 760px)').matches;
    this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.maxDpr = small ? 1.6 : 1.75;
    this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = .92;
    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(this.r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), .05).texture; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(fov, 1, .1, 60); this.cam.position.set(0, y, z);
    const key = new THREE.DirectionalLight('#fff4e0', 2.1); key.position.set(-4, 6, 6);
    const rim = new THREE.DirectionalLight('#8db8ff', 1.4); rim.position.set(5, 1, -4);
    this.scene.add(key, rim);
    if (shadow) {
      this.r.shadowMap.enabled = true; key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -.0006; key.shadow.normalBias = .03;
      Object.assign(key.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, far: 24 });
    }
    this.tick = () => {}; this.on = false; this.last = 0; this.wakeUntil = 0;
    new ResizeObserver(() => this.size()).observe(canvas.parentElement); this.size();
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; if (this.on) this.wake(); }, { rootMargin: '40px' }).observe(canvas);
    document.addEventListener('visibilitychange', () => !document.hidden && this.wake());
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.closest('[data-stage]')?.classList.remove('is-live'); });
    canvas.addEventListener('webglcontextrestored', () => { canvas.closest('[data-stage]')?.classList.add('is-live'); this.wake(); });
  }
  size() {
    const b = this.canvas.parentElement.getBoundingClientRect(); if (!b.width || !b.height) return;
    this.r.setPixelRatio(Math.min(devicePixelRatio, this.maxDpr)); this.r.setSize(b.width, b.height, false);
    this.cam.aspect = b.width / b.height; this.cam.updateProjectionMatrix(); this.onsize?.(b.width, b.height); this.wake();
  }
  wake(ms = 1500) {
    this.wakeUntil = Math.max(this.wakeUntil, performance.now() + ms);
    if (!this.raf && this.on && !document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.frame(t)); }
  }
  frame(t) {
    this.raf = 0; if (!this.on || document.hidden) return;
    const dt = Math.min((t - this.last) / 1000, .05); this.last = t;
    // пружины устойчивы при мелком шаге
    const n = Math.max(1, Math.ceil(dt / .009)); let busy;
    for (let i = 0; i < n; i++) busy = this.tick(dt / n, t / 1000);
    this.r.render(this.scene, this.cam);
    if (dt > .001) this.watch(dt);
    if (busy || t < this.wakeUntil) this.raf = requestAnimationFrame((q) => this.frame(q));
  }
  // слабое устройство: снижаем чёткость, а не плавность
  watch(dt) {
    this.slow = (this.slow ?? 0) * .95 + (dt > .03 ? .05 : 0);
    if (this.slow > .6 && this.maxDpr > .8) { this.maxDpr = Math.max(.75, this.maxDpr * .75); this.slow = 0; this.size(); }
  }
}
