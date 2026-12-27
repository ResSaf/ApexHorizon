// The race display: bare type in the corners, on a little shade, so the road stays in view; the two moving pictures (course map, dash) are canvases, the rest is text written only when it changes.
// Ids used: hud, pos, of, gap, goal, lap, time, best, map, revs, nitro, bend, msg, feed, pop, tow. (#hint belongs to menu.js.)
const INK = '#15171b', PAPER = '#f4ead6', HOT = '#ff6a2b', RED = '#e8321e', GREEN = '#7ddc6b';
const clock = t => `${t / 60 | 0}:${(t % 60).toFixed(2).padStart(5, '0')}`;
export function makeHud({ $, coarse }) {
  const el = {}, was = {}; for (const k of ['pos', 'of', 'gap', 'goal', 'lap', 'time', 'best', 'map', 'revs', 'nitro', 'bend', 'msg', 'feed', 'pop', 'tow']) el[k] = $(k);
  const text = (k, v) => { if (was[k] !== v) { was[k] = v; el[k].textContent = v; } }, prop = (k, name, v) => { const id = k + name; if (was[id] !== v) { was[id] = v; el[k].style.setProperty(name, v); } }, cls = (k, v) => { const id = k + '.'; if (was[id] !== v) { was[id] = v; el[k].className = v; } };
  const left = { msg: 0, feed: 0, pop: 0 }, up = (k, s) => { left[k] = s; cls(k, (k === 'msg' ? was.kind + ' ' : '') + 'on'); };
  // ---- canvases: sharp at any screen size, everything that stands still is drawn once ----
  const pen = {}; let px = 0, course = null, face = null, wash = null, turn = 0, seesMap = true;
  const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const fit = () => { px = Math.min(devicePixelRatio, 2) * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; course = face = null; }; addEventListener('resize', () => { fit(); wash = words = null; shown = ''; pen.nitro = null; }); fit();
  const size = (k, w, h) => { const c = el[k]; c.width = Math.round(w * px); c.height = Math.round(h * px); c.style.width = w / 16 + 'rem'; c.style.height = h / 16 + 'rem'; const g = pen[k] = c.getContext('2d'); g.scale(px, px); return g; };

  function map(path, at, me, others) {
    if (course?.path !== path) {
      const end = path.lap || path.finish; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i * 5 <= end; i++) { x0 = Math.min(x0, path.x[i]); x1 = Math.max(x1, path.x[i]); z0 = Math.min(z0, path.z[i]); z1 = Math.max(z1, path.z[i]); }
      const [W, H] = path.lap ? [200, 176] : [132, 264], pad = 15, k = Math.min((W - pad * 2) / (x1 - x0), (H - pad * 2) / (z1 - z0)), f = s => [pad + (at(path.x, s) - x0) * k, H - pad - (z1 - at(path.z, s)) * k];
      size('map', W, H); const c = paper(el.map.width, el.map.height), g = c.getContext('2d'); g.scale(px, px); g.lineJoin = g.lineCap = 'round'; course = { path, f, c, W, H };
      const line = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let s = 0; s <= end; s += 20) g.lineTo(...f(s)); if (path.lap) g.closePath(); g.stroke(); }; line(8, 'rgba(8,9,11,.6)'); line(3.2, PAPER);
      const [x, y] = f(path.lap ? path.line : path.finish), a = at(path.h, path.lap ? path.line : path.finish); g.translate(x, y); g.rotate(a); for (let i = 0; i < 8; i++) { g.fillStyle = (i + (i > 3)) % 2 ? INK : '#fff'; g.fillRect(-8 + i % 4 * 4, i > 3 ? 0 : -4, 4, 4); }
    }
    const g = pen.map; g.clearRect(0, 0, course.W, course.H); g.drawImage(course.c, 0, 0, course.W, course.H); g.strokeStyle = INK; g.lineWidth = 2;
    const dot = (o, col, r) => { const p = course.f(Math.min(o.s, path.finish)); g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.stroke(); }; for (const o of others) if (!o.out) dot(o, '#fff', 4.6); dot(me, HOT, 7);
  }

  // dash: revs climb to the right, gear and speed under them, the nitro bottle below. An electric car shows the power it draws, and in green what it takes back.
  const W = 352, H = 148, N = 30, bar = (g, i) => { const x = 30 + i * 10.2, h = 9 + 25 * (i / N) ** 1.7; g.beginPath(); g.moveTo(x, 46); g.lineTo(x + 7.4, 46); g.lineTo(x + 7.4 + h * .22, 46 - h); g.lineTo(x + h * .22, 46 - h); g.fill(); };
  // The bottle lies on its side and fills from the bottom to the neck. What has just come in is white, what was just burnt is red, so a glance tells which way it goes.
  const X = 30, Y = 6, L = 294, T = 40, still = matchMedia('(prefers-reduced-motion:reduce)').matches, glass = new Path2D(`M${X + 12} ${Y}H${X + L - 62}C${X + L - 40} ${Y} ${X + L - 38} ${Y + 11} ${X + L - 24} ${Y + 11}H${X + L - 12}V${Y + T - 11}H${X + L - 24}C${X + L - 38} ${Y + T - 11} ${X + L - 40} ${Y + T} ${X + L - 62} ${Y + T}H${X + 12}Q${X} ${Y + T} ${X} ${Y + T - 12}V${Y + 12}Q${X} ${Y} ${X + 12} ${Y}Z`), valve = new Path2D(`M${X + L - 9} ${Y + 7}h9v${T - 14}h-9z`);
  let slow = 0, seen = 0, shown = '', words = null; function bottle(s) {
    const at = performance.now() / 1000, calm = Math.abs(s.nos - slow) < .002 && !(s.burn > .05); if (at - seen < (still && calm ? 1 : calm && s.nos < .985 ? .12 : coarse ? .048 : .03)) return; // bubbles alone need no hurry
    const g = pen.nitro || size('nitro', W, T + 20); g.clearRect(0, 0, W, T + 20);
    const now = at, dt = Math.min(.1, now - seen), n = Math.min(1, Math.max(0, s.nos)), lit = s.burn > .05, full = n > .985 && !lit, t = still ? 0 : now, end = v => X + 2 + v * (L - 14); seen = now;
    slow = Math.abs(n - slow) > .5 ? n : n > slow ? Math.min(n, slow + dt * Math.max(.02, (n - slow) * 1.6)) : Math.max(n, slow - dt * Math.max(.05, (slow - n) * 1.6));
    g.fillStyle = 'rgba(8,9,11,.62)'; g.fill(glass); g.save(); g.clip(glass);
    const edge = (v, col, w) => { const x = end(v); g.fillStyle = col; g.beginPath(); g.moveTo(X, Y); for (let y = 0; y <= T; y += 5) g.lineTo(x + Math.sin(y * .17 + t * 7) * w, Y + y); g.lineTo(X, Y + T); g.fill(); };
    if (slow > n + .004) edge(slow, RED, 0); if (n > .004) {
      if (!wash) { wash = [['#c93a0c', '#ff6a2b', '#ffb347'], ['#2f7dff', '#8fd0ff', '#fff']].map(c => { const q = g.createLinearGradient(X, 0, X + L, 0); c.forEach((k, i) => q.addColorStop(i / 2, k)); return q; }); }
      edge(n, n > slow + .004 ? '#fff' : wash[+lit], full ? 0 : lit ? 5 : 2.5); if (n > slow + .004) edge(slow, wash[+lit], 2.5);
      g.fillStyle = 'rgba(255,255,255,.32)'; g.fillRect(X, Y + 5, end(n) - X - 8, 5); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 7; i++) { const p = (i * .37 + t * (lit ? 1.6 : .16) * (1 + i % 3 * .4)) % 1, x = lit ? end(n) - p * (end(n) - X) : X + 10 + (i * 61 % 97) / 97 * (end(n) - X - 24), y = lit ? Y + 8 + i * 4.3 : Y + T - 4 - p * (T - 10); g.beginPath(); g.arc(x, y, 1.4 + i % 3 * .7, 0, 7); g.fill(); }
    }
    g.fillStyle = 'rgba(8,9,11,.5)'; for (const q of [.25, .5, .75]) g.fillRect(end(q) - 1, Y, 2, T); g.restore();
    g.lineWidth = full ? 3.5 : 2; g.strokeStyle = lit ? '#cfe9ff' : full ? `rgba(255,255,255,${(.75 + .25 * Math.sin(t * 6)).toFixed(2)})` : 'rgba(244,234,214,.75)'; g.stroke(glass); g.fillStyle = lit ? '#cfe9ff' : PAPER; g.fill(valve);
    if (words?.ev !== !!s.ev) { words = null; } words ||= Object.assign((s.ev ? ['BOOST', 'BOOST FULL'] : ['NITRO', 'NITRO FULL']).map(w => { const c = paper(Math.ceil(160 * px), Math.ceil(T * px)), q = c.getContext('2d'); q.scale(px, px); q.font = 'italic 900 23px "Avenir Next Condensed"'; q.textBaseline = 'middle'; q.lineWidth = 4; q.lineJoin = 'round'; q.strokeStyle = 'rgba(8,9,11,.75)'; q.strokeText(w, 4, T / 2 + 2); q.fillStyle = '#fff'; q.fillText(w, 4, T / 2 + 2); return c; }), { ev: !!s.ev }); g.drawImage(words[+full], X + 10, Y, 160, T);
  }
  function dash(s) {
    bottle(s); const back = s.gain > .02, lit = Math.round(Math.min(1, Math.max(0, back ? s.gain * .5 : s.rpm)) * N), hot = !s.ev && s.rpm > .9, now = s.inside ? '' : [lit, hot, back, s.ev, s.shift, s.gear, s.manual, s.speed, s.unit].join(); if (now === shown && face) return; shown = now;
    const g = pen.revs && face ? pen.revs : size('revs', W, H);
    if (!face) { face = paper(el.revs.width, el.revs.height); const q = face.getContext('2d'); q.scale(px, px); for (let i = 0; i < N; i++) { q.fillStyle = i > N * .88 ? 'rgba(232,50,30,.55)' : 'rgba(244,234,214,.2)'; bar(q, i); } }
    g.clearRect(0, 0, W, H); if (s.inside) return; g.drawImage(face, 0, 0, W, H); for (let i = 0; i < lit; i++) { g.fillStyle = back ? GREEN : hot || i > N * .88 ? RED : PAPER; bar(g, i); }
    g.fillStyle = s.shift ? HOT : PAPER; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = '700 74px "DIN Condensed"'; g.fillText(s.gear, 32, 133); if (s.manual) { g.font = '700 15px "DIN Condensed"'; g.fillText('MANUAL', 66, 133); }
    g.fillStyle = '#fff'; g.textAlign = 'right'; g.font = 'italic 900 98px "Avenir Next Condensed"'; g.fillText(s.speed, 272, 133); g.textAlign = 'left'; g.fillStyle = PAPER; g.font = '700 24px "DIN Condensed"'; g.fillText(s.unit, 285, 133);
  }

  return {
    draw(s) {
      text('pos', s.of > 1 ? s.place : ''); text('of', s.of > 1 ? 'of ' + s.of : ''); text('gap', s.gap ? `${s.gap.name}\n${s.gap.m} m ${s.gap.ahead ? 'ahead' : 'behind'}` : ''); text('goal', s.goal || '');
      text('lap', s.laps ? `Lap ${Math.min(s.laps, Math.max(1, s.lap))} of ${s.laps}` : ''); text('time', coarse ? clock(Math.floor(s.time * 10) / 10).slice(0, -1) : clock(s.time)); text('best', s.best ? 'Best ' + clock(s.best) : '');
      cls('bend', s.bend ? s.bend > 0 ? 'on rt' : 'on lt' : ''); prop('tow', 'opacity', s.tow > .08 ? 1 : 0); prop('tow', '--v', Math.round(s.tow * 20) * 5 + '%');
      if (was.inside !== !!s.inside) $('hud').classList.toggle('in', was.inside = !!s.inside); dash(s); if (turn % 60 === 0) seesMap = el.map.offsetParent !== null; if (seesMap && turn % 4 === 0) map(s.path, s.at, s.me, s.others); turn++; // small phones have no room for the map
    },
    say(title, sub = '', seconds = 1.6, warn = false) { title = String(title); el.msg.innerHTML = '<b></b><small></small>'; el.msg.firstChild.textContent = title; el.msg.lastChild.textContent = sub; was.kind = /^\d$/.test(title) ? 'num' : warn ? 'warn' : 'word'; was['msg.'] = ''; el.msg.className = ''; void el.msg.offsetWidth; up('msg', seconds); }, // the forced layout restarts the entrance; a few times a race, never per frame
    feed(t, seconds = 3) { text('feed', t); up('feed', seconds); },
    pop(t) { text('pop', t); up('pop', 1.4); },
    tick(dt) { for (const k in left) if (left[k] > 0 && (left[k] -= dt) <= 0) cls(k, k === 'msg' ? was.kind : ''); },
    clear() { for (const k in left) { left[k] = 0; cls(k, k === 'msg' ? was.kind || '' : ''); } text('goal', ''); },
  };
}
