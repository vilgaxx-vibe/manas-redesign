// Рендерит 3D-объекты в прозрачные WebP: иконки без нагрузки на видеокарту посетителя.
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
const entry = `
import * as THREE from 'three'; import { builders, build, campus } from './src/objects.js'; import { Stage, jelly } from './src/stage.js';
window.shoot = (name, w, h) => {
  const wrap = document.createElement('div'); wrap.style.cssText='width:'+w+'px;height:'+h+'px'; const cv = document.createElement('canvas'); wrap.append(cv); document.body.append(wrap);
  const st = new Stage(cv, { fov: 26, z: 9, y: 0, shadow: name==='campus' ? 5 : null }); st.maxDpr = 1;
  const g = new THREE.Group();
  if (name === 'campus') {
    const at = window.SPOTS; g.add(new THREE.Mesh(campus.ground(), jelly()));
    for (const k in at) { const m = new THREE.Mesh(campus[k](), jelly()); m.position.set(at[k][0], at[k][1], at[k][2]); m.rotation.y = at[k][3]; g.add(m); }
    g.traverse(o => { o.castShadow = o.receiveShadow = true; });
    st.cam.position.set(0, 6.4, 14.5); st.cam.lookAt(0, .35, 0);
  } else {
    const geo = build(name); geo.center(); geo.computeBoundingSphere(); g.add(new THREE.Mesh(geo, jelly())); g.scale.setScalar((name==='ornament'?1.95:1.78) / geo.boundingSphere.radius); g.rotation.set(.22, name==='ornament' ? -.32 : -.42, 0);
  }
  st.scene.add(g); st.cam.aspect = w/h; st.cam.updateProjectionMatrix(); st.r.setPixelRatio(1); st.r.setSize(w,h,false); st.r.render(st.scene, st.cam);
  const out = cv.toDataURL('image/webp', .9); st.r.dispose(); st.r.forceContextLoss(); wrap.remove(); return out;
};
window.names = Object.keys(builders);`;
const js = (await build({ stdin: { contents: entry, resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu'] });
const p = await b.newPage(); p.on('pageerror', (e) => console.error(e.message)); p.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await p.setContent('<body></body>');
const { SPOTS } = await import('../src/spots.js');
await p.evaluate((s) => { window.SPOTS = s; }, SPOTS);
await p.addScriptTag({ content: js });
await mkdir('src/img', { recursive: true });
const names = await p.evaluate(() => window.names); let total = 0;
for (const n of [...names, 'campus']) {
  const [w, h] = n === 'ornament' ? [760, 760] : n === 'campus' ? [1200, 800] : [240, 240];
  const d = Buffer.from((await p.evaluate(([a, w, h]) => window.shoot(a, w, h), [n, w, h])).split(',')[1], 'base64');
  total += d.length; await writeFile(`src/img/${n}.webp`, d);
}
await p.setContent(`<body style="margin:0;background:#d6e4ff;display:flex;flex-wrap:wrap;align-items:center;width:1200px">${(await Promise.all([...names, 'campus'].map(async (n) => `<img width=${n === 'campus' ? 600 : n === 'ornament' ? 300 : 150} src="data:image/webp;base64,${(await (await import('node:fs/promises')).readFile(`src/img/${n}.webp`)).toString('base64')}">`))).join('')}</body>`);
await p.setViewportSize({ width: 1200, height: 1150 });
if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
console.log(names.length + 1, 'sprites', Math.round(total / 1024), 'KB'); await b.close();
