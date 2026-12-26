// Builds the web version in dist-web: node tools/web.js. No bundler: the same modules, with the packable files packed, every file named by its content so that browsers may keep it, and only what is used of three.js.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
const ROOT = new URL('..', import.meta.url).pathname, OUT = join(ROOT, 'dist-web'), read = f => readFileSync(join(ROOT, f)), text = f => read(f).toString(), put = (f, d) => { mkdirSync(join(OUT, f, '..'), { recursive: true }); writeFileSync(join(OUT, f), d); }, sha = (d, how = 'hex') => createHash('sha256').update(d).digest(how);
rmSync(OUT, { recursive: true, force: true }); const { version } = JSON.parse(text('package.json')), SENT = {}, swap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('not found once: ' + a); return s.replace(a, () => b); };
for (const dir of ['', 'phone/', 'views/']) for (const f of readdirSync(join(ROOT, 'models', dir))) { // pictures as they are, meshes and numbers packed
  if (/\.md$|^phone$|^views$|^private$/.test(f) || /slim/.test(f) && dir === 'phone/') continue; const zip = /\.(glb|bin|json)$/.test(f), d = zip ? gzipSync(read('models/' + dir + f), { level: 9 }) : read('models/' + dir + f), name = dir + f + (zip ? '.gz' : ''); if (d.length > 25 * 2 ** 20) throw Error(name + ' is over 25 MiB, more than Cloudflare takes'); put('models/' + name, d); SENT[name] = [d.length, sha(d).slice(0, 10)];
}
for (const f of readdirSync(join(ROOT, 'src'))) put('src/' + f, text('src/' + f));
put('src/assets.js', swap(swap(swap(text('src/assets.js'), "export const VERSION = '';", `export const VERSION = '${version}';`), 'export const WEB = false;', 'export const WEB = true;'), 'const SENT = {};', `const SENT = ${JSON.stringify(SENT)};`));
put('src/start.js', swap(text('src/start.js'), '../node_modules/@fontsource/', '../lib/fonts/'));
const T = 'node_modules/three/', seen = new Set(), jsm = f => { if (seen.has(f)) return; seen.add(f); const s = text(T + 'examples/jsm/' + f); put('lib/three/jsm/' + f, s); for (const [, q] of s.matchAll(/from\s+'(\.[^']+)'/g)) jsm(join(f, '..', q)); };
for (const f of readdirSync(join(ROOT, 'src'))) for (const [, q] of text('src/' + f).matchAll(/'three\/addons\/([^']+)'/g)) jsm(q); for (const f of ['three.module.js', 'three.core.js']) put('lib/three/' + f, read(T + 'build/' + f)); put('lib/three/LICENSE', read(T + 'LICENSE'));
for (const [font, w] of [['barlow-condensed', '[5-9]00-normal|[7-9]00-italic'], ['nunito-sans', '[4-8]00-normal']]) { for (const f of readdirSync(join(ROOT, 'node_modules/@fontsource', font, 'files'))) if (RegExp(`-latin-(${w})\\.woff2$`).test(f)) put(`lib/fonts/${font}/files/${f}`, read(`node_modules/@fontsource/${font}/files/${f}`)); put(`lib/fonts/${font}/LICENSE`, read(`node_modules/@fontsource/${font}/LICENSE`)); }
let html = swap(swap(text('index.html'), './node_modules/three/build/three.module.js', './lib/three/three.module.js'), './node_modules/three/examples/jsm/', './lib/three/jsm/');
html = swap(html, '<title>Apex Horizon</title>', '<title>Apex Horizon</title><meta name="description" content="An open-road arcade racing game in the browser, based on LIBRACE by itsmesherry."><link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#15171b">');
put('index.html', html); for (const f of ['LICENSE', 'CREDITS.md']) put(f + (f === 'LICENSE' ? '.txt' : ''), read(f)); put('version.json', JSON.stringify({ version }) + '\n');
for (const n of [180, 512]) put(`icon-${n}.png`, read(`tools/icon-${n}.png`)); put('app.webmanifest', JSON.stringify({ name: 'Apex Horizon', short_name: 'Apex Horizon', start_url: './', display: 'fullscreen', orientation: 'landscape', background_color: '#15171b', theme_color: '#15171b', icons: [180, 512].map(n => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }));
const inline = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(q => `'sha256-${sha(q[1], 'base64')}'`).join(' ');
put('_headers', `/*
  Content-Security-Policy: default-src 'none'; script-src 'self' 'wasm-unsafe-eval' ${inline}; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self' blob: data:; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: accelerometer=(self), gyroscope=(self), gamepad=(self), fullscreen=(self), camera=(), microphone=(), geolocation=(), payment=()
  Cache-Control: no-cache
/models/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
`);
const all = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? all(join(d, e.name)) : [statSync(join(d, e.name)).size]), z = all(OUT); console.log(`dist-web: ${z.length} files, ${(z.reduce((a, b) => a + b) / 1e6).toFixed(0)} MB, version ${version}`);
