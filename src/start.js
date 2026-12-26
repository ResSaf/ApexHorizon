// The game is set in Avenir Next and DIN Condensed, which only Macs have. Elsewhere two open fonts stand in under the same names.
// They must be ready before the first sign, number plate or dial is painted, so the game is loaded after them.
if (!/Mac/.test(navigator.platform)) {
  const at = f => `url("${new URL(`../node_modules/@fontsource/${f}.woff2`, import.meta.url).href}")`, all = [];
  const add = (name, font, weights, style = 'normal') => { for (const w of weights) all.push(new FontFace(name, at(`${font}/files/${font}-latin-${w}-${style}`), { weight: String(w), style })); };
  for (const name of ['Avenir Next Condensed', 'DIN Condensed']) { add(name, 'barlow-condensed', [500, 600, 700, 800, 900]); add(name, 'barlow-condensed', [700, 800, 900], 'italic'); }
  add('Avenir Next', 'nunito-sans', [400, 500, 600, 700, 800]);
  await Promise.all(all.map(f => f.load().then(f => document.fonts.add(f), () => {}))); // a missing font must not stop the game
}
await import('./game.js');
