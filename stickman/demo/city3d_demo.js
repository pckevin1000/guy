// Demo of the 3D avenue set (owner, 13 December 2026: "sometimes stick figures in 3D worlds with depth").
// Not an episode: nothing here is uploaded.
const look = (tx, tz, R, yaw, y, o = {}) => cam(Object.assign({ x: tx - R * Math.sin(yaw), z: tz - R * Math.cos(yaw), yaw, y, f: 1100 }, o));
episode({
  title: 'VICE CITY\nIN 3D',
  tail: 0.4,
  text: 'one two three four',
  shots: [
  { from: 0, name: 'fly', blur: 1, captions: false, draw(t, lt, k) {
    const e = ease(k);
    const c = cam({ x: lerp(1.6, 0, e), y: lerp(7.5, 1.9, e), z: lerp(-7, 0.6, e), pitch: lerp(-0.22, 0.01, e), f: 1100, cy: 1010 });
    const dz = lerp(9, 5.2, e);
    return { c, bg: x => city3d(x, c, t), fg: x => {
      actor(x, c, 0, dz, { pose: 'idle', mood: k > 0.7 ? 'happy' : 'neutral', walk: k < 0.92 ? lt * 9 : undefined, look: [0, 0] });
    } };
  } },
  { from: 1, name: 'orbit', blur: 2, captions: false, draw(t, lt, k) {
    const c = look(0, 7, lerp(5.6, 4.8, k), lerp(-0.5, 0.5, ease(k)), 1.75, { cy: 1040 });
    return { c, bg: x => city3d(x, c, t), fg: x => {
      const folk = [[-0.75, 7.3, { style: 'buddy', pose: 'present', mood: 'laugh', tilt: Math.sin(lt * 9) * 0.05 }], [0.75, 6.8, { style: 'dave', pose: 'panic', mood: 'shock', look: [0, 1] }]];
      folk.sort((a, b) => depth(c, [b[0], 1, b[1]]) - depth(c, [a[0], 1, a[1]])).forEach(f => actor(x, c, f[0], f[1], f[2]));
    } };
  } },
  { from: 2, name: 'drive', blur: 1, captions: false, draw(t, lt, k) {
    const e = ease(k), cz = lerp(17, 5.0, e);
    const c = cam({ x: lerp(-2.2, -1.5, k), y: lerp(2.4, 1.9, k), z: -2.6, yaw: 0.14, pitch: -0.05, f: 1150, cy: 1040 });
    return { c, bg: x => city3d(x, c, t), fg: x => {
      car(x, c, { x: lerp(-0.5, 0.1, e), z: cz, h: -Math.PI / 2 + 0.55, spin: t * 14, shake: Math.sin(t * 40) * 0.008, driver: { style: 'dave', mood: 'happy', shades: 1 } });
    } };
  } },
  ],
  sfx: () => [['whoosh', 0.1], ['pop', 1.0], ['whoosh', 2.55], ['ding', 2.8], ['whoosh', 4.6], ['engine', 4.7, 6.9], ['horn', 5.9]],
});
