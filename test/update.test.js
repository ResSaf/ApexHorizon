// An update must be offered only when it is newer, arrive whole or not at all, and never trouble someone without internet.
import assert from 'node:assert';
import http from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { newer, updater } from '../update.js';
assert(newer('1.2.0', '1.1.9') && newer('1.10.0', '1.9.9') && newer('2.0.0', '1.9.9') && !newer('1.2.0', '1.2.0') && !newer('1.1.9', '1.2.0'));
const game = randomBytes(3e6), sha256 = createHash('sha256').update(game).digest('hex'), good = { version: '1.3.0', file: 'Game-Setup.exe', size: game.length, sha256 }; let news = good, body = game, asked = 0;
const server = http.createServer((q, s) => { if (q.url === '/latest/download/latest.json') { asked++; return news ? s.end(JSON.stringify(news)) : (s.writeHead(404), s.end()); } if (q.url === '/download/v1.3.0/Game-Setup.exe') return s.end(body); s.writeHead(404); s.end(); }); await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const box = mkdtempSync(join(tmpdir(), 'update-')), dir = join(box, 'in'), home = `http://127.0.0.1:${server.address().port}`; let clock = 0; const make = (version, o = {}) => updater({ version, dir, fetch, home, now: () => clock, ...o });
assert.deepEqual(await make('1.2.0').check(), { version: '1.3.0' }); assert.equal(await make('1.3.0').check(), null, 'the same version is no news'); assert.equal(await make('1.4.0').check(), null, 'an older one neither');
news = null; let u = make('1.2.0'), n = asked; await u.check(); await u.check(); assert.equal(asked, n + 1, 'asked once a quarter'); clock += 16 * 60e3; news = good; assert.equal((await u.check()).version, '1.3.0');
const seen = []; let f = await u.download(p => seen.push(p)); assert(readFileSync(f).equals(game) && f === join(dir, 'Game-Setup.exe') && seen.at(-1) === 100 && !existsSync(f + '.part')); const [a, b] = await Promise.all([u.download(), u.download()]); assert.equal(a, b, 'two presses, one download');
for (const [what, bytes] of [['changed', Buffer.concat([game.subarray(0, -1), Buffer.from([game.at(-1) ^ 1])])], ['cut short', game.subarray(0, 2e6)], ['too long', Buffer.concat([game, game])]]) { u = make('1.2.0'); await u.check(); body = bytes; await assert.rejects(u.download(), undefined, what); assert(!existsSync(join(dir, 'Game-Setup.exe')) && !existsSync(dir), what + ': nothing left behind'); body = game; assert((await u.check()) && await u.download(), what + ': works the second time'); }
for (const bad of [{ ...good, file: '../../x.exe' }, { ...good, file: 'x.exe/..' }, { ...good, version: '9' }, { ...good, sha256: 'x' }, { ...good, size: 0 }, null, 'text']) { news = bad; assert.equal(await make('1.2.0').check(), null); }
server.close(); assert.equal(await make('1.2.0', { fetch: async () => { throw Error('offline'); } }).check(), null, 'no internet, no fuss'); rmSync(box, { recursive: true, force: true }); console.log('update: offered, fetched whole, refused when damaged');
