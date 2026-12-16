// Собирает скрипты, стили, шрифты и 3D-картинки в public/
import { build } from 'esbuild';
import { cp, mkdir, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const at = (p) => new URL(p, import.meta.url), out = at('./public/').pathname;
export async function bundle() {
  const dir = decodeURIComponent(out); await mkdir(`${dir}fonts`, { recursive: true });
  let faces = '';
  for (const f of ['unbounded', 'onest']) {
    const css = await readFile(at(`./node_modules/@fontsource-variable/${f}/index.css`), 'utf8');
    for (const block of css.match(/@font-face\s*{[^}]+}/g)) {
      const file = block.match(/files\/([\w-]+\.woff2)/)[1]; if (!/-(cyrillic-ext|cyrillic|latin-ext|latin)-wght/.test(file)) continue;
      await cp(at(`./node_modules/@fontsource-variable/${f}/files/${file}`), `${dir}fonts/${file}`); faces += `${block.replace('./files/', '/fonts/')}\n`;
    }
  }
  const src = (f) => decodeURIComponent(at(`./src/${f}`).pathname);
  await build({ entryPoints: ['home.js', 'page.js', 'scenes.js'].map(src), outdir: dir, bundle: true, minify: true, format: 'iife', target: 'es2021', legalComments: 'none' });
  await build({ stdin: { contents: faces + await readFile(src('styles.css'), 'utf8'), loader: 'css' }, outfile: `${dir}styles.css`, minify: true });
  await cp(src('img'), `${dir}img`, { recursive: true });
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await bundle();
