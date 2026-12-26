// The picture always lies down. A phone or tablet held upright, or with its rotation locked, gets the whole game turned a quarter, so it only has to be held sideways.
// Everything that needs the size of the picture, or where a finger is in it, asks here and not the window.
const page = typeof document !== 'undefined' /* not in the tests */, asks = q => page && matchMedia(q).matches, me = page ? navigator : {}, coarse = asks('(pointer:coarse)'), ios = /iP(hone|ad|od)/.test(me.userAgent) || /^Mac/.test(me.platform) && me.maxTouchPoints > 1, root = page && document.documentElement;
export const view = { w: 0, h: 0, turn: 0, coarse, iphone: /iP(hone|od)/.test(me.userAgent), alone: !!me.standalone || asks('(display-mode:standalone),(display-mode:fullscreen)') };
const probe = page && document.createElement('div'); if (page) { probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; root.append(probe); }
let side = 90; // 90: the top of the phone points left, as most people hold it
export function fit() {
  const W = innerWidth, H = innerHeight, turn = coarse && H > W ? side : 0, s = document.body.style; Object.assign(view, { turn, w: turn ? H : W, h: turn ? W : H });
  s.width = view.w + 'px'; s.height = view.h + 'px'; s.transform = turn === 90 ? `translate(${W}px,0) rotate(90deg)` : turn ? `translate(0,${H}px) rotate(-90deg)` : '';
  // The notch and the home bar. Chrome on iPhone moves the page clear of the notch and still reports it, so there it must not count twice.
  const c = getComputedStyle(probe), [t, r, b, l] = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(c['padding' + k]) || 0), whole = !view.iphone || Math.max(W, H) >= Math.max(screen.width, screen.height) - 1;
  const [st, sr, sb, sl] = turn === 90 ? [r, b, l, whole ? t : 0] : turn ? [l, whole ? t : 0, r, b] : [t, whole ? r : 0, b, whole ? l : 0]; for (const [k, v] of Object.entries({ st, sr, sb, sl })) root.style.setProperty('--' + k, v + 'px');
  root.style.fontSize = coarse && view.h <= 560 ? '10.5px' : Math.max(12, Math.min(view.w * .011111, view.h * .017778)) + 'px';
}
if (page) { addEventListener('resize', fit); fit(); }
export const spot = e => view.turn === 90 ? { x: e.clientY, y: innerWidth - e.clientX } : view.turn ? { x: innerHeight - e.clientY, y: e.clientX } : { x: e.clientX, y: e.clientY };
export const moved = e => view.turn === 90 ? { x: e.movementY, y: -e.movementX } : view.turn ? { x: -e.movementY, y: e.movementX } : { x: e.movementX, y: e.movementY };
let wrong = 0; export function lean(x) { // gravity along the short side: which way up the turned picture has to be. iOS counts the other way round from everyone else
  if (!view.turn) return; const s = ios ? -x : x; wrong = Math.abs(s) > 5 && Math.sign(s) !== Math.sign(view.turn) ? wrong + 1 : 0; if (wrong > 12) { wrong = 0; side = -side; dispatchEvent(new Event('resize')); }
}
// Android can hide the browser and hold the screen on its side; it asks for a tap first. No iPhone browser can.
if (coarse && !view.alone && document.fullscreenEnabled && screen.orientation?.lock) addEventListener('click', async () => { try { await root.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { } }, { once: true, capture: true });
export const box = el => { const q = el.getBoundingClientRect(); if (!view.turn) return q; const a = spot({ clientX: q.left, clientY: q.top }), b = spot({ clientX: q.right, clientY: q.bottom }), x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), width = Math.abs(a.x - b.x), height = Math.abs(a.y - b.y); return { x, y, left: x, top: y, width, height, right: x + width, bottom: y + height }; };
