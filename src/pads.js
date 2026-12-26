// Which gamepad is being held, and what its maker calls the buttons. Positions are the same on all of them: the names in the code are Xbox names.
const RENAME = {
  sony: { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', LS: 'L3', View: 'Create', Menu: 'Options' },
  nintendo: { A: 'B', B: 'A', X: 'Y', Y: 'X', LB: 'L', RB: 'R', LT: 'ZL', RT: 'ZR', View: '−', Menu: '+' },
};
export const maker = id => /054c|sony|dualsense|dualshock|playstation|^wireless controller/i.test(id || '') ? 'sony' : /057e|nintendo|switch|joy-?con/i.test(id || '') ? 'nintendo' : 'xbox';
export const named = (text, by) => text.split(' ').map(k => RENAME[by]?.[k] ?? k).join(' ');
const pressed = g => g.buttons.some(b => b.value > .5), moved = g => pressed(g) || g.axes.slice(0, 2).some(a => Math.abs(a) > .6);
// The pad in use stays in use until another one is touched. A device the browser does not know (some keyboards and wheels say they are gamepads) counts only once a button on it is pressed.
export function holder() {
  let now = null; const woke = new Set();
  return { get index() { return now; }, pick(list) {
    const all = [...list || []].filter(g => g && g.connected !== false); for (const g of all) if (g.mapping === 'standard' || pressed(g)) woke.add(g.index); for (const i of woke) if (!all.some(g => g.index === i)) woke.delete(i);
    const ok = all.filter(g => woke.has(g.index)), cur = ok.find(g => g.index === now), hit = ok.find(g => g !== cur && moved(g) && (g.mapping === 'standard' || cur?.mapping !== 'standard')), g = cur && (!hit || cur.mapping === hit.mapping && moved(cur)) ? cur : hit || ok.find(g => g.mapping === 'standard') || ok[0]; now = g ? g.index : null; return g;
  } };
}
