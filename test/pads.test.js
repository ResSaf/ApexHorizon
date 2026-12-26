// The gamepad in the hands is the one that drives, and its buttons are called what is printed on them.
import assert from 'node:assert';
import { holder, maker, named } from '../src/pads.js';
import { slide } from '../src/touch.js';
const pad = (index, o = {}) => ({ index, connected: true, mapping: 'standard', id: 'Xbox', buttons: Array.from({ length: 17 }, (_, i) => ({ value: +(o.down === i) })), axes: o.axes || [0, 0, 0, 0], ...o.with });
const odd = (index, o) => pad(index, { ...o, with: { mapping: '', id: 'Keyboard' } });
let h = holder(); assert.equal(h.pick([null, null]), undefined); assert.equal(h.pick(undefined), undefined); assert.equal(h.pick([null, pad(1)]).index, 1);
assert.equal(h.pick([pad(0), pad(1)]).index, 1, 'the pad in use stays'); assert.equal(h.pick([pad(0, { down: 0 }), pad(1)]).index, 0, 'until another is touched'); assert.equal(h.pick([null, pad(1)]).index, 1, 'and the other takes over when it goes');
h = holder(); assert.equal(h.pick([odd(0, { axes: [-1, 0] })]), undefined, 'a strange device with a stuck axis does not steer'); assert.equal(h.pick([odd(0, { down: 3 })]).index, 0, 'a button wakes it'); assert.equal(h.pick([odd(0, { axes: [-1, 0] }), pad(2, { down: 7 })]).index, 2); assert.equal(h.pick([odd(0, { axes: [-1, 0] }), pad(2)]).index, 2, 'and it never takes over from a real pad');
assert.equal(maker('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'), 'sony'); assert.equal(maker('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)'), 'sony'); assert.equal(maker('Xbox 360 Controller (XInput STANDARD GAMEPAD)'), 'xbox'); assert.equal(maker('Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)'), 'xbox'); assert.equal(maker('Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)'), 'nintendo');
assert.equal(named('LB RB', 'sony'), 'L1 R1'); assert.equal(named('D-pad ←', 'sony'), 'D-pad ←'); assert.equal(named('A', 'nintendo'), 'B'); assert.equal(named('Stick', 'xbox'), 'Stick'); assert(slide(0, 60) === 0 && slide(2, 60) === 0 && slide(60, 60) === 1 && slide(-90, 60) === -1 && slide(30, 60) > .3 && slide(30, 60) < .5); console.log('gamepads and thumbs: ok');
