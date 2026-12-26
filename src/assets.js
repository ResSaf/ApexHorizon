// Everything in models/ comes through here. A picture is made empty and filled when a road asks for it, so the start menu does not wait for thirteen places.
// Computers read S3TC pictures. Phones do not: they get the same ones at half size in ASTC from models/phone (tools/phone.py).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const VERSION = ''; // the same: the desktop app asks its own window for it
export const WEB = false; // tools/web.js turns this on, and fills in how big the files are, in bytes as sent
const SENT = {};
const gl = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('webgl2'), can = e => !!gl?.getExtension(e);
export const PHONE = !!gl && (/[?&]phone\b/.test(location.search) || !can('WEBGL_compressed_texture_s3tc')); export const DRAWS = !!gl && (!PHONE || can('WEBGL_compressed_texture_astc')); gl?.getExtension('WEBGL_lose_context')?.loseContext();
const HALVED = /^(s_|c_|t_|sky_|garage_|f_\d|g_\d)/, at = f => new URL(`../models/${PHONE && (HALVED.test(f) || /\.astc$/.test(f)) ? 'phone/' : ''}${f}`, import.meta.url).href;

export const still = (i, m) => { const f = `views/${i}-${m}.webp`, mark = SENT[f]?.[1]; return new URL('../models/' + f, import.meta.url).href + (mark ? '?' + mark : ''); }; // a photograph of a road for the menu

// ---- fetching: three tries, and a count of what has come ----
export const net = { want: 0, got: 0, told: new Set() }; const tell = () => net.told.forEach(f => f(net.got, net.want));
const once = async (f, packed) => {
  const key = f + (packed ? '.gz' : ''), [size, mark] = SENT[(at(f).includes('/phone/') ? 'phone/' : '') + key] || [0]; let had = 0; const r = await fetch(at(f) + (packed ? '.gz' : '') + (mark ? '?' + mark : '')); if (!r.ok) throw Error(`${f}: ${r.status}`); net.want += size; tell();
  const count = new TransformStream({ transform(bit, to) { had += bit.length; net.got += Math.min(bit.length, Math.max(0, size - had + bit.length)); tell(); to.enqueue(bit); } }), body = r.body.pipeThrough(count);
  try { return await new Response(packed ? body.pipeThrough(new DecompressionStream('gzip')) : body).arrayBuffer(); } catch (e) { net.want -= size; net.got -= Math.min(had, size); throw e; }
};
const get = async (f, packed) => { for (let n = 0; ; n++) try { return await once(f, packed); } catch (e) { if (n > 1) throw e; await new Promise(ok => setTimeout(ok, 700 * (n + 1))); } };
export const unzip = f => get(f, true), bytes = f => get(f, WEB && /\.(glb|bin|json)$/.test(f)); // the web version packs these as well
export const glb = async f => new GLTFLoader().parseAsync(await bytes(f), '');
export const json = async f => JSON.parse(new TextDecoder().decode(await bytes(f)));
export const image = async f => { const url = URL.createObjectURL(new Blob([await get(f)], { type: `image/${f.split('.').pop().replace('jpg', 'jpeg')}` })); try { return await new THREE.ImageLoader().loadAsync(url); } finally { URL.revokeObjectURL(url); } };

// ---- pictures that come late ----
export const missed = new Set(); let serial = 0; // missed: drawn before they were asked for. They come by themselves, but a road should have named them (WORLD.needs)
const late = (q, name, load) => {
  let v = 0, p = null, here = false; q.name = name;
  Object.defineProperty(q, 'version', { configurable: true, get() { if (!p) { missed.add(name); q.fetch().catch(() => {}); } return v; }, set(n) { v = n; } });
  q.fetch = () => p ??= load().then(fill => { fill(); here = true; v = ++serial; q.source.needsUpdate = true; return q; }, e => { p = null; throw e; });
  q.drop = () => { if (!here) return; here = false; p = null; v = 0; q.dispose(); q.isCompressedTexture ? q.mipmaps = [] : q.image = null; }; Object.defineProperty(q, 'here', { get: () => here }); return q;
};
export const pic = f => { const q = new THREE.Texture(); return late(q, f, async () => { const i = await image(f); return () => { q.image = i; }; }); };
export const tile = f => { const q = pic(f); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 8; return q; };
export const levels = async (f, w, H) => { // GPU block compression, one byte a pixel, with every mip level (blender/plants.py)
  if (PHONE) { w /= 2; H /= 2; } const d = new Uint8Array(await unzip(f + (PHONE ? '.astc' : '.bc3'))), mips = []; let h = H, o = 0; for (let W = w; ; W /= 2, h /= 2) { const l = W * h; mips.push({ data: d.subarray(o, o += l), width: W, height: h }); if (h <= 4 || h / 2 % 4) break; } return mips;
};
export const bc3 = (f, w, H = w / 2, load = () => levels(f, w, H)) => {
  const q = new THREE.CompressedTexture([], w, H, PHONE ? THREE.RGBA_ASTC_4x4_Format : THREE.RGBA_S3TC_DXT5_Format); q.minFilter = THREE.LinearMipmapLinearFilter; q.magFilter = THREE.LinearFilter; q.anisotropy = 4;
  return late(q, f, async () => { const m = await load(); return () => { q.mipmaps = m; q.image = { width: m[0].width, height: m[0].height }; }; });
};
