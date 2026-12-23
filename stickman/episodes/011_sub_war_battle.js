// EPISODE 011: SUB WAR BATTLE, the bucket battle (23 Dec 2026). Team Dave (5 real commenters) against Team Gio (8 real commenters), the loser gets a giant bucket of purple paint.
// Owner rules: REGEL SUB WAR (only YouTube comments count and the video says so; real display names on screen, never invented, never padded; no "already in", no prizes;
// cartoon slapstick, a different war action each time: this one is the paint bucket; the real subscriber count on screen), REGEL EIGENAAR RUSTIG (calm: ONE narrator George,
// about 2.3 words a second, 3 soft sounds, one card per shot, no shake, captions high) and REGEL EIGENAAR ECHTE ASSETS (a real 3D world: the MARKET plaza of Maravista with a
// wooden gantry, a steel paint bucket, team flags and sandbag walls from mv_props_war.js; Dave and Gio stay 2D on top).
// Hook H5 (big number: 5 VS 8) with a riddle in frame 0 (who gets the bucket?). Comment triggers: (1) rate Dave's new look 1 to 10, (2) type your team. Loop: Dave looks up at a bigger bucket, the video starts with Dave looking up at a bucket.
// The voice does not say the team sizes: the numbers are on screen only, so a late name can be added with a free re-render.

const TEXT = 'Today is the big battle. Team Dave is small. Team Gio is big. Only real YouTube comments count, and these are the real names. Dave is outnumbered. So the loser gets the bucket. Three. Two. One. Splash. Team Gio wins. Dave is purple from head to toe. Rate his look, one to ten. Want a rematch? Subscribe, type your team, and send this to a friend. Next battle, a bigger bucket. Dave. Look up.';

// the real YouTube display names (Windsor, read 23 Dec 2026), first 20 per team (there are fewer)
const DAVE_T = ['@jasonwible645', '@CherrylynSaguid', '@LaraEyekonnnnnic', '@Ev4n1scut3', '@Pixoeditsstuff'];
const GIO_T = ['@mihaicondurache3288', '@DiegoBrando-e5k4i', '@zenhasny', '@A_Knight_0', '@NanuKhawas', '@armstanz4526', '@AliÖzol-v7k', '@ÖmerefeSensoy-p2v'];
const SUB_N = 49; // subscriber_count from Windsor, 23 Dec 2026
const PAINT = '#7b2ff0', PAINT_D = '#4d1796';

const WL = TEXT.split(/\s+/).map(w => w.toLowerCase().replace(/[^a-z0-9]/g, ''));
const WI = (p, n = 1) => { const q = p.toLowerCase().split(' ').map(w => w.replace(/[^a-z0-9]/g, '')).filter(Boolean); for (let i = 0; i + q.length <= WL.length; i++) if (q.every((w, j) => WL[i + j] === w) && --n === 0) return i; throw new Error('no phrase ' + p); };

const pop = (t, t0, d = 0.18) => clamp((t - t0) / d);
function txt(x, s, px, py, size, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > 960) x.scale(960 / w, 960 / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); x.textBaseline = 'alphabetic';
}
function step(x, n, s1, s2, k) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, 390); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-470, -165, 940, 330, 50); x.fill(); x.lineWidth = 13; x.strokeStyle = '#ffd21f'; x.stroke();
  ell(x, -325, 0, 106, 106, '#ffd21f', INK, 12);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = INK; x.font = '700 140px P'; x.fillText(String(n), -325, 10);
  x.fillStyle = '#fff'; x.font = '700 86px P'; x.fillText(s1, 120, s2 ? -55 : 4, 610);
  if (s2) { x.fillStyle = '#4ff0e0'; x.fillText(s2, 120, 62, 610); }
  x.restore(); x.textBaseline = 'alphabetic';
}
function commentBox(x, typed, k, t, py = 700) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, py); x.scale(sc, sc);
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-440, -100, 880, 200, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  ell(x, -335, 0, 58, 58, '#7b5cf0', INK, 8); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 56px P'; x.fillText('?', -335, 4);
  x.textAlign = 'left'; x.fillStyle = typed ? INK : '#9a96a8'; x.font = '700 70px P'; x.fillText(typed || 'Add a comment...', -250, 6, 650);
  if (Math.sin(t * 9) > 0) { const w = Math.min(650, x.measureText(typed).width); x.fillStyle = '#2f6fe0'; x.fillRect(-242 + w, -40, 8, 80); }
  x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}
function plane(x, px, py, s, rot) {
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s);
  path(x, [[-150, 10], [160, -90], [30, 120], [-10, 40]], '#ffffff', INK, 12); path(x, [[-10, 40], [160, -90], [-30, 90]], '#cfe2ff', INK, 9);
  x.restore();
}
function score(x, px, py, k, t) { // a row of 1 to 10 rating bubbles
  if (k <= 0) return; for (let i = 0; i < 10; i++) { const u = clamp(k * 1.6 - i * 0.08), s = back(u); x.save(); x.translate(px + (i - 4.5) * 98, py + Math.sin(t * 6 + i) * 6); x.scale(s, s); ell(x, 0, 0, 44, 44, ['#ff6b6b', '#ff9d3a', '#ffd21f', '#8fd070', '#4ff0e0'][Math.floor(i / 2)], INK, 7); x.fillStyle = INK; x.font = '700 44px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 0, 3); x.restore(); } x.textBaseline = 'alphabetic';
}
const typed = (full, t, t0, dur = 0.6) => full.slice(0, Math.floor(clamp((t - t0) / dur) * full.length));

// a shot: the plate of the plan shot and an overlay
const SH = (name, from, f, o = {}) => ({ from, name, plate: o.plate, capY: o.capY || 1280, draw(t, lt, k) {
  const m = mv(o.plate || name, k);
  return { c: m.c, bg: x => mvPlate(x, m), fg: x => f(x, m, t, lt, k) };
} });

// ---------- people ----------
const gioAt = (x, m, wx, wz, o, wy = 0) => actor(x, m.c, wx, wz, Object.assign({ style: 'buddy' }, o), wy);
const daveAt = (x, m, wx, wz, o, wy = 0) => actor(x, m.c, wx, wz, Object.assign({ style: 'dave' }, o), wy);

// purple paint runs down Dave from the cap (k 0..1 = how far down the paint has come)
function paintDave(x, m, k, t, o = {}) {
  if (k <= 0) return;
  const p = mvAt(m, 'dave'), hy = 1.56, look = o.look || [0, 0], mx = look[0] * 0.05, md = o.mood || 'neutral', op = md === 'shock' ? 1.2 : 1;
  billboard(x, m.c, [p.x, p.y, p.z], g => {
    const cut = lerp(2.2, -0.02, ease(clamp(k)));
    g.save(); g.beginPath(); g.rect(-1.2, cut, 2.4, 3); g.clip();
    [[[-0.14, 0.62], [-0.2, 0.32], [-0.22, 0.05]], [[0.14, 0.62], [0.2, 0.32], [0.22, 0.05]]].forEach(l => line(g, l, PAINT, 0.1));
    line(g, [[-0.19, 1.07], [-0.5, 0.88], [-0.42, 0.62]], PAINT, 0.1); line(g, [[0.19, 1.07], [0.5, 0.88], [0.42, 0.62]], PAINT, 0.1);
    g.beginPath(); g.moveTo(-0.22, 1.17); g.quadraticCurveTo(0, 1.22, 0.22, 1.17); g.bezierCurveTo(0.33, 1.05, 0.31, 0.75, 0.29, 0.56); g.quadraticCurveTo(0, 0.5, -0.29, 0.56); g.bezierCurveTo(-0.31, 0.75, -0.33, 1.05, -0.22, 1.17); g.closePath();
    g.fillStyle = PAINT; g.fill(); g.lineWidth = 0.03; g.strokeStyle = PAINT_D; g.stroke();
    ell(g, 0, hy, 0.43, 0.415, PAINT, PAINT_D, 0.03);
    g.beginPath(); g.moveTo(-0.4, hy + 0.21); g.bezierCurveTo(-0.35, hy + 0.58, 0.35, hy + 0.58, 0.4, hy + 0.21); g.closePath(); g.fillStyle = PAINT; g.fill(); g.lineWidth = 0.03; g.strokeStyle = PAINT_D; g.stroke();
    ell(g, 0.28, hy + 0.12, 0.05, 0.1, 'rgba(255,255,255,.4)', null, 0, 0.5); ell(g, -0.12, 1.0, 0.04, 0.16, 'rgba(255,255,255,.28)');
    // eyes stay visible
    [-1, 1].forEach(s => { ell(g, s * 0.155 + mx, hy + 0.035, 0.093, 0.105 * op, '#fff', INK, 0.024); ell(g, s * 0.155 + mx + look[0] * 0.035, hy + 0.035 + look[1] * 0.03, 0.04, 0.046, INK); });
    if (md === 'shock') ell(g, mx, hy - 0.22, 0.085, 0.11, '#4a0f1c', INK, 0.03);
    else if (md === 'happy' || md === 'laugh') ell(g, mx, hy - 0.2, 0.13, 0.09, '#4a0f1c', INK, 0.03);
    else if (md === 'worried') line(g, [[mx - 0.11, hy - 0.21], [mx - 0.04, hy - 0.17], [mx + 0.03, hy - 0.21], [mx + 0.11, hy - 0.17]], INK, 0.03);
    else line(g, [[mx - 0.08, hy - 0.17], [mx, hy - 0.2], [mx + 0.08, hy - 0.17]], INK, 0.03);
    g.restore();
    // drips below the paint front
    if (k < 1.0) for (let i = 0; i < 7; i++) { const dx = -0.38 + i * 0.13, len = 0.12 + rnd(i + 3) * 0.2; line(g, [[dx, cut + 0.02], [dx, cut - len]], PAINT, 0.05); ell(g, dx, cut - len, 0.036, 0.05, PAINT); }
    else for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; ell(g, -0.2 + i * 0.2, 0.55 - u * 0.5, 0.04, 0.06, PAINT); }
  });
}

// the two armies: real commenters (names are on the roster card, here they are people)
function army(x, m, t, mark, n, style, st, cols, sp) {
  const b = mvAt(m, mark), pts = [];
  for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), q = i % cols, inRow = Math.min(cols, n - r * cols); pts.push([b.x + (q - (inRow - 1) / 2) * sp + (r % 2) * sp * 0.5, b.z + r * 1.1, i]); }
  pts.sort((a, b2) => b2[1] - a[1]).forEach(([px, pz, i]) => actor(x, m.c, px, pz, Object.assign({ style }, st(i)), b.y));
}
const daveArmy = (x, m, t, st) => army(x, m, t, 'td', DAVE_T.length, 'dave', st, 5, 1.0);
const gioArmy = (x, m, t, st) => army(x, m, t, 'tg', GIO_T.length, 'buddy', st, 4, 1.15);
const hop = (t, i, a = 0.07) => Math.abs(Math.sin(t * 7 + i * 1.3)) * a;
const READY_D = (t) => i => ({ pose: 'idle', mood: 'worried', look: [0.3, 0.2], bob: Math.sin(t * 3 + i) * 0.01 });
const READY_G = (t) => i => ({ pose: i % 2 ? 'hips' : 'idle', mood: 'smug', look: [-0.3, 0.2] });
const CHEER = (t) => i => ({ pose: 'panic', mood: 'laugh', bob: hop(t, i, 0.1) });
const SAD = (t) => i => ({ pose: 'idle', mood: 'shock', look: [0.4, 0.1] });

function sweat(x, px, py, t, n = 3) { for (let i = 0; i < n; i++) { const u = (t * 2 + i / n) % 1; ell(x, px + (i - (n - 1) / 2) * 90 + Math.sin(i * 3) * 20, py - u * 110, 11, 18, '#8fd8ff', INK, 3); } }
const head = (m, mark, dy = 2.0) => { const p = mvAt(m, mark); return proj(m.c, [p.x, p.y + dy, p.z]); };
const OPEN = [[-0.62, 1.12, -0.98, 1.3], [0.62, 1.12, 0.98, 1.3]];

// the two of them under the gantry: od / og = options of Dave / Gio, ex = extra drawing, pd = paint on Dave (0..1)
const duo = (x, m, t, od, og, pd = 0) => {
  const d = mvAt(m, 'dave'), g = mvAt(m, 'gio');
  gioAt(x, m, g.x, g.z, Object.assign({ look: [-0.6, 0.3] }, og), g.y);
  daveAt(x, m, d.x, d.z, od, d.y);
  paintDave(x, m, pd, t, od);
  return [d, g];
};
const people = (name, from, od, og, extra, o = {}) => SH(name, from, (x, m, t, lt, k) => { const pd = o.paint ? o.paint(t, lt, k) : 0; const dd = duo(x, m, t, od(t, lt), og(t, lt), pd); if (extra) extra(x, m, t, lt, k, dd); }, o);

episode({
  title: '5 VS 8\nWHO GETS THE BUCKET?',
  titleEnd: 1.35,
  tail: 0.9,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: [['small', '#ff9d73'], [WI('Team Gio is') + 3, '#b49cff'], ['real', '#7ff0e6'], ['bucket', '#ffe04d'], ['Splash', '#b49cff'], ['purple', '#b49cff'], ['Look up', '#ffe04d']],
  shots: [
    // 1 hook: Dave under the swaying bucket, frame 0 already shows it
    people('hook', 0, (t) => ({ mood: 'worried', look: [0.15, 0.95] }), (t) => ({ mood: 'smug', pose: 'point', look: [-0.4, 0.5] }), (x, m, t, lt) => { const q = head(m, 'dave', 1.95); sweat(x, q[0], q[1] - 20, t, 3); }),
    // 2 and 3 the two armies, their sizes only on screen
    SH('dave5', WI('Team Dave'), (x, m, t, lt) => { daveArmy(x, m, t, SAD(t)); card(x, 'TEAM DAVE: 5', 540, 420, 100, '#ff7a59', INK, pop(t, at('Team Dave') + 0.05), 0); }),
    SH('gio8', WI('Team Gio is'), (x, m, t, lt) => { gioArmy(x, m, t, READY_G(t)); card(x, 'TEAM GIO: 8', 540, 420, 100, '#7b5cf0', '#ffffff', pop(t, at('Team Gio is') + 0.05), 0); }),
    // 4 only YouTube comments
    SH('only', WI('Only real'), (x, m, t, lt) => { daveArmy(x, m, t, READY_D(t)); gioArmy(x, m, t, READY_G(t)); duo(x, m, t, { mood: 'worried', look: [0.15, 0.95] }, { mood: 'smug', pose: 'present' }); card(x, 'YOUTUBE COMMENTS ONLY', 540, 420, 84, '#ff3b3b', '#ffffff', pop(t, at('Only real') + 0.05), 0); }),
    // 5 the real names (the roster card, names only, nothing invented)
    SH('names', WI('and these'), (x, m, t, lt) => { daveArmy(x, m, t, READY_D(t)); gioArmy(x, m, t, READY_G(t)); roster(x, lt, DAVE_T, GIO_T, 300); }),
    // 6 outnumbered
    people('out', WI('Dave is outnumbered'), (t) => ({ mood: 'shock', look: [0.4, 0.3], arms: OPEN }), (t) => ({ mood: 'smug', pose: 'hips', look: [-0.6, 0.2] }), (x, m, t, lt) => { card(x, '5 VS 8', 540, 420, 130, '#ffd21f', INK, pop(t, at('Dave is outnumbered') + 0.1), 0); }),
    // 7 the loser gets the bucket
    people('loser', WI('So the loser'), (t) => ({ mood: 'worried', look: [0.2, 0.9] }), (t) => ({ mood: 'laugh', pose: 'point', look: [-0.3, 0.9] }), (x, m, t, lt) => { card(x, 'LOSER GETS THE BUCKET', 540, 420, 76, '#ffffff', INK, pop(t, at('So the loser') + 0.1), 0); }),
    // 8 three, two, one
    people('count', WI('Three'), (t) => ({ mood: 'shock', look: [0.1, 0.95] }), (t) => ({ mood: 'smug', pose: 'thumb', look: [-0.4, 0.5] }), (x, m, t, lt) => {
      const n = t < at('Two') - 0.05 ? '3' : '2', t0 = n === '3' ? at('Three') : at('Two');
      txt(x, n, 540, 520, 330, '#ffe04d', pop(t, t0, 0.14), 0);
    }),
    // 9 splash: the bucket tips, the paint comes down
    people('splash', WI('One'), (t) => ({ mood: 'shock', look: [0.1, 0.95] }), (t) => ({ mood: 'laugh', pose: 'panic' }), (x, m, t, lt, k) => {
      const q = head(m, 'dave', 1.8), ts = at('Splash'); if (t < ts) txt(x, '1', 540, 520, 330, '#ff6b6b', pop(t, at('One'), 0.14), 0); else { splash(x, q[0], q[1], clamp((t - ts) / 1.0), '#8a45ff'); burst(x, 540, 560, 'SPLASH!', 0.95, clamp((t - ts) / 0.9)); }
    }, { paint: (t) => clamp((t - at('Splash') + 0.1) / 0.55) }),
    // 10 Team Gio wins, Dave is already purple
    SH('wins', WI('Team Gio wins'), (x, m, t, lt, k) => {
      daveArmy(x, m, t, SAD(t)); gioArmy(x, m, t, CHEER(t));
      duo(x, m, t, { mood: 'shock', look: [0.2, 0.5], arms: OPEN }, { mood: 'laugh', pose: 'panic', bob: hop(t, 1, 0.12) }, 1);
      card(x, 'TEAM GIO WINS', 540, 420, 100, '#7b5cf0', '#ffffff', pop(t, at('Team Gio wins') + 0.05), 0);
    }),
    // 11 purple from head to toe
    people('purple', WI('Dave is purple'), (t) => ({ mood: 'shock', look: [0.3, 0.2], arms: OPEN }), (t) => ({ mood: 'laugh', pose: 'point', look: [-0.6, 0.2] }), null, { paint: () => 1 }),
    // 12 rate his look
    people('rate', WI('Rate his'), (t) => ({ mood: 'worried', look: [0.2, 0.2], pose: 'hips' }), (t) => ({ mood: 'laugh', pose: 'present', look: [-0.6, 0.2] }), (x, m, t, lt) => {
      card(x, 'RATE DAVE 1 TO 10', 540, 420, 84, '#ffffff', INK, pop(t, at('Rate his') + 0.05), 0); score(x, 540, 640, clamp((lt - 0.7) / 1.3), t);
    }, { paint: () => 1 }),
    // 13 to 15 the three asks
    people('ask1', WI('Want a'), (t) => ({ mood: 'happy', look: [1, 0.1] }), (t) => ({ mood: 'happy', pose: 'present' }), (x, m, t, lt) => {
      subCounter(x, lt, SUB_N, 520, 'DAVE'); subscribe(x, clamp((t - at('Subscribe') + 0.1) / 0.7, 0.01, 1), 540, 850);
    }, { paint: () => 1 }),
    people('ask2', WI('type your'), (t) => ({ mood: 'happy', pose: 'point', look: [1, 0] }), (t) => ({ mood: 'happy', pose: 'present' }), (x, m, t, lt) => {
      step(x, 2, 'TYPE YOUR TEAM', 'ON YOUTUBE', pop(t, at('type your'))); commentBox(x, typed('TEAM DAVE', t, at('type your') + 0.2, 0.55), pop(t, at('type your') + 0.05), t, 680);
    }, { paint: () => 1 }),
    people('ask3', WI('send this'), (t) => ({ mood: 'happy', pose: 'thumb' }), (t) => ({ mood: 'laugh', pose: 'wave' }), (x, m, t, lt) => {
      step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('send this'))); const u = clamp((lt - 0.2) / 1.0); plane(x, lerp(220, 900, ease(u)), lerp(850, 720, u) - Math.sin(u * 3.1416) * 120, 0.7, -0.22 + u * 0.5);
    }, { paint: () => 1 }),
    // 16 next battle: the rig grows
    people('next', WI('Next battle'), (t) => ({ mood: 'worried', look: [0.3, 0.9] }), (t) => ({ mood: 'smug', pose: 'present', look: [-0.4, 0.5] }), (x, m, t, lt) => { card(x, 'BIGGER BUCKET', 540, 420, 110, '#ff6b6b', '#ffffff', pop(t, at('Next battle') + 0.1), 0); }, { paint: () => 1 }),
    // 17 Dave, look up (the last frame leads back into the first)
    people('look', WI('Dave Look'), (t, lt) => ({ mood: 'shock', look: [0.15, 0.98] }), (t, lt) => ({ mood: 'worried', look: [-0.2, 0.98] }), null, { paint: () => 1 }),
  ],
  sfx: () => [
    ['creak', at('Three') + 0.2], ['splash', at('Splash')], ['pop', at('Team Dave') + 0.05], ['ding', at('Rate his') + 0.7], ['pop', at('Subscribe') + 0.1], ['whoosh', at('Next battle')],
  ],
});
