// Test of the Maravista plates in the engine (never uploaded)
episode({
  title: 'MARAVISTA\nTEST',
  tail: 0.3,
  text: 'one two three four five six',
  shots: [
    { from: 0, name: 'palm', captions: false, draw(t, lt, k) { const m = mv('palm', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { mvActor(x, m, 'dave', { mood: 'laugh', pose: 'wave', look: [0.6, 0] }); mvActor(x, m, 'gio', { style: 'buddy', mood: 'smug', pose: 'hips', look: [-0.6, 0] }); } }; } },
    { from: 3, name: 'pier', captions: false, draw(t, lt, k) { const m = mv('pier', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { mvActor(x, m, 'dave', { mood: 'shock', pose: 'panic' }); mvActor(x, m, 'gio', { style: 'buddy', mood: 'happy', pose: 'present' }); } }; } },
  ],
  sfx: () => [],
});
