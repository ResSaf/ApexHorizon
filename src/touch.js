// Driving with the thumbs: the left one steers, the right one works the pedals. The controls show up at the first touch and leave when a key or a gamepad is used.
// Every finger is followed on its own, and the right thumb may roll from one button to the next without being lifted.
const el = (t, text, more = '') => `<div data-t="${t}" ${more}>${text}</div>`;
export const slide = (x, reach) => { const a = Math.min(1, Math.abs(x) / reach); return a < .06 ? 0 : Math.sign(x) * ((a - .06) / .94) ** 1.35; };
export function touch({ root, set, tap, gas }) {
  root.innerHTML = el('steer', '<i class="ring"><i></i></i>') + el('left', '◀') + el('right', '▶') + `<div class="tl">${el('KeyZ', 'Rewind')}${el('KeyR', 'Reset')}</div><div class="tr">${el('KeyC', 'View')}${el('pause', 'Pause')}</div><div class="feet">${el('hand', 'Drift')}${el('nos', 'Nitro')}${el('brk', 'Brake')}${el('thr', 'Gas')}</div>`;
  const on = new Map(), area = root.querySelector('[data-t=steer]'), ring = area.firstChild, knob = ring.firstChild, ROLL = ['thr', 'brk', 'nos', 'hand', 'left', 'right'], body = document.body.classList, v = { steer: 0, thr: 0, brk: 0, hand: 0, nos: 0 }; let seen = matchMedia('(pointer:coarse)').matches; body.toggle('touch', seen);
  const lit = () => { const now = new Set([...on.values()].map(f => f.t)); root.querySelectorAll('[data-t]').forEach(q => q.classList.toggle('on', now.has(q.dataset.t))); for (const k of ['thr', 'brk', 'hand', 'nos']) v[k] = +now.has(k); const f = [...on.values()].find(f => f.t === 'steer'); v.steer = f ? f.level : now.has('right') - now.has('left'); if (!f) { ring.style.cssText = knob.style.cssText = ''; } };
  const use = yes => { if (yes === seen) return; seen = yes; body.toggle('touch', yes); if (!yes) clear(); }, clear = () => { if (!on.size) return; for (const f of on.values()) if (f.t === 'KeyZ') tap('KeyZ', 0); on.clear(); lit(); };
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') use(true); }, true); addEventListener('keydown', () => use(false), true);
  root.addEventListener('pointerdown', e => {
    const q = e.target.closest('[data-t]'); if (!q) return; e.preventDefault(); const t = q.dataset.t; try { root.setPointerCapture(e.pointerId); } catch { }
    if (t === 'steer' && [...on.values()].some(f => f.t === 'steer')) return; on.set(e.pointerId, { t, x: e.clientX, level: 0 });
    if (t === 'steer') { const b = area.getBoundingClientRect(); ring.style.left = e.clientX - b.left + 'px'; ring.style.top = e.clientY - b.top + 'px'; ring.style.bottom = 'auto'; } if (t === 'thr') gas(); if (/^Key|pause/.test(t)) tap(t, 1); lit();
  });
  root.addEventListener('pointermove', e => {
    const f = on.get(e.pointerId); if (!f) return;
    if (f.t === 'steer') { const reach = ring.offsetWidth * .62, dx = e.clientX - f.x; f.level = slide(dx, reach); if (Math.abs(dx) > reach) { f.x = e.clientX - Math.sign(dx) * reach; ring.style.left = f.x - area.getBoundingClientRect().left + 'px'; } /* the ring follows a thumb that wanders */ knob.style.transform = `translateX(${Math.max(-reach, Math.min(reach, dx))}px)`; return lit(); }
    if (!ROLL.includes(f.t)) return; const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#touch [data-t]')?.dataset.t; if (t && t !== f.t && ROLL.includes(t)) { if (t === 'thr') gas(); f.t = t; lit(); }
  });
  const up = e => { const f = on.get(e.pointerId); if (!f) return; on.delete(e.pointerId); if (f.t === 'KeyZ') tap('KeyZ', 0); lit(); }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(k, up); addEventListener('blur', clear); root.addEventListener('contextmenu', e => e.preventDefault());
  return { v, use, clear, show(yes) { if (root.classList.contains('on') !== yes) { root.classList.toggle('on', yes); if (!yes) clear(); } root.classList.toggle('lr', !!set.tsteer); } };
}
