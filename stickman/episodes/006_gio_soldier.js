// Episode 006: GIO'S FIRST SOLDIER (18 December 2026). First episode in the owner's own 3D set MARAVISTA (maravista/, plates from
// mv_render.js). Gio goes hunting for his first soldier at three Maravista places and finds nobody; Dave has the 3 real ones
// (handles read from YouTube on 18 December). Ends with the sub war ask and runs back into the first picture.
// Voices: narrator, Gio, Dave, a stranger and a pirate (one dialogue track).

STYLES.pirate = { shirt: '#8c2a38', shade: '#661c27', hat: 'pirate', hatCol: '#2a2230', mustache: true };
STYLES.fan1 = { shirt: '#35c27a', shade: '#259a5f', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.fan2 = { shirt: '#f2c230', shade: '#c79a14', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.fan3 = { shirt: '#4aa3ff', shade: '#2f7fd8', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.kid = { shirt: '#ff8fb8', shade: '#d96a95', hat: 'helmet', hatCol: '#ffd34d' };
const HANDLES = ['@jasonwible645', '@CherrylynSaguid', '@LaraEyekonnnnnic']; // read from YouTube, 18 December

const pop = (t, t0, d = 0.18) => clamp((t - t0) / d);
const dim = (x, a) => { x.fillStyle = `rgba(14,4,34,${a})`; x.fillRect(0, 0, W, H); };
function txt(x, s, px, py, size, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > 960) x.scale(960 / w, 960 / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); x.textBaseline = 'alphabetic';
}
const gio = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'buddy' }, o), dx, dz);
const dave = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'dave' }, o), dx, dz);
const tagAt = (x, m, mark, h, s, bg, k = 1, size = 38) => { const p = mvScreen(m, mark, h); card(x, s, clamp(p[0], 250, 830), p[1], size, bg, '#fff', k); };

// the hand-made sign Gio carries around
function sign(x, m, mark, dx = 0, dz = 0, t = 0) {
  mvBillboard(x, m, mark, g => {
    line(g, [[0, 0], [0, 1.55]], '#8a5a30', 0.09);
    g.save(); g.translate(0, 1.8 + Math.sin(t * 3) * 0.02); g.rotate(-0.06); rbox(g, -0.75, -0.42, 1.5, 0.84, 0.08, '#fff6ea', INK, 0.05); label(g, 'SOLDIER', 0, 0.13, 26, '#e8263f'); label(g, 'WANTED', 0, -0.19, 26, '#e8263f'); g.restore();
  }, dx, 0, dz);
}
// the skateboard (his whole army budget)
function board(x, m, mark, dx = 0, dz = 0, t = 0) {
  mvBillboard(x, m, mark, g => {
    g.save(); g.translate(0, 0.13 + Math.abs(Math.sin(t * 5)) * 0.015); g.rotate(0.1);
    rbox(g, -0.5, -0.06, 1.0, 0.12, 0.06, '#ffd21f', INK, 0.035); ell(g, -0.3, -0.11, 0.07, 0.07, '#fff', INK, 0.03); ell(g, 0.3, -0.11, 0.07, 0.07, '#fff', INK, 0.03);
    g.restore();
  }, dx, 0, dz);
}
// a tumbleweed rolling past the marks (a pure function of t so the loop closes)
function weed(x, m, t, mark = 'gio', span = 8, dz = 1.6) {
  const u = (((t * 0.35) % 1) + 1) % 1, p = mvAt(m, mark);
  billboard(x, m.c, [p.x - span / 2 + u * span, p.y + 0.32 + Math.abs(Math.sin(u * 20)) * 0.24, p.z + dz], g => { g.rotate(-u * 34); for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 0.22 + rnd(i) * 0.1; g.beginPath(); g.arc(Math.cos(a) * 0.05, Math.sin(a) * 0.05, r, a, a + 3.6); g.strokeStyle = i % 2 ? '#8a6a3a' : '#c49a54'; g.lineWidth = 0.028; g.stroke(); } });
}
// the 3 steps, same look as the sub war videos
function step(x, n, s1, s2, k) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, 430); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-470, -175, 940, 350, 50); x.fill(); x.lineWidth = 13; x.strokeStyle = '#ffd21f'; x.stroke();
  ell(x, -325, 0, 108, 108, '#ffd21f', INK, 12);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = INK; x.font = '700 140px P'; x.fillText(String(n), -325, 10);
  x.fillStyle = '#fff'; x.font = '700 88px P'; x.fillText(s1, 120, s2 ? -55 : 4, 610);
  if (s2) { x.fillStyle = '#4ff0e0'; x.fillText(s2, 120, 62, 610); }
  x.restore(); x.textBaseline = 'alphabetic';
}
function commentBox(x, typed, k, t) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, 800); x.scale(sc, sc);
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-440, -110, 880, 220, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  ell(x, -330, 0, 62, 62, '#7b5cf0', INK, 8); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 60px P'; x.fillText('?', -330, 4);
  x.textAlign = 'left'; x.fillStyle = typed ? INK : '#9a96a8'; x.font = '700 76px P'; x.fillText(typed || 'Add a comment...', -240, 6, 640);
  if (Math.sin(t * 9) > 0) { const w = Math.min(640, x.measureText(typed).width); x.fillStyle = '#2f6fe0'; x.fillRect(-232 + w, -44, 8, 88); }
  x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}
function plane(x, px, py, s, rot) {
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s);
  path(x, [[-150, 10], [160, -90], [30, 120], [-10, 40]], '#ffffff', INK, 12); path(x, [[-10, 40], [160, -90], [-30, 90]], '#cfe2ff', INK, 9);
  x.restore();
}

episode({
  title: 'GIO NEEDS\nA SOLDIER',
  titleEnd: 2.7,
  tail: 0.55,
  maxWords: 2,
  maxChars: 14,
  text: 'Gio has zero soldiers. So he goes hunting for one. I only need one. How hard can it be? Stop one. The pier. Join my army! What army? Stop two. A pirate ship. Captain! Join Team Gio! Do ye have a ship? I have a skateboard. Stop three. A stage. SOLDIERS! Nothing. Not even an echo. Need a soldier, Gio? I have 3. Never! One person can fix this. You. One: subscribe. Two: type TEAM GIO under this video. Three: send it to one friend. Next battle, December 23. Please?',
  colors: [['I only need one How hard can it be', '#cdb4ff'], ['Join my army', '#cdb4ff'], ['What army', '#ffe04d'], ['Captain Join Team Gio', '#cdb4ff'], ['Do ye have a ship', '#ffb86b'], ['I have a skateboard', '#cdb4ff'],
    [50, '#cdb4ff'], ['Need a soldier Gio I have 3', '#7ff0e6'], ['Never', '#cdb4ff'], ['Please', '#cdb4ff']],
  shots: [
    // ----- 1. hook: Gio with his sign on the pier -----
    { from: 0, name: 'hook', draw(t, lt, k) { const m = mv('hook', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { sign(x, m, 'gio', 1.25, 0.2, t); gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [0, 0.1], tilt: Math.sin(t * 3) * 0.03 }); weed(x, m, t, 'gio', 9, 2.4); } }; } },
    { from: 'I only', name: 'easy', blur: 6, draw(t, lt, k) { const m = mv('easy', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [0, 0], noShadow: true }); } }; } },
    // ----- 2. stop one: the pier -----
    { from: 'Stop one', name: 'stop1', draw(t, lt, k) { const m = mv('stop1', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { const u = clamp(lt / 1.6); gio(x, m, 'gio', { pose: 'hips', mood: 'smug' }); mvActor(x, m, 'kid', { style: 'kid', pose: 'idle', mood: 'happy', walk: lt * 8, look: [-1, 0] }, lerp(2.4, 0, ease(u)), 0); txt(x, 'STOP 1', 540, 330, 120, '#ffe04d', pop(t, at('Stop one')), -0.05); } }; } },
    { from: 'Join my', name: 'join', blur: 2, draw(t, lt, k) { const m = mv('join', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'present', mood: 'happy', look: [-1, 0] }); mvActor(x, m, 'kid', { style: 'kid', pose: 'idle', mood: t > at('What army') ? 'worried' : 'happy', look: [1, 0] }, 0, 0); if (t > at('What army')) txt(x, 'WHAT ARMY?', 540, 420, 100, '#ffe04d', pop(t, at('What army')), 0.04); } }; } },
    // ----- 3. stop two: the pirate ship -----
    { from: 'Stop two', name: 'stop2', draw(t, lt, k) { const m = mv('stop2', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { mvActor(x, m, 'pirate', { style: 'pirate', pose: 'hips', mood: 'smug', look: [-1, 0], flip: true }); gio(x, m, 'gio', { pose: 'hips', mood: 'smug' }); txt(x, 'STOP 2', 540, 330, 120, '#ffe04d', pop(t, at('Stop two')), -0.05); } }; } },
    { from: 'Captain', name: 'captain', blur: 3, draw(t, lt, k) { const m = mv('captain', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'present', mood: 'happy', look: [1, 0] }); mvActor(x, m, 'pirate', { style: 'pirate', pose: 'hips', mood: t > at('Do ye') ? 'smug' : 'neutral', flip: true, look: [-1, 0] }); if (t > at('Do ye')) txt(x, 'A SHIP?', 540, 420, 110, '#ffb86b', pop(t, at('Do ye')), 0.04); } }; } },
    { from: 'I have a', name: 'skate', blur: 6, draw(t, lt, k) { const m = mv('skate', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { board(x, m, 'gio', -0.5, 0.0, t); gio(x, m, 'gio', { pose: 'present', mood: 'worried', tilt: Math.sin(t * 4) * 0.03, noShadow: true }); txt(x, 'A SKATEBOARD.', 540, 380, 100, '#fff', pop(t, at('skateboard') - 0.1), -0.04); } }; } },
    // ----- 4. stop three: the stage -----
    { from: 'Stop three', name: 'stop3', draw(t, lt, k) { const m = mv('stop3', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'hips', mood: 'worried', look: [0, 0.2] }); txt(x, 'STOP 3', 540, 330, 120, '#ffe04d', pop(t, at('Stop three')), -0.05); } }; } },
    { from: 50, name: 'shout', blur: 5, draw(t, lt, k) { const m = mv('shout', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'panic', mood: 'effort', bob: Math.abs(Math.sin(t * 9)) * 0.05, noShadow: true }); const e = t - at(50); [0, 1, 2].forEach(i => txt(x, 'SOLDIERS!', 540, 300 + i * 110, 120 - i * 18, '#cdb4ff', pop(e, i * 0.22, 0.12) * clamp(1 - (e - 1.2 - i * 0.1) / 0.6))); } }; } },
    { from: 'Nothing', name: 'echo', draw(t, lt, k) { const m = mv('echo', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'present', mood: 'worried', look: [Math.sin(t * 2.5), 0.3], tilt: Math.sin(t * 4) * 0.04 }); weed(x, m, t + 0.4, 'gio', 10, 2.8); txt(x, 'NOTHING.', 540, 330, 130, '#ff5c5c', pop(t, at('Nothing'))); } }; } },
    // ----- 5. Dave and his 3 real soldiers -----
    { from: 'Need a', name: 'dave', blur: 2, draw(t, lt, k) { const m = mv('dave', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { [['s3', 'fan3', 2], ['s2', 'fan2', 1], ['s1', 'fan1', 0]].forEach(([mk, st, i]) => { mvActor(x, m, mk, { style: st, pose: ['wave', 'thumb', 'panic'][i], mood: 'happy', bob: Math.abs(Math.sin(t * 7 + i)) * 0.1 }); tagAt(x, m, mk, [2.5, 3.2, 2.5][i], HANDLES[i], '#16b8b0', pop(t, at('I have 3') + 0.1 + i * 0.3), 34); }); dave(x, m, 'dave', { pose: 'hips', mood: 'smug', look: [-1, 0] }); gio(x, m, 'gio', { pose: 'idle', mood: 'worried', look: [1, 0] }); } }; } },
    { from: 'Never', name: 'never', blur: 5, draw(t, lt, k) { const m = mv('never', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'panic', mood: 'shock', tilt: Math.sin(t * 25) * 0.025, noShadow: true }); txt(x, 'NEVER!', 540, 360, 150, '#ff5c5c', pop(t, at('Never')), -0.05); } }; } },
    // ----- 6. the ask -----
    { from: 'One person', name: 'you', blur: 7, draw(t, lt, k) { const m = mv('you', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dim(x, 0.25); gio(x, m, 'gio', { pose: 'point', mood: 'happy', look: [0, 0], noShadow: true }); if (t > at('You')) txt(x, 'YOU.', 540, 560, 150, '#ffe04d', pop(t, at('You')), 0.04); } }; } },
    { from: 'One subscribe', name: 'step1', blur: 7, draw(t, lt, k) { const m = mv('steps', 0); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'point', mood: 'happy', noShadow: true }); step(x, 1, 'SUBSCRIBE', '', pop(t, at('One subscribe'))); subscribe(x, clamp((t - at('One subscribe') - 0.15) / 1.0, 0.01, 1), 540, 750); } }; } },
    { from: 'Two type', name: 'step2', blur: 7, draw(t, lt, k) { const m = mv('steps', 0); const full = 'TEAM GIO', n = Math.floor(clamp((t - at('type TEAM GIO') - 0.3) / 0.7) * full.length); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'thumb', mood: 'laugh', noShadow: true }); step(x, 2, 'COMMENT', 'TEAM GIO', pop(t, at('Two type'))); commentBox(x, full.slice(0, n), pop(t, at('type')), t); } }; } },
    { from: 'Three send', name: 'step3', blur: 7, draw(t, lt, k) { const m = mv('steps', 0); const u = clamp((t - at('send') - 0.3) / 0.9); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'wave', mood: u > 0.9 ? 'shock' : 'happy', noShadow: true }); step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('Three send'))); plane(x, lerp(330, 830, ease(u)), lerp(1000, 940, u) - Math.sin(u * 3.1416) * 260, 0.75, -0.25 + u * 0.6); } }; } },
    { from: 'Next battle', name: 'date', blur: 6, draw(t, lt, k) { const m = mv('steps', 0); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dim(x, 0.3); gio(x, m, 'gio', { pose: 'present', mood: 'worried', noShadow: true }); card(x, 'NEXT BATTLE: DEC 23', 540, 420, 70, '#ff2f55', '#fff', pop(t, at('December') - 0.1), -0.03); card(x, 'FIRST 20 PER TEAM', 540, 570, 64, '#ffd21f', INK, pop(t, at('Next battle') + 0.3), 0.03); } }; } },
    // ----- 7. back to the pier (the loop) -----
    { from: 'Please', name: 'loop', draw(t, lt, k) { const tt = t - DUR; const m = mv('loop', 0); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { sign(x, m, 'gio', 1.25, 0.2, tt); gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [0, 0.1], tilt: Math.sin(tt * 3) * 0.03 }); weed(x, m, tt, 'gio', 9, 2.4); txt(x, 'PLEASE?', 540, 560, 130, '#cdb4ff', pop(t, at('Please')), 0.05); } }; } },
  ],
  sfx: () => [
    ['pop', 0.3], ['whoosh', at('Stop one')], ['pop', at('What army')], ['whoosh', at('Stop two')], ['bonk', at('Do ye')], ['whoosh', at('Stop three')], ['crash', at(50)],
    ['ooh', at('Nothing')], ['whoosh', at('Need a')], ['pop', at('I have 3') + 0.1], ['pop', at('I have 3') + 0.4], ['pop', at('I have 3') + 0.7], ['bonk', at('Never')], ['click', at('One subscribe') + 0.7],
    ['ding', at('type TEAM GIO') + 1.0], ['whoosh', at('send') + 0.3], ['ooh', at('Please')],
  ],
});
