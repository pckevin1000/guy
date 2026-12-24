// EPISODE 010d: the 10x jumbo jet, REMADE (24 Dec 2026) in the pattern of 006 and 007 (the owner: "goedkope troep, zwervend vliegtuig, lelijke beelden die er allemaal hetzelfde uitzien").
// What was wrong in 010c: (1) the plane stood 1.9 m above the road (anchor y = camera height was taken for ground; ROAD ground is y 0.04, LAKE water y -1.11, measured with VCS.groundAt),
// (2) 8 of 19 shots were plate only, no people, nothing to do, (3) one narrator, no jokes.  Now: Dave and Gio BIG in every shot with a new face every second,
// a gag you can SEE in every shot, five different looks (ROAD by day, ROAD in the evening, the 3D cabin, a 2D sky climb, a 2D cockpit gauge, LAKE, the basketball court), three voices.
// Hook H6 (weird invention: a plane ten times too big). Same topic and arc as the other creator's Short (giant plane, cannot lift off, wing snaps, boat fix, Spruce Goose), own script/characters/voices.
// Gags with seconds: (1) the toilet sign '3 KM' down the endless aisle (huge, 1.7 s), (2) Dave climbs and grows a beard, a bird nests on his head (climb, 3.2 s), (3) the snail passes the plane (snail, 2 s),
// (4) SNAP and Dave's giant face (snap + wingcry), (5) the boat hammer, (6) Dave in a duck ring (floats).  Payoff: the real Spruce Goose flew once, one mile.  Loop: Dave looks up at something twice as big.
// Facts: 10x bigger = 100x the wing area, 1,000x the weight (square-cube law); the Spruce Goose (1947) flew once, about one mile.
// Triggers: subscribe, 'boat or plane?' typed in the YouTube comments, send to a friend.

STYLES.gcap = Object.assign({}, STYLES.buddy, { hat: 'police', hatCol: '#f4f4f7' });       // Gio as the captain of the boat

const TEXT = 'Gio built a plane. Ten times bigger than a normal one! Fly it, Dave! It is a city! Problem one. The stairs. Day three. Still climbing. Problem two. Wings, a hundred times. Weight, a thousand times. Take off! It is not moving. A snail overtakes it. Snap! The wing! Easy. We make it a boat! It floats! The real Spruce Goose flew once. One mile. Subscribe! Boat or plane? Type it in the YouTube comments! Send this to a friend! Dave. Look up.';

const WL = TEXT.split(/\s+/).map(w => w.toLowerCase().replace(/[^a-z0-9]/g, ''));
const WI = (p, n = 1) => { const q = p.toLowerCase().split(' ').map(w => w.replace(/[^a-z0-9]/g, '')).filter(Boolean); for (let i = 0; i + q.length <= WL.length; i++) if (q.every((w, j) => WL[i + j] === w) && --n === 0) return i; throw new Error('no phrase ' + p); };

const pop = (t, t0, d = 0.18) => clamp((t - t0) / d);
const dim = (x, a) => { x.fillStyle = `rgba(14,4,34,${a})`; x.fillRect(0, 0, W, H); };
const BLUE = '#8fd8ff';
function txt(x, s, px, py, size, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > 960) x.scale(960 / w, 960 / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); x.textBaseline = 'alphabetic';
}
function box(g, x0, y0, w, h, r, fill, lw = 0.035, stroke = INK) { g.beginPath(); g.roundRect(x0, y0, w, h, r); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
const gio = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'buddy' }, o), dx, dz);
const dave = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'dave' }, o), dx, dz);
function rightVec(m, mark) {
  const p = mvAt(m, mark), p0 = proj(m.c, [p.x, p.y, p.z]), px = proj(m.c, [p.x + 1, p.y, p.z]), pz = proj(m.c, [p.x, p.y, p.z + 1]);
  const ax = px[0] - p0[0], az = pz[0] - p0[0], n = Math.hypot(ax, az) || 1; return [ax / n, az / n];
}
const moved = (x, m, mark, r, o, who = 'dave', dz = 0) => { const rv = rightVec(m, mark); return mvActor(x, m, mark, Object.assign({ style: who }, o), rv[0] * r, rv[1] * r + dz); };
const head = (m, mark, dy = 2.0) => { const p = mvAt(m, mark); return proj(m.c, [p.x, p.y + dy, p.z]); };
function sweat(x, px, py, t, n = 3, col = BLUE) { for (let i = 0; i < n; i++) { const u = (t * 2 + i / n) % 1; ell(x, px + (i - (n - 1) / 2) * 90 + Math.sin(i * 3) * 20, py - u * 110, 11, 18, col, INK, 3); } }
const hop = (t, i, a = 0.07) => Math.abs(Math.sin(t * 7 + i * 1.3)) * a;
const shake = (t, a = 0.03, sp = 22) => Math.sin(t * sp) * a;
function drops(x, px, py, t, n = 14) { for (let i = 0; i < n; i++) { const u = (t * 1.6 + rnd(i)) % 1; ell(x, px + (rnd(i + 2) - 0.5) * 300, py + u * 380 * (0.6 + rnd(i + 3)), 9, 17, BLUE, INK, 3); } }
function step(x, n, s1, s2, k, py = 430) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, py); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-470, -175, 940, 350, 50); x.fill(); x.lineWidth = 13; x.strokeStyle = '#ffd21f'; x.stroke();
  ell(x, -325, 0, 108, 108, '#ffd21f', INK, 12);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = INK; x.font = '700 140px P'; x.fillText(String(n), -325, 10);
  x.fillStyle = '#fff'; x.font = '700 88px P'; x.fillText(s1, 120, s2 ? -55 : 4, 610);
  if (s2) { x.fillStyle = '#4ff0e0'; x.fillText(s2, 120, 62, 610); }
  x.restore(); x.textBaseline = 'alphabetic';
}
function commentBox(x, typed, k, t, py = 800) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, py); x.scale(sc, sc);
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-440, -110, 880, 220, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  ell(x, -330, 0, 62, 62, '#7b5cf0', INK, 8); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 60px P'; x.fillText('?', -330, 4);
  x.textAlign = 'left'; x.fillStyle = typed ? INK : '#9a96a8'; x.font = '700 76px P'; x.fillText(typed || 'Add a comment...', -240, 6, 640);
  if (Math.sin(t * 9) > 0) { const w = Math.min(640, x.measureText(typed).width); x.fillStyle = '#2f6fe0'; x.fillRect(-232 + w, -44, 8, 88); }
  x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}
function paperPlane(x, px, py, s, rot) {
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s);
  path(x, [[-150, 10], [160, -90], [30, 120], [-10, 40]], '#ffffff', INK, 12); path(x, [[-10, 40], [160, -90], [-30, 90]], '#cfe2ff', INK, 9);
  x.restore();
}
const typed = (full, t, t0, dur = 0.6) => full.slice(0, Math.floor(clamp((t - t0) / dur) * full.length));
function bars(x, k1, k2, t, py = 190) { // one clear card: wing area x100 against weight x1,000
  x.save(); x.translate(0, py - 170);
  box(x, 120, 170, 840, 330, 40, 'rgba(20,24,40,0.92)', 6, '#ffd21f');
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const row = (label, y, val, col, k) => {
    x.font = '700 50px P'; x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeText(label, 170, y); x.fillStyle = '#ffffff'; x.fillText(label, 170, y);
    box(x, 170, y + 34, 740, 54, 27, '#2c3350', 0); if (k > 0) box(x, 170, y + 34, Math.max(54, 740 * val * k), 54, 27, col, 0);
  };
  row('WING AREA  x100', 245, 0.1, '#7ff0e6', k1); row('WEIGHT  x1,000', 385, 1.0, '#ff6b6b', k2);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.restore();
}
// ---------- props drawn on the actors ----------
function beard(g, L) {   // a long white beard that hangs L metres under the chin (hold callback, actor space)
  if (L <= 0.02) return;
  g.beginPath(); g.moveTo(-0.3, 1.36); g.bezierCurveTo(-0.34, 1.1 - L * 0.3, -0.14, 1.16 - L, 0, 1.12 - L); g.bezierCurveTo(0.14, 1.16 - L, 0.34, 1.1 - L * 0.3, 0.3, 1.36);
  g.quadraticCurveTo(0.16, 1.27, 0, 1.27); g.quadraticCurveTo(-0.16, 1.27, -0.3, 1.36); g.closePath(); g.fillStyle = '#ece8f2'; g.fill(); g.lineWidth = 0.03; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 3; i++) line(g, [[-0.14 + i * 0.14, 1.22], [-0.1 + i * 0.1, 1.1 - L * 0.7]], 'rgba(120,110,150,.45)', 0.016);
}
function flag(g, hx, hy, t) {   // a green start flag on a pole in the right hand
  line(g, [[hx, hy - 0.25], [hx, hy + 0.9]], '#8a5a2b', 0.045);
  g.beginPath(); g.moveTo(hx, hy + 0.9); for (let i = 0; i <= 8; i++) g.lineTo(hx + i * 0.07, hy + 0.9 + Math.sin(t * 12 - i * 0.7) * 0.05 * i / 4); for (let i = 8; i >= 0; i--) g.lineTo(hx + i * 0.07, hy + 0.5 + Math.sin(t * 12 - i * 0.7) * 0.05 * i / 4); g.closePath();
  g.fillStyle = '#35c27a'; g.fill(); g.lineWidth = 0.03; g.strokeStyle = INK; g.stroke();
}
function hammer(g, hx, hy, rot) { g.save(); g.translate(hx, hy); g.rotate(rot); line(g, [[0, 0], [0, 0.55]], '#9b6a3c', 0.07); box(g, -0.2, 0.5, 0.4, 0.2, 0.03, '#8e94a6', 0.03); g.restore(); }
function ring(g, t, k = 1) {   // a yellow duck swim ring around the waist
  g.save(); g.translate(0, 0.72); g.scale(k, k);
  g.beginPath(); g.ellipse(0, 0, 0.5, 0.19, 0, 0, Math.PI); g.lineWidth = 0.17; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(0, 0, 0.5, 0.19, 0, 0, Math.PI); g.lineWidth = 0.12; g.strokeStyle = '#ffe04d'; g.stroke();
  [-0.35, 0, 0.35].forEach(sx => ell(g, sx, 0.2 - Math.abs(sx) * 0.2, 0.05, 0.035, '#fff')); g.restore();
}
function duck(x, px, py, s = 1, rot = 0) { x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s); ell(x, 0, 0, 56, 40, '#ffe04d', INK, 7); ell(x, 38, -34, 28, 26, '#ffe04d', INK, 7); path(x, [[60, -32], [98, -24], [60, -14]], '#ff9d3a', INK, 5); ell(x, 44, -42, 5, 5, INK); path(x, [[-52, -8], [-92, -34], [-46, 12]], '#ffe04d', INK, 6); x.restore(); }
function bird(x, px, py, t, s = 1, sit = false) {
  x.save(); x.translate(px, py); x.scale(s, s); const f = sit ? 0 : Math.sin(t * 24) * 40;
  path(x, [[-20, 0], [-90, -70 - f], [-130, -40 - f * 0.6], [-30, 20]], '#ff9d3a', INK, 7); path(x, [[20, 0], [90, -70 - f], [130, -40 - f * 0.6], [30, 20]], '#ff9d3a', INK, 7);
  ell(x, 0, 18, 46, 32, '#ff7a30', INK, 8); ell(x, 38, -10, 24, 22, '#ff9d3a', INK, 7); path(x, [[58, -12], [96, -4], [58, 2]], '#ffd21f', INK, 5); ell(x, 44, -16, 5, 5, INK); x.restore();
}
function snail(x, px, py, t, s = 1) {
  x.save(); x.translate(px, py); x.scale(s, s);
  ell(x, 0, 0, 120, 26, '#8fd070', INK, 7); path(x, [[100, 0], [150, -60], [175, -55], [120, 10]], '#8fd070', INK, 7);
  line(x, [[150, -58], [160 + Math.sin(t * 8) * 8, -110]], INK, 5); line(x, [[168, -55], [188 + Math.sin(t * 8 + 1) * 8, -105]], INK, 5);
  ell(x, 158, -113, 8, 8, '#fff', INK, 3); ell(x, 190, -107, 8, 8, '#fff', INK, 3);
  ell(x, -20, -50, 62, 62, '#ffb06a', INK, 8); ell(x, -20, -50, 34, 34, null, INK, 6); ell(x, -20, -50, 10, 10, INK);
  x.restore();
}
function skyBg(x, t, hi = 0) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, hi ? '#2b6bd6' : '#58a8ff'); g.addColorStop(1, '#bfe6ff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { const cy = ((rnd(i) * 2200 + t * (260 + rnd(i + 3) * 300)) % 2300) - 150, cx = rnd(i + 8) * 1080; [[0, 0, 150], [-120, 40, 110], [120, 50, 120]].forEach(([dx, dy, r]) => ell(x, cx + dx, cy + dy, r * 1.4, r * 0.7, 'rgba(255,255,255,.92)')); }
}
function ladder(x, off, sp = 1, h0 = -60, h1 = 2000) {
  [330, 750].forEach(rx => { line(x, [[rx, h0], [rx, h1]], INK, 36); line(x, [[rx, h0], [rx, h1]], '#9aa0ae', 22); });
  for (let i = -2; i < 16; i++) { const y = ((off * sp + i * 150) % 2400) - 150; if (y < h0 || y > h1) continue; line(x, [[330, y], [750, y]], INK, 30); line(x, [[330, y], [750, y]], '#b9bfcc', 17); }
}
const CC = cam({ x: 0, y: 1.4, z: 0, pitch: 0, f: 1100, cy: 1040 });
// a shot with a plate: a real Maravista plate behind, Dave and Gio drawn big on top
const SH = (name, from, f, o = {}) => ({ from, name, plate: o.plate, blur: o.blur, capY: o.capY || 1280, draw(t, lt, k) {
  const m = mv(o.plate || name, k), q = o.shake ? o.shake(t, lt, k) : 0;
  const wrap = (x, fn) => { x.save(); x.translate(540 + q * Math.sin(t * 83), 1000 + q * Math.cos(t * 71)); const s = 1 + Math.abs(q) / 400; x.scale(s, s); x.translate(-540, -1000); fn(); x.restore(); };
  return { c: m.c, bg: x => wrap(x, () => mvPlate(x, m)), fg: x => wrap(x, () => f(x, m, t, lt, k)) };
} });
// a shot without a plate (own 2D background)
const NP = (name, from, bgf, f, o = {}) => ({ from, name, blur: o.blur, capY: o.capY || 1280, draw(t, lt, k) {
  return { c: CC, bg: x => bgf(x, t, lt, k), fg: x => f(x, t, lt, k) };
} });
const cc = (x, wx, wz, o, wy = 0) => actor(x, CC, wx, wz, o, wy);
// radial speed rays (the comic burst behind a face)
function rays(x, t, c1 = '#ffd21f', c2 = '#ff7a30') { x.fillStyle = c2; x.fillRect(0, 0, W, H); x.fillStyle = c1; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + t * 0.6; x.beginPath(); x.moveTo(540, 900); x.arc(540, 900, 2200, a, a + 0.17); x.closePath(); x.fill(); } }
// the cockpit gauge, 0 km/h
function gauge(x, t, k, v = 0) {
  x.fillStyle = '#23272f'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#2d313e'; x.fillRect(0, 160, W, 1500); x.lineWidth = 60; x.strokeStyle = '#3a4050'; x.strokeRect(30, 180, 1020, 1420);
  ell(x, 540, 560, 360, 360, '#10131b', '#9aa0ae', 26);
  for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.75 + 1.5 * i / 10); line(x, [[540 + Math.cos(a) * 290, 560 + Math.sin(a) * 290], [540 + Math.cos(a) * 330, 560 + Math.sin(a) * 330]], i === 0 ? '#ff5c5c' : '#d8d8d8', 14); x.fillStyle = '#d8d8d8'; x.font = '700 36px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i * 30), 540 + Math.cos(a) * 236, 560 + Math.sin(a) * 236); }
  const a = Math.PI * 0.75 + Math.sin(t * 40) * 0.025 + v; line(x, [[540, 560], [540 + Math.cos(a) * 260, 560 + Math.sin(a) * 260]], '#ff5c5c', 20); ell(x, 540, 560, 34, 34, '#c9c9d6', INK, 8);
  txt(x, '0 KM/H', 540, 760, 120, '#ff6b6b', pop(k, 0.15), shake(t, 0.02, 30)); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}
const FACES = ['shock', 'worried', 'smug', 'happy', 'laugh'];

episode({
  title: '10x BIGGER\nJUMBO JET',
  titleEnd: 1.9,
  tail: 0.7,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: [['Ten times bigger', '#ffe04d'], ['city', '#ff6b6b'], ['hundred', '#7ff0e6'], ['thousand', '#ff6b6b'], ['Snap', '#ff6b6b'], ['boat', '#7ff0e6'], ['Spruce Goose', '#ffd9a0'], ['Boat or plane', '#7ff0e6'], ['Look up', '#ff6b6b']],
  shots: [
    // ===== 1. HOOK: the plane towers over Dave, Gio proud beside a normal one =====
    SH('hook', 0, (x, m, t, lt) => {
      dave(x, m, 'dave', { pose: 'idle', mood: t > at('plane') ? 'shock' : 'worried', look: [0.15, 0.95], tilt: Math.sin(t * 7) * 0.02 });
      gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [-0.5, 0.2], bob: hop(t, 1, 0.03) });
      const q = head(m, 'dave', 2.0); sweat(x, q[0] + 120, q[1] - 40, t, 3);
    }),
    SH('ten', WI('Ten times'), (x, m, t, lt) => {
      const w = at('Ten times');
      gio(x, m, 'gio', { pose: 'present', mood: 'laugh', look: [-0.6, 0.1], bob: hop(t, 1, 0.05) });
      moved(x, m, 'dave', Math.sin(t * 3) * 0.05, { pose: 'hips', mood: t > at('normal') + 0.3 ? 'shock' : 'worried', look: [0.7, 0.6] });
      txt(x, '10x BIGGER', 540, 330, 150, '#ffd21f', pop(t, Math.max(w + 0.05, 2.0)), -0.04); sparkle(x, 760, 520, 30, t);
      card(x, '1x  NORMAL', 540, 520, 72, '#ffffff', INK, pop(t, at('normal') - 0.05), -0.03); card(x, '10x  GIO JUMBO', 540, 640, 72, '#ff6b6b', '#fff', pop(t, at('normal') + 0.45), 0.03);
    }),
    // ===== 2. the cabin: Gio shoves Dave in, then the endless aisle =====
    SH('fly', WI('Fly it'), (x, m, t, lt) => {
      const u = ease(clamp(lt / 0.9));
      gio(x, m, 'gio', { pose: 'push', mood: 'laugh', look: [0.5, 0], walk: u < 1 ? t * 12 : undefined, bob: hop(t, 0, 0.05) }, u * 1.3, 0);
      dave(x, m, 'dave', { pose: 'panic', mood: 'shock', look: [0.5, 0.2], walk: u < 1 ? t * 14 : undefined, flip: false }, u * 1.5, 0);
      txt(x, 'FLY IT!', 540, 400, 150, '#7ff0e6', pop(t, at('Fly it')), 0.05);
    }, { plate: 'fly' }),
    SH('huge', WI('It is a city'), (x, m, t, lt) => {
      dave(x, m, 'dave', { pose: 'panic', mood: 'shock', look: [0.3, 0.2], arms: [[-0.62, 1.12, -0.98, 1.3], [0.62, 1.12, 0.98, 1.3]], tilt: Math.sin(t * 12) * 0.03 });
      gio(x, m, 'gio', { pose: 'wave', mood: 'laugh', look: [-0.8, 0], bob: hop(t, 2, 0.05) });
      const k = pop(t, at('city') - 0.1), sc = back(k);
      if (k > 0) { x.save(); x.translate(540, 360); x.scale(sc, sc); x.rotate(-0.04); box(x, -330, -80, 660, 160, 36, '#1d6bd8', 9, '#fff'); x.fillStyle = '#fff'; x.font = '700 76px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TOILET  3 KM  >', 0, 8); x.restore(); x.textBaseline = 'alphabetic'; }
    }),
    // ===== 3. problem 1: the stairs (2D sky), the climb with the beard =====
    NP('stairs', WI('Problem one'), (x, t) => { skyBg(x, t * 0.2); ladder(x, 0, 0, 170, 1520); ell(x, 540, 1560, 900, 170, '#58b05a', INK, 14); },
      (x, t, lt) => {
        const g = Math.min(1, lt / 0.4);
        cc(x, 0, 3.4, { style: 'dave', pose: 'hips', mood: lt > 0.8 ? 'shock' : 'worried', look: [0, 0.95], tilt: Math.sin(t * 6) * 0.03 });
        step(x, 1, 'THE STAIRS', '', pop(t, at('Problem one')), 330);
        ell(x, 540, 735, 210, 62, 'rgba(255,255,255,.95)'); cc(x, 0.0, 18, { style: 'buddy', pose: 'wave', mood: 'laugh', look: [0, 0.2], bob: hop(t, 3, 0.1) }, 6.96);
        sweat(x, 740, 830, t, 3);
      }),
    NP('climb', WI('Day three'), (x, t, lt) => { skyBg(x, t * 0.9, 1); ladder(x, -t * 360, 1); },
      (x, t, lt) => {
        const sw = Math.sin(t * 7), day = lt < 0.8 ? 1 : lt < 1.5 ? 2 : 3, L = lerp(0.0, 1.6, clamp((lt - 0.4) / 2.6));
        cc(x, 0, 2.9, { style: 'dave', pose: 'panic', mood: lt > 2.0 ? 'worried' : 'neutral', arms: [[-0.4, 1.3, -0.3, 1.95 + sw * 0.2], [0.4, 1.3, 0.3, 1.95 - sw * 0.2]], walk: t * 8, bob: Math.abs(sw) * 0.05,
          hold: (g) => beard(g, L) }, 0);
        txt(x, 'DAY ' + day, 540, 250, 170, '#ffffff', pop(lt, day === 1 ? 0 : day === 2 ? 0.8 : 1.5, 0.15), -0.04);
        const bu = clamp((lt - 1.6) / 0.7); if (bu > 0) bird(x, lerp(1180, 540, ease(bu)), lerp(420, 770, ease(bu)) + (bu < 1 ? Math.sin(t * 14) * 14 : 0), t, 0.7, bu >= 1);
      }, { blur: 0 }),
    // ===== 4. problem 2: wings x100, weight x1000 =====
    SH('p2', WI('Problem two'), (x, m, t, lt) => {
      dave(x, m, 'dave', { pose: 'hips', mood: 'worried', look: [0.3, 0.7], tilt: Math.sin(t * 6) * 0.03 });
      gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [-0.6, 0.3] });
      step(x, 2, 'PROBLEM', 'NUMBER TWO', pop(t, at('Problem two')), 330);
    }),
    SH('wings', WI('Wings a hundred'), (x, m, t, lt) => {
      bars(x, ease(clamp((lt - 0.2) / 1.2)), 0, t);
      dave(x, m, 'dave', { pose: 'present', mood: lt > 0.9 ? 'shock' : 'worried', look: [0.5, 0.6], bob: hop(t, 0, 0.04) });
      gio(x, m, 'gio', { pose: 'thumb', mood: 'smug', look: [-0.5, 0.3], bob: hop(t, 1, 0.03) });
    }),
    SH('weight', WI('Weight a thousand'), (x, m, t, lt) => {
      const sq = ease(clamp((lt - 0.4) / 0.8));
      bars(x, 1, ease(clamp((lt - 0.1) / 1.3)), t);
      dave(x, m, 'dave', { pose: 'panic', mood: 'shock', look: [0.3, 0.4], tilt: shake(t, 0.05, 26), bob: sq * hop(t, 0, 0.09) });
      gio(x, m, 'gio', { pose: 'hips', mood: 'worried', look: [-0.4, 0.5], bob: sq * hop(t, 1, 0.06) });
      txt(x, 'x1,000', 540, 760, 170, '#ff6b6b', pop(t, at('thousand') - 0.1), 0.05);
      { const ck = clamp((lt - 0.45) / 0.45), pts = [[160, 1770], [300, 1710], [400, 1780], [540, 1720], [640, 1790], [790, 1730], [920, 1780]];
        if (ck > 0) line(x, pts.slice(0, 1 + Math.ceil(ck * 6)), '#14141c', 11);
        const du = clamp((lt - 0.45) / 1.2); if (du > 0 && du < 1) for (let i = 0; i < 7; i++) ell(x, 130 + i * 135, 1790 - du * 70 - (i % 2) * 20, 40 + du * 70, 28 + du * 40, `rgba(215,205,195,${0.75 * (1 - du)})`); }
    }, { shake: (t, lt) => { const u = (lt - 0.4) / 1.2; return u > 0 && u < 1 ? 16 * (1 - u) : 0; } }),
    // ===== 5. takeoff, the gauge, the snail, the snap (evening) =====
    SH('takeoff', WI('Take off'), (x, m, t, lt) => {
      gio(x, m, 'gio', { pose: 'wave', mood: 'laugh', look: [-0.5, 0.2], bob: hop(t, 0, 0.06), hold: (g, a) => flag(g, a[1][2], a[1][3], t) });
      dave(x, m, 'dave', { pose: 'wheel', mood: 'worried', look: [0.5, 0.2], tilt: shake(t, 0.03, 30) });
      txt(x, 'TAKE OFF!', 540, 380, 150, '#7dff9a', pop(t, at('Take off')), -0.05);
    }),
    NP('gauge', WI('It is not moving'), (x, t, lt) => gauge(x, t, lt), (x, t, lt) => {
      cc(x, 0, 4.2, { style: 'dave', pose: 'hips', mood: lt > 1.3 ? 'shock' : 'neutral', look: [0.2, 0.0] }, -0.2);
    }),
    SH('snail', WI('A snail'), (x, m, t, lt) => {
      const w0 = at('A snail'), u = clamp((t - w0 + 0.1) / 2.0), sn = mvAt(m, 'dave'), rv = rightVec(m, 'dave');
      const r = lerp(2.0, -2.4, u), p = proj(m.c, [sn.x + rv[0] * r, sn.y, sn.z + rv[1] * r + 4.6]);
      snail(x, p[0], p[1], t, 2.0);
      moved(x, m, 'dave', 0, { pose: 'hips', mood: u > 0.5 ? 'shock' : 'neutral', look: [clamp(-r / 2.5, -1, 1), 0.2] });
      gio(x, m, 'gio', { pose: 'idle', mood: 'worried', look: [-0.3, 0.3], hold: (g, a) => flag(g, a[1][2], a[1][3], t * 0.15) });
      card(x, 'SNAIL  0.05 KM/H', 540, 300, 64, '#8fd070', INK, pop(t, w0 + 0.1)); card(x, 'PLANE  0 KM/H', 540, 400, 64, '#ff6b6b', INK, pop(t, w0 + 0.5));
    }),
    SH('snap', WI('Snap'), (x, m, t, lt) => {
      const w = at('Snap');
      dave(x, m, 'dave', { pose: 'panic', mood: 'shock', look: [0, 0.7], bob: hop(t, 0, 0.1), tilt: shake(t, 0.06, 28) });
      gio(x, m, 'gio', { pose: 'panic', mood: 'shock', look: [0, 0.7], bob: hop(t, 1, 0.1) });
      burst(x, 540, 560, 'SNAP!', 1.0, clamp((t - w) / 0.8)); sparkle(x, 300, 700, 24, t);
    }, { shake: (t, lt) => { const u = lt / 0.7; return u > 0 && u < 1 ? 22 * (1 - u) : 0; } }),
    NP('wingcry', WI('The wing'), (x, t) => rays(x, t), (x, t, lt) => {
      cc(x, 0, 2.6, { style: 'dave', pose: 'panic', mood: 'shock', look: [0, 0.3], tilt: shake(t, 0.07, 30) }, -0.1);
      txt(x, 'THE WING!', 540, 280, 190, '#ffffff', pop(t, at('The wing')), -0.04);
    }),
    SH('boat', WI('Easy'), (x, m, t, lt) => {
      const sw = Math.sin(t * 9), hit = Math.max(0, sw);
      gio(x, m, 'gio', { style: 'gcap', pose: 'thumb', mood: 'laugh', look: [0.3, 0.1], hold: (g, a) => hammer(g, a[1][2], a[1][3], -0.6 + sw * 0.5) }, 0, 0);
      moved(x, m, 'dave', -0.2, { pose: 'hips', mood: 'worried', look: [0.7, 0.2], bob: hop(t, 0, 0.03) });
      if (hit > 0.9) { const q = mvScreen(m, 'gio', 1.2); burst(x, q[0] + 170, q[1] - 60, 'BONK', 0.5, 0.4); }
      txt(x, 'BOAT!', 540, 360, 160, '#7ff0e6', pop(t, at('boat')), 0.05);
    }),
    // ===== 6. the lake: it floats, the Spruce Goose =====
    SH('floats', WI('It floats'), (x, m, t, lt) => {
      const sp = mvAt(m, 'dave');
      dave(x, m, 'dave', { pose: 'panic', mood: 'happy', look: [0.5, 0.2], bob: hop(t, 0, 0.1), hold: (g) => ring(g, t) });
      gio(x, m, 'gio', { style: 'gcap', pose: 'thumb', mood: 'laugh', look: [-0.5, 0.1], bob: hop(t, 1, 0.07) });
      const q = head(m, 'dave', 1.95); duck(x, q[0] - 2, q[1] - 30, 0.9, shake(t, 0.1, 6)); drops(x, q[0], q[1] + 80, t, 8);
      txt(x, 'IT FLOATS!', 540, 380, 140, '#7ff0e6', pop(t, at('It floats')), -0.04);
    }),
    SH('goose', WI('The real Spruce'), (x, m, t, lt) => {
      gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [0.3, 0.1] });
      moved(x, m, 'dave', -0.3, { pose: 'idle', mood: lt > 1.0 ? 'worried' : 'neutral', look: [-0.6, 0.2] });
      card(x, 'SPRUCE GOOSE', 540, 300, 100, '#d9a566', INK, pop(t, at('Spruce Goose') - 0.1)); card(x, '1947  ALL WOOD', 540, 420, 64, '#ffffff', INK, pop(t, at('Spruce Goose') + 0.3));
    }),
    SH('mile', WI('flew once'), (x, m, t, lt) => {
      dave(x, m, 'dave', { pose: 'stop', mood: 'laugh', look: [0.5, 0.4], bob: hop(t, 0, 0.05) });
      gio(x, m, 'gio', { pose: 'wave', mood: 'laugh', look: [-0.5, 0.4], bob: hop(t, 1, 0.05) });
      card(x, 'FLEW ONCE', 540, 190, 84, '#ffffff', INK, pop(t, at('flew once') - 0.05)); card(x, 'ONE MILE', 540, 380, 130, '#ffd21f', INK, pop(t, at(WI('One mile')) - 0.05));
      { const u = clamp((t - at('flew once') + 0.05) / 1.6), ry = 600; line(x, [[150, ry], [930, ry]], INK, 18); line(x, [[150, ry], [930, ry]], '#ffffff', 9);
        for (let i = 0; i <= 8; i++) line(x, [[150 + i * 97.5, ry - 16], [150 + i * 97.5, ry + 16]], INK, 7);
        txt(x, 'START', 150, ry + 50, 34, '#ffffff', 1); txt(x, '1 MILE', 930, ry + 50, 34, '#ffd21f', 1);
        const px = lerp(150, 930, ease(u)), py = ry - 70 - Math.sin(u * 3.1416) * 90 + (u >= 1 ? Math.min(60, (t - at('flew once') - 1.55) * 200) : 0); paperPlane(x, px, py, 0.32, -0.15 + u * 0.3); }
    }),
    // ===== 7. the asks (basketball court) =====
    SH('ask1', WI('Subscribe'), (x, m, t, lt) => {
      dim(x, 0.18);
      dave(x, m, 'dave', { pose: 'point', mood: 'happy', look: [0.6, 0], bob: hop(t, 0, 0.03) }); gio(x, m, 'gio', { pose: 'wave', mood: 'happy', look: [-0.6, 0], bob: hop(t, 1, 0.03) });
      step(x, 1, 'SUBSCRIBE', '', pop(t, at('Subscribe')), 290); subscribe(x, clamp((t - at('Subscribe') - 0.15) / 0.9, 0.01, 1), 540, 520);
    }, { blur: 5, plate: 'ask1' }),
    SH('ask2', WI('Boat or plane'), (x, m, t, lt) => {
      dim(x, 0.18);
      const w = at('Boat or plane'), full = t < w + 1.9 ? 'BOAT' : 'PLANE', n = t < w + 1.9 ? clamp((t - w - 0.7) / 0.5) : clamp((t - w - 1.95) / 0.5);
      dave(x, m, 'dave', { pose: 'thumb', mood: 'laugh', look: [0.6, 0], bob: hop(t, 0, 0.03) }); gio(x, m, 'gio', { pose: 'point', mood: 'smug', look: [-0.6, 0], bob: hop(t, 1, 0.03) });
      step(x, 2, 'BOAT OR PLANE?', 'ON YOUTUBE', pop(t, w), 330); commentBox(x, full.slice(0, Math.floor(n * full.length)), pop(t, w + 0.2), t, 700);
    }, { blur: 5 }),
    SH('ask3', WI('Send this'), (x, m, t, lt) => {
      dim(x, 0.18);
      const u = clamp((t - at('Send this') - 0.1) / 1.0);
      dave(x, m, 'dave', { pose: 'wave', mood: u > 0.9 ? 'shock' : 'happy', bob: hop(t, 0, 0.03) }); gio(x, m, 'gio', { pose: 'wave', mood: 'laugh', bob: hop(t, 1, 0.03) });
      step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('Send this')), 330); paperPlane(x, lerp(260, 840, ease(u)), lerp(760, 680, u) - Math.sin(u * 3.1416) * 160, 0.75, -0.25 + u * 0.6);
    }, { blur: 5 }),
    // ===== 8. next: twice as big, parked behind them; the loop =====
    SH('next', WI('Dave Look up'), (x, m, t, lt) => {
      dave(x, m, 'dave', { pose: 'idle', mood: 'shock', look: [0.2, 0.98], tilt: Math.sin(t * 6) * 0.02 }); gio(x, m, 'gio', { pose: 'present', mood: 'worried', look: [-0.2, 0.98] });
      card(x, '20x BIGGER', 540, 330, 120, '#ff6b6b', '#fff', pop(t, at('Look up') - 0.2));
    }),
    { from: WI('Dave Look up') + 2, name: 'loop', capY: 1280, draw(t, lt, k) {
      const tt = t - DUR, m = mv('loop', 0);
      return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dave(x, m, 'dave', { pose: 'idle', mood: 'worried', look: [0.15, 0.95], tilt: Math.sin(tt * 7) * 0.02 }); gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [-0.5, 0.2] }); const q = head(m, 'dave', 2.0); sweat(x, q[0] + 120, q[1] - 40, tt, 3); } };
    } },
  ],
  sfx: () => [
    ['pop', 0.2], ['ding', at('normal')], ['whoosh', at('Fly it')], ['bonk', at('Fly it') + 0.6], ['ooh', at('city') - 0.1],
    ['ding', at('Problem one')], ['pop', at('stairs')], ['creak', at('Day three') + 0.3], ['bonk', at('Day three') + 0.9],
    ['ding', at('Problem two')], ['creak', at('thousand') + 0.3], ['whoosh', at('Take off')],
    ['pop', at('A snail') + 0.2], ['pop', at('Snap')], ['bonk', at('The wing')], ['bonk', at('Easy') + 0.5], ['bonk', at('Easy') + 1.2],
    ['splash', at('It floats')], ['ding', at('Spruce Goose')], ['click', at('Subscribe') + 0.7], ['pop', at('Boat or plane') + 0.9], ['pop', at('Boat or plane') + 1.95], ['whoosh', at('Send this') + 0.2], ['whoosh', at('Look up')],
  ],
});
