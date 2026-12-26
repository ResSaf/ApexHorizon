// Progress on all devices. Anonymous: a random code is the only way in, and the database keeps a hash of it, never the code. No login, no e-mail, no address. Taken over from Avanti!
const ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789', CODE = /^[A-HJKMNP-TV-Z2-9]{12}$/, BIG = 32768; // BIG: the most one player can keep, in characters
export const CODES_A_DAY = 500; // for everybody together: the database cannot be filled in a day
const head = { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' }, json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: head }), slow = () => new Response('{"error":"slow"}', { status: 429, headers: { ...head, 'Retry-After': '60' } });
// Counted by Cloudflare for a minute (wrangler.jsonc). The address is only the counter's key and is not stored.
const limited = async (q, env, name) => { try { return !!env[name] && !(await env[name].limit({ key: q.headers.get('CF-Connecting-IP') || 'unknown' })).success; } catch { return false; } };
const hash = async code => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('apex/' + code)))].map(b => b.toString(16).padStart(2, '0')).join('');
function fresh() { let c = ''; while (c.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 240 && c.length < 12) c += ALPHABET[b % 30]; return c; } // bytes over 239 are thrown away: every sign is equally likely
const pack = d => { if (!d || typeof d !== 'object' || Array.isArray(d)) return null; const t = JSON.stringify(d); return t.length <= BIG ? t : null; };
async function body(q, max = BIG * 2) {
  if (!/^application\/json(\s*;|$)/i.test(q.headers.get('Content-Type') || '') || +q.headers.get('Content-Length') > max || !q.body) return; const parts = []; let n = 0;
  for (const r = q.body.getReader(); ;) { const { value, done } = await r.read(); if (done) break; if ((n += value.length) > max) { await r.cancel(); return; } parts.push(value); }
  const all = new Uint8Array(n); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; } return JSON.parse(new TextDecoder().decode(all));
}
const TABLES = ["CREATE TABLE IF NOT EXISTS progress (id TEXT PRIMARY KEY, data TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL, updated INTEGER NOT NULL)", 'CREATE TABLE IF NOT EXISTS given (day TEXT PRIMARY KEY, n INTEGER NOT NULL)'], made = new WeakMap();
const tables = db => { if (!made.has(db)) made.set(db, (async () => { for (const t of TABLES) await db.prepare(t).bind().run(); })().catch(e => { made.delete(db); throw e; })); return made.get(db); }; // made on first use: a new deployment needs no extra step
async function route(q, env, now) {
  if (q.method !== 'POST') return json({ error: 'method' }, 405); const from = q.headers.get('Origin'); if (from && from !== new URL(q.url).origin || q.headers.get('Sec-Fetch-Site') === 'cross-site') return json({ error: 'closed' }, 403); // the desktop app sends no origin
  if (!env.DB) return json({ error: 'offline' }, 503); if (await limited(q, env, 'LIMIT_API')) return slow();
  let m; try { m = await body(q); } catch { } if (!m || typeof m !== 'object') return json({ error: 'request' }, 400); const db = env.DB; await tables(db); const get = (s, ...a) => db.prepare(s).bind(...a).first();
  if (m.op === 'create') {
    const data = pack(m.data); if (!data) return json({ error: 'request' }, 400);
    if (await limited(q, env, 'LIMIT_NEW') || !await get('INSERT INTO given(day,n) VALUES (?,1) ON CONFLICT(day) DO UPDATE SET n=n+1 WHERE n<? RETURNING n', new Date(now).toISOString().slice(0, 10), CODES_A_DAY)) return slow();
    const code = fresh(); await get('INSERT INTO progress(id,data,created,updated) VALUES (?,?,?,?) RETURNING id', await hash(code), data, now, now); return json({ code, rev: 1 });
  }
  if (typeof m.code !== 'string' || !CODE.test(m.code)) return json({ error: 'request' }, 400); const id = await hash(m.code), gone = () => json({ error: 'unknown' }, 404);
  if (m.op === 'load') { const r = await get('SELECT data,rev FROM progress WHERE id=?', id); return !r ? gone() : json(r.rev === m.rev ? { rev: r.rev } : { rev: r.rev, data: JSON.parse(r.data) }); }
  if (m.op === 'save') { // only over what the sender has seen. Otherwise it gets the newer one back, joins the two and tries again: nothing won on another device is ever written over
    const data = pack(m.data); if (!data || !Number.isInteger(m.rev)) return json({ error: 'request' }, 400); const r = await get('UPDATE progress SET data=?,rev=rev+1,updated=? WHERE id=? AND rev=? RETURNING rev', data, now, id, m.rev); if (r) return json({ rev: r.rev });
    const o = await get('SELECT data,rev FROM progress WHERE id=?', id); return o ? json({ rev: o.rev, data: JSON.parse(o.data) }, 409) : gone();
  }
  if (m.op === 'delete') return await get('DELETE FROM progress WHERE id=? RETURNING id', id) ? json({ deleted: true }) : gone();
  return json({ error: 'request' }, 400);
}
export const progress = async (q, env, now = Date.now()) => { try { return await route(q, env, now); } catch { return json({ error: 'unavailable' }, 503); } };
