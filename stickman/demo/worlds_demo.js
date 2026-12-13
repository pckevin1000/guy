// Demo of the worlds in worlds.js (owner, 13 December 2026: never the same city or buildings twice in a row).
// Not an episode: nothing here is uploaded.
const view = (o = {}) => cam(Object.assign({ x: 0, y: 1.75, z: -1.6, pitch: -0.04, f: 1100, cy: 1030 }, o));
const two = (x, c, t, a = {}, b = {}) => { actor(x, c, -0.7, 4.6, Object.assign({ style: 'dave', pose: 'wave', mood: 'happy', bob: Math.abs(Math.sin(t * 6)) * 0.05 }, a)); actor(x, c, 0.75, 4.8, Object.assign({ style: 'buddy', pose: 'present', mood: 'laugh' }, b)); };
const shot = (name, from, world, a, b, co) => ({ name, from, captions: false, blur: 1, draw(t, lt, k) { const c = view(Object.assign({ x: lerp(-0.25, 0.25, k) }, co)); return { c, bg: x => world(x, c, t), fg: x => two(x, c, t, a, b) }; } });
episode({
  tail: 3,
  text: 'one two three four five six seven eight',
  shots: [
    shot('beach', 0, beach3d, { shades: 1 }, {}, { pitch: -0.02 }),
    shot('rooftop', 1, rooftop3d, { pose: 'thumb' }, { pose: 'hips', mood: 'smug' }),
    shot('swamp', 2, bayou3d, { pose: 'panic', mood: 'shock' }, {}),
    shot('winter', 3, winter3d, {}, { pose: 'idle', mood: 'happy' }),
    shot('funfair', 4, funfair3d, { pose: 'point', mood: 'shock' }, {}),
    shot('studio', 5, (x, c, t) => studio3d(x, c, t, { count: 2 }), { pose: 'thumb' }, { pose: 'hips', mood: 'smug' }, { pitch: -0.02, z: -2.1 }),
    { name: 'army', from: 6, captions: false, blur: 1, draw(t, lt, k) { const c = view({ y: 3.4, z: -2.2, pitch: -0.2 }); return { c, bg: x => beach3d(x, c, t), fg: x => { crowd(x, c, t, Array.from({ length: 8 }, (_, i) => 'PLAYER ' + (i + 1)), 'dave', -2.3, -0.5, 4.2, 9); crowd(x, c, t, Array.from({ length: 8 }, (_, i) => 'PLAYER ' + (i + 9)), 'buddy', 0.5, 2.3, 4.2, 9); subCounter(x, lt, 2, 520); } }; } },
    { name: 'roster', from: 7, captions: false, blur: 6, draw(t, lt, k) { const c = view({ y: 2.2 }); const names = a => Array.from({ length: 20 }, (_, i) => 'PLAYER ' + (i + a)); return { c, bg: x => beach3d(x, c, t), fg: x => roster(x, lt + 3, names(1), names(21)) }; } },
  ],
  sfx: () => [],
});
