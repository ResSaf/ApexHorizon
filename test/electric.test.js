// The electric cars: one gear, a front motor that wakes at the third level, and speed that comes back as boost. Every step a player pays for must be felt.
import assert from 'node:assert';
import { CARS, newCar, stepCar, power, regain } from '../src/sim.js';
import * as K from '../src/career.js';
const DT = 1 / 120, z = () => new Float64Array(2000), f = { n: 2000, h: z(), k: z(), x: z(), y: z(), z: z(), bank: z(), length: 9995, finish: 9000 }, cars = CARS.filter(c => c.ev), go = (c, i) => { stepCar(c, { thr: 0, brk: 0, ...i }, f, DT); if (c.s > 8000) c.s = 100; };
assert.deepEqual(cars.map(c => c.id), ['petrel', 'fulmar']);
for (const spec of cars) {
  const sprint = (up, to, wet = 1) => { const c = newCar(K.tuned(spec, up, wet), 100, 0); let t = 0; while (c.v * 3.6 < to) { go(c, { thr: 1 }); t += DT; assert(t < 60); assert(c.gear === 1 && !c.shift, 'nothing to shift'); } return t; }, top = (up, boost = 1) => { const c = newCar(K.tuned(spec, up), 100, 0); c.boost = boost; for (let i = 0; i < 9600; i++) go(c, { thr: 1 }); return c.v * 3.6; };
  const steps = [0, 1, 2, 3, 4, 5].map(engine => ({ engine })), quick = steps.map(u => sprint(u, 200)), launch = steps.map(u => sprint(u, 100)), fast = steps.map(u => top(u));
  for (let i = 1; i < 6; i++) assert(quick[i] < quick[i - 1] - .25 && fast[i] > fast[i - 1] + 2, `${spec.id}: level ${i} of the motors is not felt`); assert(launch[2] - launch[3] > .5 && launch[2] - launch[3] > 3 * (launch[1] - launch[2]), 'the front motor is the big step off the line');
  assert(K.tuned(spec, { engine: 2 }).rear === 1 && K.tuned(spec, { engine: K.FRONT }).rear < 1); assert(top({}, 1.95) > fast[0] * 1.08 && top({ nitro: 5 }, 2.45) < fast[0] * 1.3, 'overboost helps, within reason');
  const c = newCar(K.tuned(spec), 100, 0); c.v = 50; go(c, { thr: 1 }); assert(c.charge === 0 && power(c) > 0 && regain(c) === 0); const give = brakes => { const c = newCar(K.tuned(spec, { brakes }), 100, 0); let got = 0; c.v = 50; while (c.v > 1) { go(c, { brk: 1 }); got += c.charge * DT; assert(c.charge >= 0); } return got; }; assert(give(0) > .03 && give(5) > give(0) * 1.3 && give(5) < .3, `a full stop gives back ${give(0).toFixed(2)} to ${give(5).toFixed(2)} of a tank`);
  { const c = newCar(K.tuned(spec), 100, 0); for (let i = 0; i < 300; i++) go(c, {}); assert(c.v === 0 && !c.charge, 'it stands still when left alone'); for (let i = 0; i < 300; i++) go(c, { brk: 1 }); assert(c.v < -3 && !c.charge, 'and it can back up'); }
  assert(K.best(spec.id) < K.best('aurelian') - .5 && K.best(spec.id) - K.rating(spec.id) > K.best('aurelian') - K.rating('aurelian'), 'more to unlock than the others, and never past the fastest'); const names = K.parts(spec.id, { engine: 2 }); assert(/front motor/.test(names[0][2]) && names[3][1] === 'Overboost' && names.map(q => q[0]).join() === Object.keys(K.PARTS).join()); for (let l = 0; l <= K.MAXUP; l++) assert(K.parts(spec.id, { engine: l })[0][2].length > 9);
  console.log(spec.id, '0-100 km/h', launch.map(t => t.toFixed(1)).join(' '), '| 0-200', quick.map(t => t.toFixed(1)).join(' '), '| top', fast.map(v => v.toFixed(0)).join(' '), '| a full stop gives back', give(0).toFixed(2), 'to', give(5).toFixed(2));
}
for (const c of CARS) if (!c.ev) assert.deepEqual(K.parts(c.id), Object.entries(K.PARTS).map(([k, [a, b]]) => [k, a, b]));
console.log('electric: ok');
