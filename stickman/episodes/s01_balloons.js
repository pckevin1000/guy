// Story short 1: Dave buys ten thousand subscribers for five dollars. They are balloons.
// Voices: narrator, Dave, Gio and a salesman (one dialogue track). Loops from the last line back to the first.
// Original story and figures; only the genre (a fast one-story stickman short) is borrowed.

// ---------- little helpers ----------
const WORLD = () => cam({ x: 0, y: 1.7, z: 0.3, pitch: -0.03, f: 1100, cy: 1040 });
const blurBg = fn => x => fn(x, WORLD());
const dim = (x, a) => { x.fillStyle = `rgba(14,4,34,${a})`; x.fillRect(0, 0, W, H); };
const daveAt = (x, c, px, pz, o, py) => actor(x, c, px, pz, Object.assign({ style: 'dave' }, o), py);
const gioAt = (x, c, px, pz, o, py) => actor(x, c, px, pz, Object.assign({ style: 'buddy' }, o), py);
const crowdBg = (t, o = {}) => x => { plaza(x, o.hz || 660, t, o.dusk); horde(x, t, Object.assign({ hz: o.hz || 660, near: 5.4 }, o)); LIGHT = { x: 820, y: (o.hz || 660) - 330, col: [255, 230, 180], rays: 0.2, bloom: 0.16, top: '#3458d0', bot: '#ffa04a' }; };
// a paper five-dollar note
function note(x, px, py, s, rot) {
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s);
  x.fillStyle = '#9be3a0'; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.roundRect(-150, -75, 300, 150, 14); x.fill(); x.stroke();
  x.strokeStyle = '#2f7d46'; x.lineWidth = 6; x.strokeRect(-128, -54, 256, 108);
  x.fillStyle = '#2f7d46'; x.font = '700 80px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$5', 0, 6); x.restore(); x.textBaseline = 'alphabetic';
}
// the salesman's cart with its striped roof and price board
function cart(x, c, px, pz, t) {
  shadow(x, c, px, pz, 1.3);
  billboard(x, c, [px, 0, pz], g => {
    [-0.95, 0.95].forEach(w => line(g, [[w, 0.9], [w, 2.62]], '#7a4a2c', 0.09));
    for (let i = 0; i < 8; i++) path(g, [[-1.2 + i * 0.3, 2.95], [-0.9 + i * 0.3, 2.95], [-0.9 + i * 0.3, 2.6], [-1.05 + i * 0.3, 2.5], [-1.2 + i * 0.3, 2.6]], i % 2 ? '#fff6ea' : '#e8324a', INK, 0.025);
    path(g, [[-1.1, 0.25], [1.1, 0.25], [1.1, 1.0], [-1.1, 1.0]], '#c98a4a', INK, 0.05); line(g, [[-1.1, 0.62], [1.1, 0.62]], '#8a5a30', 0.03);
    [-0.7, 0.7].forEach(w => { ell(g, w, 0.22, 0.27, 0.27, '#3a2418', INK, 0.04); for (let k = 0; k < 6; k++) line(g, [[w, 0.22], [w + Math.cos(k * 1.047) * 0.23, 0.22 + Math.sin(k * 1.047) * 0.23]], '#d9b074', 0.035); });
    path(g, [[-0.98, 0.34], [0.98, 0.34], [0.98, 0.92], [-0.98, 0.92]], '#1b0d38', '#ffd34d', 0.045);
    label(g, '10,000 SUBS', 0, 0.75, 24, '#fff6b0'); label(g, 'ONLY $5', 0, 0.49, 28, '#7dff9a');
  });
}
// a cardboard box seen very close, with the small print that matters
function crateMacro(x, k) {
  const z = 1 + ease(k) * 0.55;
  x.save(); x.translate(540, 1000); x.scale(z, z); x.rotate(-0.04); x.translate(-540, -1000 - ease(k) * 130);
  x.fillStyle = '#c99560'; x.strokeStyle = INK; x.lineWidth = 14; x.beginPath(); x.roundRect(90, 520, 900, 880, 30); x.fill(); x.stroke();
  x.fillStyle = 'rgba(120,70,30,.28)'; x.fillRect(90, 520, 900, 130); x.fillStyle = 'rgba(255,240,200,.55)'; x.fillRect(460, 520, 160, 880);
  for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(90,50,20,.16)'; x.fillRect(110 + rnd(i) * 850, 540 + rnd(i + 3) * 830, 4 + rnd(i + 5) * 30, 4); }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = INK; x.font = '700 120px P'; x.fillText('10,000', 540, 770); x.font = '700 92px P'; x.fillText('SUBSCRIBERS', 540, 890);
  x.fillStyle = '#fff6ea'; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.roundRect(230, 1040, 620, 130, 16); x.fill(); x.stroke();
  x.fillStyle = '#c2235e'; x.font = '700 50px P'; x.fillText('PARTY BALLOONS', 540, 1088); x.fillStyle = INK; x.font = '700 30px P'; x.fillText('keep away from wind', 540, 1138);
  if (k > 0.45) { x.strokeStyle = '#ff2f55'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.ellipse(540, 1105, 390, 110, -0.03, -1.4, -1.4 + 6.4 * clamp((k - 0.45) / 0.35)); x.stroke(); }
  x.restore(); x.textBaseline = 'alphabetic';
}
// Dave's phone, very close
function phoneMacro(x, k) {
  const z = 1.02 + ease(k) * 0.1;
  x.save(); x.translate(540, 960); x.scale(z, z); x.rotate(0.03 * Math.sin(k * 9) * clamp(1 - k)); x.translate(-540, -960);
  x.fillStyle = '#1a1526'; x.strokeStyle = INK; x.lineWidth = 16; x.beginPath(); x.roundRect(200, 300, 680, 1380, 90); x.fill(); x.stroke();
  const g = x.createLinearGradient(0, 340, 0, 1640); g.addColorStop(0, '#2a1b66'); g.addColorStop(1, '#ff7a8a'); x.fillStyle = g; x.beginPath(); x.roundRect(230, 330, 620, 1320, 70); x.fill();
  x.fillStyle = '#0c0816'; x.beginPath(); x.roundRect(430, 350, 220, 56, 28); x.fill();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 150px P'; x.fillText('7:00', 540, 560);
  for (let i = 0; i < 4; i++) { const a = back(clamp((k - 0.12 - i * 0.13) / 0.14)); if (a <= 0) continue; x.save(); x.translate(540, 760 + i * 190); x.scale(a, a);
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.roundRect(-280, -75, 560, 150, 34); x.fill(); ell(x, -200, 0, 46, 46, '#e8262f'); path(x, [[-214, -22], [-214, 22], [-178, 0]], '#fff', null, 0);
    x.fillStyle = INK; x.font = '700 40px P'; x.fillText(i === 0 ? '+10,000' : ['New subscriber', 'New subscriber', 'New subscriber'][i - 1], 60, -22); x.fillStyle = '#6a6280'; x.font = '700 28px P'; x.fillText(i === 0 ? 'new subscribers' : 'just now', 60, 28); x.restore(); }
  x.restore(); x.textBaseline = 'alphabetic';
}
// Dave under a bunch of his own balloons
function dangle(x, c, px, pz, t, y, mood) {
  billboard(x, c, [px + Math.sin(t * 2) * 0.12, y, pz], g => {
    g.rotate(Math.sin(t * 2.3) * 0.12);
    const bunch = [[-0.85, 3.5], [0, 3.85], [0.85, 3.45], [-0.45, 4.35], [0.5, 4.45], [-1.25, 4.1], [1.25, 4.05]];
    bunch.forEach(([bx, by], i) => line(g, [[i % 2 ? 0.55 : -0.55, 1.72], [bx * 0.7, by - 0.9]], '#f4f0ff', 0.018));
    bunch.forEach(([bx, by], i) => { g.save(); g.translate(bx + Math.sin(t * 3 + i) * 0.05, by - 1.1 + Math.sin(t * 4 + i * 2) * 0.05); g.scale(0.62, 0.62); g.rotate(Math.sin(t * 2 + i) * 0.14); guy(g, { style: 'sub', mood: 'stare' }); gloss(g); g.restore(); });
    guy(g, { style: 'dave', mood: mood || 'shock', pose: 'panic' });
  });
}

const makeDaveHappy = makeSprite(g => guy(g, { style: 'dave', mood: 'shock', pose: 'panic' }));

episode({
  text: 'Dave woke up with ten thousand new subscribers. Yesterday, he had twelve. Ten thousand?! How?! Talent. But something was wrong. Not one of them blinked. Why does this one squeak? See, last night, at the funfair... Ten thousand subs! Five dollars! No refunds! Deal! He did not read the box. Dave... today is the windiest day of the year. No, no, no, no! All ten thousand of them left. Dave too. Gio! Help me! Sorry. I am not subscribed. He landed with exactly twelve. Real ones. Be number thirteen! He swore he would never cheat again. Until the next morning, when...',
  title: '10,000 SUBS\nOVERNIGHT?!',
  titleEnd: 1.6,
  tail: 0.5,
  maxWords: 2,
  maxChars: 14,
  // who is speaking: Gio purple, Dave teal, the salesman yellow, the narrator white
  colors: [['Ten thousand How', '#cdb4ff'], ['How', '#cdb4ff'], ['Talent', '#7ff0e6'], ['Why does this one squeak', '#cdb4ff'], ['Ten thousand subs Five dollars No refunds', '#ffe04d'], ['Deal', '#7ff0e6'], ['Dave today is the windiest day of the year', '#cdb4ff'], ['No no no no', '#7ff0e6'], ['Gio Help me', '#7ff0e6'], ['Sorry I am not subscribed', '#cdb4ff'], ['Be number thirteen', '#7ff0e6']],
  shots: [
    { from: 'Dave woke', name: 'horde', draw: (t, lt, k) => { const c = closeCam(0, 4.5, { dist: 3.5 - 0.35 * ease(k), y: 1.5, cy: 1090, f: 1500 }); return {
      bg: crowdBg(t, { happy: true }),
      fg: x => { daveAt(x, c, 0, 4.5, { mood: 'shock', pose: 'panic', bob: Math.abs(Math.sin(t * 8)) * 0.05 }); } }; } },
    { from: 'with ten thousand', name: 'fromAbove', draw: (t, lt, k) => ({
      bg: x => { plaza(x, 230, t); horde(x, t, { hz: 230, h: 8.5 + 2.5 * ease(k), near: 9, far: 150, happy: true, hole: 1.6, holeZ: 14 }); LIGHT = { x: 850, y: 120, col: [255, 230, 180], rays: 0.14, bloom: 0.14, top: '#3458d0', bot: '#ffa04a' }; },
      fg: x => { const s = 1400 / 14, y = 230 + 1400 * (8.5 + 2.5 * ease(k)) / 14; stamp(x, makeDaveHappy, 540, y, s * 1.5); card(x, 'DAVE', 540, y - s * 3.6, 44, '#16b8b0', '#fff'); subCounter(x, lt - 0.75, Math.round(lerp(12, 10012, easeOut((lt - 0.75) / 0.9))).toLocaleString('en-US'), 420); } }) },
    { from: 'Yesterday', name: 'yesterday', draw: (t, lt, k) => { const c = WORLD(); return {
      bg: x => { studio3d(x, c, t, {}); },
      fg: x => { actor(x, c, -1.0, 5.0, { style: 'grandpa', mood: 'happy', pose: 'wave' }); daveAt(x, c, 0, 4.6, { mood: 'worried', pose: 'idle', tilt: 0.08 }); actor(x, c, 1.05, 5.1, { style: 'fan', mood: 'happy', pose: 'thumb' }); subCounter(x, lt - 0.1, 12, 500); } }; } },
    { from: 'Ten thousand How', name: 'gioShock', blur: 11, draw: (t, lt, k) => { const c = closeCam(0.2, 4.6, { dist: 1.75 - 0.2 * ease(k), y: 1.48, cy: 900 }); c.sx = jolt(t, t - lt, 22); return {
      bg: blurBg((x, w) => beach3d(x, w, t)),
      fg: x => { gioAt(x, c, 0.2, 4.6, { mood: 'shock', pose: 'panic', noShadow: true }); } }; } },
    { from: 'How', name: 'gioGrab', blur: 7, draw: (t, lt, k) => { const c = closeCam(0, 4.6, { dist: 3.0, y: 1.2, cy: 1000, more: { pitch: 0.02 } }); return {
      bg: crowdBg(t, { happy: true, hz: 700 }),
      fg: x => { gioAt(x, c, 0, 4.6, { mood: 'shock', pose: 'panic', bob: Math.sin(t * 30) * 0.02 }); } }; } },
    { from: 'Talent', name: 'talent', blur: 10, draw: (t, lt, k) => { const c = closeCam(-0.05, 4.6, { dist: 1.9 - 0.25 * ease(k), y: 1.45, cy: 920 }); return {
      bg: crowdBg(t, { happy: true, hz: 640, dusk: true }),
      fg: x => { daveAt(x, c, -0.05, 4.6, { mood: 'smug', pose: 'thumb', shades: clamp(lt / 0.3), tilt: -0.1, noShadow: true }); if (lt > 0.3) sparkle(x, 830, 700, 42, t); } }; } },
    { from: 'But something', name: 'onePush', blur: 14, draw: (t, lt, k) => { const c = closeCam(0, 4.6, { dist: 2.5 - 1.25 * ease(k), y: 1.52, cy: 900 }); return {
      bg: crowdBg(t, { hz: 660, dusk: true }),
      fg: x => { dim(x, 0.34 * ease(k * 2)); balloon(x, c, 0, 4.6, t, { noShadow: true }); } }; } },
    { from: 'Not one', name: 'row', blur: 8, draw: (t, lt, k) => { const c = closeCam(0.45 - 0.9 * ease(k), 4.8, { dist: 3.1, y: 1.4, cy: 930 }); return {
      bg: crowdBg(t, { hz: 640, dusk: true }),
      fg: x => { dim(x, 0.18); [-1.9, -0.95, 0, 0.95, 1.9].forEach((px, i) => balloon(x, c, px, 4.8 + (i % 2) * 0.35, t, { noShadow: true })); card(x, 'BLINKS: 0', 540, 470, 76, '#14101f', '#ff5c5c', clamp((lt - 0.5) / 0.2)); } }; } },
    { from: 'Why does', name: 'poke', blur: 6, draw: (t, lt, k) => { const c = closeCam(0, 4.6, { dist: 3.1, y: 1.3, cy: 960 }); const u = clamp((lt - 0.35) / 0.25); return {
      bg: blurBg((x, w) => beach3d(x, w, t)),
      fg: x => { balloon(x, c, 0.55, 4.6, t, { squash: 0.35 * u }); gioAt(x, c, -0.62, 4.6, { mood: 'worried', flip: true, arms: [[-0.62, 1.2, -1.0 - 0.12 * u, 1.5], [0.36, 0.86, 0.34, 0.66]], lean: 0.1 * u, look: [1, 0.1] }); } }; } },
    { from: 'squeak', name: 'squeak', blur: 9, draw: (t, lt, k) => { const c = closeCam(0, 4.6, { dist: 1.7, y: 1.4, cy: 960 }); const sq = 0.55 * Math.abs(Math.cos(lt * 11)) * Math.max(0.35, 1 - lt); return {
      bg: blurBg((x, w) => beach3d(x, w, t)),
      fg: x => { balloon(x, c, 0, 4.6, t, { squash: sq, noShadow: true }); line(x, [[-40, 930 + Math.sin(t * 40) * 6], [150 + 40 * sq, 900]], INK, 40); ell(x, 190 + 40 * sq, 898, 56, 56, '#fff', INK, 16); burst(x, 700, 470, 'SQUEAK!', 1.15, clamp(lt / 1.0, 0.02, 1)); } }; } },
    { from: 'See last', name: 'fair', draw: (t, lt, k) => { const c = cam({ x: 0.4 - 0.8 * ease(k), y: 1.9, z: -0.6 + 0.9 * ease(k), pitch: -0.02, f: 1050, cy: 1060 }); return {
      bg: x => funfair3d(x, c, t),
      fg: x => { daveAt(x, c, -1.2 + 1.3 * k, 4.3, { mood: 'neutral', walk: t * 9, pose: 'sneak' }); funfairFront(x, t); } }; } },
    { from: 'Ten thousand subs', name: 'salesman', blur: 9, draw: (t, lt, k) => { const c = closeCam(0, 4.6, { dist: 2.0 - 0.3 * ease(k), y: 1.45, cy: 930 }); return {
      bg: blurBg((x, w) => funfair3d(x, w, t)),
      fg: x => { actor(x, c, 0, 4.6, { style: 'sales', mood: 'happy', pose: 'wave', tilt: Math.sin(t * 6) * 0.08, noShadow: true }); card(x, '10,000 SUBS!', 540, 330, 84, '#ffd34d', INK, clamp(lt / 0.2), -0.06); } }; } },
    { from: 'Five dollars', name: 'cart', blur: 4, draw: (t, lt, k) => { const c = cam({ x: 0.15, y: 0.9, z: 0.9, pitch: 0.09, f: 1250, cy: 790 }); return {
      bg: blurBg((x, w) => funfair3d(x, w, t)),
      fg: x => { cart(x, c, -0.4, 5.0, t); actor(x, c, 1.0, 4.7, { style: 'sales', mood: 'smug', pose: 'point', bob: Math.abs(Math.sin(t * 7)) * 0.06 }); const u = lt - (at('No refunds') - at('Five dollars')); card(x, 'NO REFUNDS!', 540, 290, 80, '#e8324a', '#fff', clamp(u / 0.18), 0.07); } }; } },
    { from: 'Deal', name: 'deal', blur: 9, draw: (t, lt, k) => { const c = closeCam(-0.2, 4.6, { dist: 2.3, y: 1.3, cy: 920 }); return {
      bg: blurBg((x, w) => funfair3d(x, w, t)),
      fg: x => { daveAt(x, c, -0.2, 4.6, { mood: 'happy', pose: 'present', flip: true, noShadow: true }); note(x, 800 - 120 * ease(k), 930 + Math.sin(t * 12) * 14, 1.1 + 0.2 * ease(k), -0.2 + 0.2 * k); if (lt > 0.2) sparkle(x, 790, 760, 34, t); } }; } },
    { from: 'He did', name: 'box', blur: 15, draw: (t, lt, k) => ({
      bg: blurBg((x, w) => funfair3d(x, w, t)),
      fg: x => { dim(x, 0.25); crateMacro(x, k); } }) },
    { from: 'Dave today', name: 'wind', draw: (t, lt, k) => { const c = WORLD(); c.sx = Math.sin(t * 21) * 7; return {
      bg: x => beach3d(x, c, t * 2.4),
      fg: x => { balloon(x, c, 1.05, 5.0, t, { rot: -0.25 + Math.sin(t * 9) * 0.12 }); balloon(x, c, -1.2, 5.4, t + 1, { rot: -0.3 + Math.sin(t * 8) * 0.12 }); gioAt(x, c, 0, 4.5, { mood: 'worried', pose: 'panic', lean: -0.08, rot: -0.07 }); beachFront(x, t * 2.4); gale(x, t, 1); card(x, 'WIND: 100%', 540, 450, 70, '#14101f', '#7ff6ff', clamp((lt - 0.7) / 0.2)); } }; } },
    { from: 'windiest', name: 'gust', blur: 9, draw: (t, lt, k) => { const c = closeCam(0, 4.5, { dist: 2.2 - 0.45 * ease(k), y: 1.45, cy: 940 }); c.sx = Math.sin(t * 34) * 9; return {
      bg: blurBg((x, w) => beach3d(x, w, t * 2.4)),
      fg: x => { balloon(x, c, 0.85, 5.1, t, { rot: -0.45 + Math.sin(t * 11) * 0.16 }); gioAt(x, c, -0.1, 4.5, { mood: 'shock', pose: 'panic', lean: -0.12, rot: -0.1, noShadow: true }); gale(x, t, 1); } }; } },
    { from: 'No no', name: 'noNo', blur: 8, draw: (t, lt, k) => { const c = closeCam(0, 4.6, { dist: 1.6, y: 1.48, cy: 930 }); c.sx = Math.sin(t * 55) * 14; return {
      bg: blurBg((x, w) => beach3d(x, w, t * 2.4)),
      fg: x => { floaters(x, t + 3, { n: 14, min: 90, max: 220, rise: 520, wind: 300 }); daveAt(x, c, 0, 4.6, { mood: 'shock', pose: 'panic', noShadow: true }); gale(x, t, 0.8); } }; } },
    { from: 'All ten', name: 'allGone', draw: (t, lt, k) => ({
      bg: x => { skyFull(x, t); LIGHT = { x: 790, y: 1420, col: [255, 210, 140], rays: 0.3, bloom: 0.2, top: '#2a2fb0', bot: '#ff8a4a' }; },
      fg: x => { floaters(x, t, { n: 150, min: 24, max: 190, rise: 230, wind: 60 }); card(x, '-10,000', 540, 470, 120, '#14101f', '#ff5c5c', clamp((lt - 0.6) / 0.2), -0.05); } }) },
    { from: 'Dave too', name: 'daveToo', draw: (t, lt, k) => { const c = cam({ x: 0, y: 1.7, z: 0, f: 1100, cy: 1060, noBoost: true }); return {
      bg: x => { skyFull(x, t, { sink: 260 * ease(k) }); LIGHT = { x: 790, y: 1420, col: [255, 210, 140], rays: 0.3, bloom: 0.2, top: '#2a2fb0', bot: '#ff8a4a' }; },
      fg: x => { floaters(x, t, { n: 40, min: 22, max: 60, rise: 200 }); dangle(x, c, 0, 6.0, t, -1.7 + 2.0 * ease(k), 'shock'); } }; } },
    { from: 'Gio Help', name: 'help', blur: 6, draw: (t, lt, k) => { const c = closeCam(0, 5, { dist: 3.6, y: 2.3, cy: 900 }); c.sx = Math.sin(t * 5) * 30; return {
      bg: x => { skyFull(x, t, { sink: 500 }); floaters(x, t, { n: 50, min: 40, max: 120, rise: 120 }); },
      fg: x => { dangle(x, c, 0, 5, t, 0, 'worried'); gale(x, t, 0.5); } }; } },
    { from: 'Sorry', name: 'sorry', blur: 3, draw: (t, lt, k) => { const c = cam({ x: -0.3, y: 0.8, z: 1.6, pitch: 0.14, f: 1150, cy: 1100 }); return {
      bg: blurBg((x, w) => rooftop3d(x, cam({ x: 0, y: 1.2, z: 0.3, pitch: 0.1, f: 1100, cy: 1040 }), t)),
      fg: x => { gioAt(x, c, -0.1, 4.6, { mood: 'neutral', pose: 'wave', look: [0.6, 0.8] }); x.save(); x.translate(820, 420 - 60 * k); x.scale(0.26, 0.26); x.translate(-540, -960); dangle(x, cam({ x: 0, y: 1.7, z: 0, f: 1100, cy: 960, noBoost: true }), 0, 5, t, 0, 'shock'); x.restore(); } }; } },
    { from: 'not subscribed', name: 'notSubbed', blur: 9, draw: (t, lt, k) => { const c = closeCam(0, 4.6, { dist: 1.8, y: 1.48, cy: 910 }); return {
      bg: blurBg((x, w) => rooftop3d(x, w, t)),
      fg: x => { gioAt(x, c, 0, 4.6, { mood: 'smug', pose: 'present', tilt: 0.09, noShadow: true }); card(x, 'NOT SUBSCRIBED', 540, 450, 66, '#3b3846', '#fff', clamp((lt - 0.45) / 0.2), -0.05); } }; } },
    { from: 'He landed', name: 'landed', draw: (t, lt, k) => { const c = WORLD(); const fall = clamp(lt / 0.55), down = lt > 0.55; c.sy = jolt(t, t - lt + 0.55, 46); return {
      bg: x => beach3d(x, c, t),
      fg: x => { actor(x, c, -1.15, 5.1, { style: 'grandpa', mood: down ? 'laugh' : 'shock', pose: down ? 'panic' : 'idle' }); actor(x, c, 1.15, 5.0, { style: 'fan', mood: down ? 'happy' : 'shock', pose: down ? 'wave' : 'idle' });
        daveAt(x, c, 0, 4.5, { mood: down ? 'dizzy' : 'shock', pose: down ? 'idle' : 'panic', crouch: down ? 0.2 * (1 - clamp((lt - 0.55) / 0.4)) : 0, noShadow: !down }, down ? 0 : 3.2 * (1 - fall * fall));
        if (down) { puffs(x, c, 0.5, 0.15, 4.4, t, '240,210,160'); puffs(x, c, -0.2, 0.15, 4.4, t + 0.3, '240,210,160'); } beachFront(x, t); subCounter(x, lt - 0.8, 12, 470); } }; } },
    { from: 'Real ones', name: 'real', blur: 9, draw: (t, lt, k) => { const c = closeCam(0, 4.8, { dist: 2.5, y: 1.4, cy: 940 }); return {
      bg: blurBg((x, w) => beach3d(x, w, t)),
      fg: x => { actor(x, c, -0.55, 4.8, { style: 'grandpa', mood: 'happy', pose: 'thumb', noShadow: true }); actor(x, c, 0.55, 4.8, { style: 'fan', mood: 'laugh', pose: 'thumb', flip: true, noShadow: true }); card(x, 'REAL', 540, 460, 130, '#2fbf6a', '#fff', clamp(lt / 0.18), -0.09); } }; } },
    { from: 'Be number', name: 'thirteen', blur: 10, draw: (t, lt, k) => { const c = closeCam(0, 4.6, { dist: 2.1 - 0.35 * ease(k), y: 1.35, cy: 920 }); return {
      bg: blurBg((x, w) => beach3d(x, w, t)),
      fg: x => { daveAt(x, c, 0, 4.6, { mood: 'happy', pose: 'thumb', noShadow: true }); subCounter(x, lt - 0.05, lt > 0.75 ? 13 : 12, 400); subscribe(x, clamp((lt - 0.2) / 1.2), 540, 1560); } }; } },
    { from: 'He swore', name: 'swore', draw: (t, lt, k) => { const c = closeCam(0, 4.6, { dist: 3.3 - 0.4 * ease(k), y: 1.35, cy: 1000 }); return {
      bg: blurBg((x, w) => studio3d(x, w, t, { count: 13 })),
      fg: x => { daveAt(x, c, 0, 4.6, { mood: 'neutral', arms: [[-0.38, 0.88, -0.4, 0.62], [0.44, 0.78, 0.04, 0.96]], noShadow: true }); billboard(x, c, [0, 2.42 + Math.sin(t * 4) * 0.04, 4.6], g => { ell(g, 0, 0, 0.34, 0.09, null, INK, 0.085); ell(g, 0, 0, 0.34, 0.09, null, '#ffe04d', 0.05); }); } }; } },
    { from: 'Until', name: 'morning', blur: 12, draw: (t, lt, k) => ({
      bg: blurBg((x, w) => studio3d(x, w, t, { count: 13 })),
      fg: x => { dim(x, 0.3); phoneMacro(x, k); } }) },
  ],
  sfx: () => {
    const q = (p, n) => at(p, n);
    return [['horn', 0.05], ['ding', q('with ten thousand')], ['slide', q('Yesterday')], ['ooh', q('Ten thousand How')], ['click', q('Talent') + 0.3], ['slide', q('But something')], ['squawk', q('squeak')], ['whoosh', q('See last')], ['bell', q('Ten thousand subs')], ['bonk', q('No refunds')], ['ding', q('Deal')], ['whoosh', q('He did')], ['whoosh', q('Dave today')], ['slide', q('No no')], ['whoosh', q('All ten')], ['slide', q('Dave too')], ['siren', q('Gio Help')], ['pop', q('not subscribed') + 0.5], ['thud', q('He landed') + 0.55], ['ding', q('Real ones')], ['click', q('Be number') + 0.85], ['ding', q('Until') + 0.3]];
  },
});
