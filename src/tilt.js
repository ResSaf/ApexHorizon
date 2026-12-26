// Steering by turning the phone or tablet like a wheel, taken over from Avanti!. The roll is read from gravity, so it needs no calibration and works whichever way round the screen is held.
import { lean, view } from './view.js';
const FULL = 24, angle = () => { if (view.turn) return 90; /* the picture is turned, not the screen */ const a = globalThis.screen?.orientation?.angle; return Number.isFinite(a) ? a : Number(globalThis.orientation) || 0; }; // degrees for full lock
export const roll = (x, y, turned) => ((turned - Math.atan2(x, y) * 180 / Math.PI + 90) % 180 + 180) % 180 - 90; // clockwise from level; folding into 90 either way cancels the opposite signs of iOS and Android
export const lock = r => Math.sign(r) * Math.min(1, Math.max(0, (Math.abs(r) - 1.5) / (FULL - 1.5))) ** 1.15;
export function tilt() {
  let v = 0, seen = 0, state = 'off'; // off, asking, on, no
  const feel = e => { const g = e.accelerationIncludingGravity; if (!g || !Number.isFinite(g.x) || !Number.isFinite(g.y)) return; seen++; lean(g.x); if (Math.hypot(g.x, g.y) < 2.2) { v *= .9; return; } /* lying flat it has no roll: back to the middle */ v += (lock(roll(g.x, g.y, angle())) - v) * .32; };
  return { get v() { return state === 'on' ? v : 0; }, get state() { return state; },
    async ask() { // iOS answers only inside a tap. Hardware without a sensor never reports, and then the thumb steers
      if (state !== 'off') return state === 'on'; if (typeof DeviceMotionEvent === 'undefined') { state = 'no'; return false; } state = 'asking';
      try { if (await DeviceMotionEvent.requestPermission?.() === 'denied') { state = 'no'; return false; } } catch { state = 'off'; return false; }
      seen = 0; addEventListener('devicemotion', feel); for (let i = 0; i < 25 && !seen; i++) await new Promise(ok => setTimeout(ok, 60)); if (!seen) removeEventListener('devicemotion', feel); state = seen ? 'on' : 'no'; return !!seen;
    },
    again() { if (state === 'no') state = 'off'; } };
}
