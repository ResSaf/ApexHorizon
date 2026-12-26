// Is there a newer version than this copy, and fetching it. Each release on GitHub carries latest.json: { version, file, size, sha256 }.
// Asked at most every quarter of an hour, and only from the start menu. Nothing is sent about the player, and a failed check says nothing.
import { createHash } from 'node:crypto';
import { mkdir, open, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
export const HOME = 'https://github.com/ResSaf/ApexHorizon/releases';
const GAP = 15 * 60e3, parts = v => v.split('.').map(Number);
export const newer = (a, b) => { const p = parts(a), q = parts(b), i = [0, 1, 2].find(i => p[i] !== q[i]); return i !== undefined && p[i] > q[i]; };
const sound = q => /^\d+\.\d+\.\d+$/.test(q?.version) && /^[\w-][\w.-]*\.exe$/.test(q.file) && q.size > 0 && q.size < 2e9 && /^[0-9a-f]{64}$/.test(q.sha256);
export function updater({ version, dir, fetch, home = HOME, now = Date.now }) {
  let last = -Infinity, offer = null, busy = null;
  return {
    async check() { // -> { version } or null
      if (offer || now() - last < GAP) return offer && { version: offer.version }; last = now();
      try { const r = await fetch(home + '/latest/download/latest.json', { cache: 'no-store', signal: AbortSignal.timeout(15e3) }), q = r.ok && await r.json(); if (sound(q) && newer(q.version, version)) offer = q; } catch { } // no internet: play on
      return offer && { version: offer.version };
    },
    get busy() { return !!busy; },
    download(tell = () => {}) { return busy ??= this.fetch(tell).finally(() => { busy = null; }); }, // -> the installer's path; throws if it did not arrive whole
    async fetch(tell) {
      if (!offer) throw Error('nothing to fetch'); const { version: v, file, size, sha256 } = offer, to = join(dir, file), part = to + '.part'; await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
      let out; try {
        const r = await fetch(`${home}/download/v${v}/${file}`, { cache: 'no-store' }); if (!r.ok) throw Error('HTTP ' + r.status); const sum = createHash('sha256'); let got = 0, said = -1; out = await open(part, 'w');
        for await (const bit of r.body) { got += bit.length; if (got > size) break; sum.update(bit); await out.appendFile(bit); const p = Math.floor(got / size * 100); if (p !== said) tell(said = p); }
        await out.close(); if (got !== size || sum.digest('hex') !== sha256) throw Error('the file did not arrive whole');
        await rename(part, to); return to;
      } catch (e) { await out?.close().catch(() => {}); await rm(dir, { recursive: true, force: true }).catch(() => {}); offer = null; last = -Infinity; throw e; } // asked again from the start, in case the release was replaced
    },
    clear: () => rm(dir, { recursive: true, force: true }).catch(() => {}),
  };
}
