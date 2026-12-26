// Progress on all devices: sends what was won a few seconds after it was won, and brings in what was won elsewhere. Off until the player asks for a code. Without a network the game goes on as before, and it is sent later.
import { clean, count, join, read, same, write } from './progress.js';
export const SIGNS = 'ABCDEFGHJKMNPQRSTVWXYZ23456789', tidy = s => String(s).toUpperCase().split('').filter(c => SIGNS.includes(c)).join('').slice(0, 12), show = c => c.replace(/(.{4})(?=.)/g, '$1 ');
const post = async m => { try { const r = await fetch('api/progress', { method: 'POST', cache: 'no-store', keepalive: JSON.stringify(m).length < 60000, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) }); return { ...await r.json().catch(() => ({})), status: r.status }; } catch { return { status: 0 }; } };
export function cloud({ store, keep, changed }) { // keep: writes the save as it is. changed: something came in, or the state is another
  const c = store.cloud ||= {}, ask = window.progress?.call || post; c.me ||= Array.from(crypto.getRandomValues(new Uint8Array(6)), b => (b % 36).toString(36)).join(''); // which device this is, made up here and good for nothing else
  let state = c.code ? 'wait' : 'off', timer = 0, busy = null, seen = null, looked = 0; // seen: the server's version as last known
  const mine = () => { count(store, c.me); return seen ? join(seen, read(store)) : read(store); }, dirty = () => !seen || !same(seen, mine()), set = s => { if (s !== state) { state = s; changed(false); } }, later = ms => { clearTimeout(timer); timer = setTimeout(sync, ms); };
  const take = (d, rev) => { count(store, c.me); const was = read(store), all = join(clean(d), was); write(store, all, c.me); seen = clean(d); c.rev = rev; keep(); if (!same(was, read(store))) changed(true); };
  const wrong = r => { if (r.status === 404) { delete c.code; delete c.rev; seen = null; keep(); set('gone'); } else { set(r.status === 429 ? 'busy' : 'away'); later(r.status === 429 ? 90e3 : 60e3); } return false; };
  async function once() {
    if (!c.code) return false; if (!seen) { const r = await ask({ op: 'load', code: c.code }); if (r.status !== 200) return wrong(r); take(r.data, r.rev); }
    for (let n = 0; n < 5 && dirty(); n++) { const data = mine(), r = await ask({ op: 'save', code: c.code, rev: c.rev, data }); if (r.status === 200) { seen = clean(data); c.rev = r.rev; keep(); } else if (r.status === 409) take(r.data, r.rev); else return wrong(r); }
    looked = Date.now(); set('ok'); return true;
  }
  const sync = () => { clearTimeout(timer); return busy ||= once().finally(() => { busy = null; }); };
  addEventListener('online', () => c.code && later(500)); document.addEventListener('visibilitychange', () => { if (!c.code) return; if (document.hidden) { if (dirty()) sync(); } else if (Date.now() - looked > 30e3) { seen = null; later(300); } }); // back again: another device may have been used
  if (c.code) later(1500);
  return {
    get state() { return state; }, get code() { return c.code || ''; }, sync,
    note() { count(store, c.me); if (c.code && dirty()) later(4000); }, // after every save
    async create() { if (busy) await busy; seen = null; const data = mine(), r = await ask({ op: 'create', data }); if (r.status !== 200 || tidy(r.code).length !== 12) return r.status === 429 ? 'busy' : 'away'; c.code = tidy(r.code); c.rev = r.rev; seen = clean(data); looked = Date.now(); keep(); state = 'ok'; return ''; },
    async link(code) { code = tidy(code); if (code.length !== 12) return 'short'; if (busy) await busy; const r = await ask({ op: 'load', code }); if (r.status !== 200) return r.status === 404 ? 'none' : r.status === 429 ? 'busy' : 'away'; c.code = code; take(r.data, r.rev); state = 'ok'; await sync(); return ''; },
    stop() { clearTimeout(timer); delete c.code; delete c.rev; seen = null; state = 'off'; keep(); },
    async erase() { if (busy) await busy; const r = await ask({ op: 'delete', code: c.code }); if (r.status !== 200 && r.status !== 404) return r.status === 429 ? 'busy' : 'away'; this.stop(); return ''; },
  };
}
