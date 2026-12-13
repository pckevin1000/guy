// Demo of the worlds in worlds.js (owner, 13 December 2026: never the same city or buildings twice in a row).
// Not an episode: nothing here is uploaded. Each world = background (bg) + its ...Front layer (last thing in fg).
const view = (o = {}) => cam(Object.assign({ x: 0, y: 1.7, z: 0.3, pitch: -0.03, f: 1100, cy: 1040 }, o));
const two = (x, c, t, a = {}, b = {}) => { actor(x, c, -0.58, 4.5, Object.assign({ style: 'dave', pose: 'wave', mood: 'happy', bob: Math.abs(Math.sin(t * 6)) * 0.05 }, a)); actor(x, c, 0.62, 4.7, Object.assign({ style: 'buddy', pose: 'present', mood: 'laugh' }, b)); };
const shot = (name, from, world, front, a, b) => ({ name, from, captions: false, draw(t, lt, k) { const c = view({ x: lerp(-0.14, 0.14, k), z: lerp(0.25, 0.45, k) }); return { c, bg: x => world(x, c, t), fg: x => { two(x, c, t, a, b); front(x, t); } }; } });
const names = (n, a = 1) => Array.from({ length: n }, (_, i) => 'PLAYER ' + (i + a));
episode({
  tail: 3,
  text: 'one two three four five six seven eight',
  shots: [
    shot('beach', 0, beach3d, beachFront, { shades: 1 }, {}),
    shot('rooftop', 1, rooftop3d, rooftopFront, { pose: 'thumb' }, { pose: 'hips', mood: 'smug' }),
    shot('swamp', 2, bayou3d, bayouFront, { pose: 'panic', mood: 'shock' }, {}),
    shot('winter', 3, winter3d, winterFront, {}, { pose: 'idle', mood: 'happy' }),
    shot('funfair', 4, funfair3d, funfairFront, { pose: 'point', mood: 'shock' }, {}),
    shot('studio', 5, (x, c, t) => studio3d(x, c, t, { count: 2 }), studioFront, { pose: 'thumb' }, { pose: 'hips', mood: 'smug' }),
    // the subscriber war tools, with placeholder names (episodes use REAL commenter names only)
    { name: 'army', from: 6, captions: false, draw(t, lt, k) { const c = view({ y: 3.4, z: -2.2, pitch: -0.2 }); return { c, bg: x => beach3d(x, c, t), fg: x => { crowd(x, c, t, names(8), 'dave', -2.3, -0.5, 4.2, 9); crowd(x, c, t, names(8, 9), 'buddy', 0.5, 2.3, 4.2, 9); subCounter(x, lt, 2, 520); } }; } },
    { name: 'roster', from: 7, captions: false, blur: 6, draw(t, lt, k) { const c = view({ y: 2.2 }); return { c, bg: x => funfair3d(x, c, t), fg: x => roster(x, lt + 3, names(20), names(20, 21)) }; } },
  ],
  sfx: () => [],
});
