// CALM REMAKE of episode 010 (owner, 22 Dec 17:34: too restless, too many voices, ugly sounds; REGEL EIGENAAR RUSTIG). Episode 010: THE 10x JUMBO JET (22 December 2026). Owner test (22 Dec, 00:50 chat): the stickman version of a "What If a Jumbo Jet Were 10x
// Bigger?" Short he saw on YouTube. Same TOPIC and ARC (giant plane, cannot lift off, the wing snaps, fix: a boat, boarding), our own script, Dave and
// Gio, own props drawn in code, own voices, own title. Hook H2 (anticipation: one huge absurd object, will it fly?). FUN FIRST (REGEL EIGENAAR LEUK):
// opening fight 0-3 s Dave "It's the size of a CITY" against Gio's boarding pass; gags: (1) Dave climbs and climbs (days), (2) the plane crawls and a
// snail overtakes it, then SNAP, (3) the boat fix and one mile like the real Spruce Goose; payoff: it lands in the lake, "Next time twenty times bigger. Dave. Look up."
// Facts spoken: 10x bigger = 100x the wing area but 1,000x the weight (square-cube law, Smithsonian How Things Fly); Spruce Goose flew once, about one mile (Wikipedia, History.com).
// Made in Maravista: FARM, ROAD (side view), LAKE (none of them used in the last five episodes).

const TEXT = 'Gio built a jumbo jet. Ten times bigger. Dave has to fly it. It\'s huge. The wing area grows a hundred times. But the plane gets a thousand times heavier. The wings can\'t carry it. Snap. No problem. We make it a boat. It floats. Just like the real Spruce Goose, a giant wooden plane. It flew once, about one mile. Subscribe, tell us a city to park it in, and send this to a friend. Next time, twenty times bigger. Dave. Look up.';

const WL = TEXT.split(/\s+/).map(w => w.toLowerCase().replace(/[^a-z0-9]/g, ''));
const WI = (p, n = 1) => { const q = p.toLowerCase().split(' ').map(w => w.replace(/[^a-z0-9]/g, '')).filter(Boolean); for (let i = 0; i + q.length <= WL.length; i++) if (q.every((w, j) => WL[i + j] === w) && --n === 0) return i; throw new Error('no phrase ' + p); };

const pop = (t, t0, d = 0.18) => clamp((t - t0) / d);
const shake = (t, a = 0.03, sp = 22) => Math.sin(t * sp) * a;
const BLUE = '#8fd8ff';
// screen right and forward of the current camera, as engine x, z steps (for entrances and exits)
const RT = m => [Math.cos(m.c.yaw), -Math.sin(m.c.yaw)];
const at2 = (m, p, r = 0, f = 0) => [p.x + Math.cos(m.c.yaw) * r + Math.sin(m.c.yaw) * f, p.z - Math.sin(m.c.yaw) * r + Math.cos(m.c.yaw) * f];

function txt(x, s, px, py, size, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > 960) x.scale(960 / w, 960 / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); x.textBaseline = 'alphabetic';
}

function box(g, x0, y0, w, h, r, fill, lw = 0.035, stroke = INK) { g.beginPath(); g.roundRect(x0, y0, w, h, r); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
function drops(x, px, py, t, n = 14) {
  for (let i = 0; i < n; i++) { const u = (t * 1.6 + rnd(i)) % 1; ell(x, px + (rnd(i + 2) - 0.5) * 300, py + u * 380 * (0.6 + rnd(i + 3)), 9, 17, BLUE, INK, 3); }
}
function ripples(x, px, py, t) {
  for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; x.globalAlpha = 1 - u; ell(x, px, py, 80 + u * 240, 16 + u * 36, null, '#ffffff', 10); }
  x.globalAlpha = 1; ell(x, px, py + 4, 120, 22, 'rgba(235,250,255,.85)');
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
const typed = (full, t, t0, dur = 0.6) => full.slice(0, Math.floor(clamp((t - t0) / dur) * full.length));
// ---------- people ----------
const gioAt = (x, m, wx, wz, o, wy = 0) => actor(x, m.c, wx, wz, Object.assign({ style: 'buddy' }, o), wy);
const daveAt = (x, m, wx, wz, o, wy = 0) => actor(x, m.c, wx, wz, Object.assign({ style: 'dave' }, o), wy);
const OPEN = [[-0.62, 1.12, -0.98, 1.3], [0.62, 1.12, 0.98, 1.3]];
const scr3 = (m, p, h = 0, dx = 0) => proj(m.c, [p.x + dx, p.y + h, p.z]);

// a shot: plate and overlay, with an optional punch zoom or shake applied to both. o.plate = use the plate of another plan shot
const SH = (name, from, f, o = {}) => ({ from, name, plate: o.plate, capY: o.capY, draw(t, lt, k) {
  const m = mv(o.plate || name, k), z = o.zoom ? o.zoom(t, lt, k) : 1, q = o.shake ? o.shake(t, lt, k) : 0;
  const wrap = (x, fn) => { x.save(); x.translate(540 + q * Math.sin(t * 83), 1000 + q * Math.cos(t * 71)); const s = z + Math.abs(q) / 400; x.scale(s, s); x.translate(-540, -1000); fn(); x.restore(); };
  return { c: m.c, bg: x => wrap(x, () => mvPlate(x, m)), fg: x => wrap(x, () => f(x, m, t, lt, k)) };
} });
// a shot without a plate (own background)
const CC = cam({ x: 0, y: 1.4, z: 0, pitch: 0, f: 1100, cy: 1040 });
const NP = (name, from, bgf, f, o = {}) => ({ from, name, capY: o.capY, draw(t, lt, k) {
  const z = o.zoom ? o.zoom(t, lt, k) : 1, q = o.shake ? o.shake(t, lt, k) : 0;
  const wrap = (x, fn) => { x.save(); x.translate(540 + q * Math.sin(t * 83), 1000 + q * Math.cos(t * 71)); const s = z + Math.abs(q) / 400; x.scale(s, s); x.translate(-540, -1000); fn(); x.restore(); };
  return { c: CC, bg: x => wrap(x, () => bgf(x, t, lt, k)), fg: x => wrap(x, () => f(x, t, lt, k)) };
} });
const punchIn = (t0, a = 0.08) => t => 1 + a * ease(clamp((t - t0) / 0.2));
const hit = (tFn, a = 34, d = 0.5) => t => { const u = (t - tFn()) / d; return u > 0 && u < 1 ? a * (1 - u) : 0; };
const snapT = () => at('SNAP');
const AIM = (m, mark) => mvAt(m, mark);

// ---------- the jumbo jet, side view, nose to the right, 1000 units long (screen px = units * s) ----------
// o: wing (size factor), flex (wing bend), snap (0..1 wing breaks off and falls), hull (a boat hull under it), wood, squash (flat tyres), glow, rot, tape
function jet(x, cx, cy, s, o = {}) {
  const wing = o.wing === undefined ? 1 : o.wing, W2 = o.wood ? '#d9a566' : '#ffffff', BL = o.wood ? '#8a5a2b' : '#2f6fe0', lw = 12 / s, fx = o.flex || 0, sn = o.snap || 0, sq = o.squash || 0;
  x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.scale(s, s);
  if (o.hull) { path(x, [[-470, 55], [420, 95], [500, 170], [-430, 190]], '#9a5b2b', INK, lw); line(x, [[-420, 150], [450, 140]], '#6e3e1c', lw * 0.8); }
  path(x, [[-470, -50], [-575, -300], [-440, -300], [-310, -70]], W2, INK, lw);
  path(x, [[-557, -250], [-440, -300], [-418, -232], [-520, -205]], BL, INK, lw * 0.7);
  path(x, [[20, -45], [-150, -140 - 40 * fx * wing], [-85, -145 - 40 * fx * wing], [110, -50]], o.wood ? '#c68f55' : '#dfe8f5', INK, lw * 0.8);
  if (!o.hull) [[250, 150], [-70, 150]].forEach(([px, py]) => { line(x, [[px, 70], [px, py - sq * 0.4]], INK, lw * 1.6); ell(x, px, py + 28 - sq, 36, 36 - sq * 0.55, '#2a2a33', INK, lw * 0.7); ell(x, px, py + 28 - sq, 14, 14 - sq * 0.3, '#c9c9d6'); });
  x.beginPath(); x.moveTo(-540, -25); x.lineTo(-450, -105); x.quadraticCurveTo(-40, -135, 320, -105); x.quadraticCurveTo(535, -62, 550, 8); x.quadraticCurveTo(515, 78, 330, 92); x.lineTo(-450, 68); x.closePath();
  x.fillStyle = W2; x.fill(); x.lineWidth = lw * 1.1; x.strokeStyle = INK; x.stroke();
  path(x, [[-470, 36], [320, 58], [525, 36], [512, 62], [330, 88], [-450, 66]], BL, null, 0);
  for (let i = 0; i < 17; i++) ell(x, -400 + i * 38, -55, 8, 11, '#9ad0ff', INK, 3);
  path(x, [[408, -92], [507, -55], [415, -50]], '#26346b', INK, lw * 0.6);
  if (o.pilot) { ell(x, 452, -66, 13, 13, '#ffe0b8', INK, 3); path(x, [[438, -74], [466, -76], [452, -92]], '#16b8b0', INK, 3); ell(x, 448, -66, 2.6, 2.6, INK); ell(x, 458, -66, 2.6, 2.6, INK); }
  // near wing: root at (40, 35)
  const tipY = 235 - 90 * fx * wing, wl = 190 * wing;
  const wingPts = [[70, 25], [70 - wl * 0.9, 25 + (tipY - 25) * wing], [70 - wl * 0.9 + 80 * wing, 25 + (tipY - 25) * wing + 4], [200, 38]];
  const eng = [[-20, 70 + (tipY - 25) * wing * 0.55]];
  if (sn <= 0) { path(x, wingPts, o.wood ? '#c68f55' : '#f1f5fb', INK, lw); eng.forEach(([ex, ey]) => { ell(x, ex, ey, 62, 30, '#cfd6e4', INK, lw * 0.8); ell(x, ex + 52, ey, 11, 26, '#4a5066'); }); if (o.tape) { line(x, [[40, 30], [-30, 110]], '#e8e2c8', 14); line(x, [[110, 35], [10, 120]], '#e8e2c8', 14); } }
  else { path(x, [[70, 25], [110, 18], [200, 38], [140, 52]], '#f1f5fb', INK, lw); const k = sn; x.save(); x.translate(-110 * k, 520 * k * k + 40 * k); x.rotate(-1.5 * k); path(x, wingPts, '#f1f5fb', INK, lw); ell(x, -20, 95, 62, 30, '#cfd6e4', INK, lw * 0.8); x.restore(); }
  if (o.glow) { ell(x, -80, 150, 60 * o.glow, 18 * o.glow, 'rgba(255,170,60,.85)'); }
  x.restore();
}
// a plane-sized silhouette of Dave's face in the cockpit window is part of jet (o.pilot)

// ---------- backgrounds and props for the climb and the cockpit ----------
function skyBg(x, t, hi = 0) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, hi ? '#2b6bd6' : '#58a8ff'); g.addColorStop(1, '#bfe6ff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { const cy = ((rnd(i) * 2200 + t * (260 + rnd(i + 3) * 300)) % 2300) - 150, cx = rnd(i + 8) * 1080; [[0, 0, 150], [-120, 40, 110], [120, 50, 120]].forEach(([dx, dy, r]) => ell(x, cx + dx, cy + dy, r * 1.4, r * 0.7, 'rgba(255,255,255,.92)')); }
}
function ladder(x, t, sp = 760) {
  [330, 750].forEach(rx => { line(x, [[rx, -60], [rx, 2000]], INK, 36); line(x, [[rx, -60], [rx, 2000]], '#9aa0ae', 22); });
  for (let i = 0; i < 16; i++) { const y = ((t * sp + i * 150) % 2400) - 150; line(x, [[330, y], [750, y]], INK, 30); line(x, [[330, y], [750, y]], '#b9bfcc', 17); }
}
function bird(x, px, py, t, s = 1) {
  x.save(); x.translate(px, py); x.scale(s, s); const f = Math.sin(t * 24) * 40;
  path(x, [[-20, 0], [-90, -70 - f], [-130, -40 - f * 0.6], [-30, 20]], '#ff9d3a', INK, 7); path(x, [[20, 0], [90, -70 - f], [130, -40 - f * 0.6], [30, 20]], '#ff9d3a', INK, 7);
  ell(x, 0, 18, 46, 32, '#ff7a30', INK, 8); ell(x, 38, -10, 24, 22, '#ff9d3a', INK, 7); path(x, [[58, -12], [96, -4], [58, 2]], '#ffd21f', INK, 5); ell(x, 44, -16, 5, 5, INK); x.restore();
}
function sweat(x, px, py, t) { for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3) % 1; ell(x, px + (i - 1) * 90 + Math.sin(i * 3) * 20, py - u * 120, 11, 18, BLUE, INK, 3); } }
function cockpitBg(x, t, o = {}) {
  skyBg(x, t * 0.4, 1);
  x.lineJoin = 'round'; x.strokeStyle = '#262a36'; x.lineWidth = 170; x.strokeRect(10, 90, 1060, 1010);
  x.strokeStyle = '#3a4050'; x.lineWidth = 36; x.strokeRect(10, 90, 1060, 1010); line(x, [[540, 90], [540, 1100]], '#262a36', 70);
  x.fillStyle = '#2d313e'; x.fillRect(0, 1100, W, 820);
  path(x, [[0, 1100], [1080, 1100], [1080, 1200], [0, 1200]], '#454b5e', INK, 8);
  [[170, 1370], [540, 1400], [910, 1370]].forEach(([gx, gy], i) => { ell(x, gx, gy, 130, 130, '#10131b', '#9aa0ae', 14); ell(x, gx, gy, 6, 6, '#fff'); const a = t * 3 + i * 2 + Math.sin(t * 7 + i) * 0.4; line(x, [[gx, gy], [gx + Math.cos(a) * 100, gy + Math.sin(a) * 100]], '#ff5c5c', 10); });
}
function yoke(x, px, py, tilt = 0) { x.save(); x.translate(px, py); x.rotate(tilt); line(x, [[0, 260], [0, 40]], INK, 62); line(x, [[0, 260], [0, 40]], '#8e94a6', 40); ell(x, -170, 0, 120, 120, null, INK, 56); ell(x, -170, 0, 120, 120, null, '#8e94a6', 34); ell(x, 170, 0, 120, 120, null, INK, 56); ell(x, 170, 0, 120, 120, null, '#8e94a6', 34); line(x, [[-170, 0], [170, 0]], INK, 56); line(x, [[-170, 0], [170, 0]], '#8e94a6', 34); x.restore(); }
function bigButton(x, px, py, press) { ell(x, px, py + 70, 300, 110, '#5a5f70', INK, 14); ell(x, px, py + 40 + press * 26, 230, 120 - press * 30, '#e8203f', INK, 14); ell(x, px - 60, py + 8 + press * 26, 80, 34, 'rgba(255,255,255,.45)'); }
function snail(x, px, py, t, s = 1) {
  x.save(); x.translate(px, py); x.scale(s, s);
  ell(x, 0, 0, 120, 26, '#8fd070', INK, 7); path(x, [[100, 0], [150, -60], [175, -55], [120, 10]], '#8fd070', INK, 7);
  line(x, [[150, -58], [160 + Math.sin(t * 8) * 8, -110]], INK, 5); line(x, [[168, -55], [188 + Math.sin(t * 8 + 1) * 8, -105]], INK, 5);
  ell(x, 158, -113, 8, 8, '#fff', INK, 3); ell(x, 190, -107, 8, 8, '#fff', INK, 3);
  ell(x, -20, -50, 62, 62, '#ffb06a', INK, 8); ell(x, -20, -50, 34, 34, null, INK, 6); ell(x, -20, -50, 10, 10, INK);
  x.restore();
}
function duck(x, px, py, s = 1, rot = 0) { x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s); ell(x, 0, 0, 56, 40, '#ffe04d', INK, 7); ell(x, 38, -34, 28, 26, '#ffe04d', INK, 7); path(x, [[60, -32], [98, -24], [60, -14]], '#ff9d3a', INK, 5); ell(x, 44, -42, 5, 5, INK); path(x, [[-52, -8], [-92, -34], [-46, 12]], '#ffe04d', INK, 6); x.restore(); }
function hammer(g, hx, hy, rot) { g.save(); g.translate(hx, hy); g.rotate(rot); line(g, [[0, 0], [0, 0.55]], '#9b6a3c', 0.07); box(g, -0.2, 0.5, 0.4, 0.2, 0.03, '#8e94a6', 0.03); g.restore(); }
function ticket(g, hx, hy, rot) { g.save(); g.translate(hx, hy); g.rotate(rot); box(g, -0.28, -0.14, 0.56, 0.3, 0.04, '#fff6b0', 0.03); line(g, [[-0.18, 0.04], [0.18, 0.04]], '#e8203f', 0.04); line(g, [[-0.18, -0.06], [0.1, -0.06]], INK, 0.025); g.restore(); }
function score(x, px, py, k, t) { // a row of 1 to 10 rating bubbles
  if (k <= 0) return; for (let i = 0; i < 10; i++) { const u = clamp(k * 1.6 - i * 0.08), s = back(u); x.save(); x.translate(px + (i - 4.5) * 98, py + Math.sin(t * 6 + i) * 6); x.scale(s, s); ell(x, 0, 0, 44, 44, ['#ff6b6b', '#ff9d3a', '#ffd21f', '#8fd070', '#4ff0e0'][Math.floor(i / 2)], INK, 7); x.fillStyle = INK; x.font = '700 44px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 0, 3); x.restore(); } x.textBaseline = 'alphabetic';
}
function waterLine(x, m, wx, wz, fn) { const q = proj(m.c, [wx, 0, wz]); x.save(); x.beginPath(); x.rect(-300, -300, 1700, q[1] + 300 + 60); x.clip(); fn(); x.restore(); return q[1] + 60; }

function water(x, px, py, k) { // the big splash
  if (k <= 0 || k > 1) return;
  splash(x, px, py, k, '#bfeaff'); splash(x, px + 40, py - 20, k * 0.8, '#ffffff');
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, h = (1 - Math.abs(u) * 0.5) * 420 * Math.sin(Math.min(1, k * 1.3) * Math.PI); line(x, [[px + u * 70, py], [px + u * 170, py - h * 0.6], [px + u * 240, py - h]], '#e6f8ff', 34 * (1 - k * 0.6)); }
}

// ---------- the giant wheel (hook and loop): what 10x looks like next to two stickmen ----------
function giant(x, o = {}) {
  const s = o.s || 1, gx = o.gx === undefined ? 800 : o.gx, base = o.base === undefined ? 1300 : o.base, R = 640 * s, cy = base - R;
  ell(x, 560, -170, 1560 * s, 760 * s, '#2f6fe0', INK, 16); ell(x, 560, -215, 1560 * s, 760 * s, '#ffffff', INK, 16);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) ell(x, 40 + i * 98, 250 + r * 120 - Math.pow((i - 5.5) / 5.5, 2) * 20, 22, 30, '#9ad0ff', INK, 4);
  [-1, 1].forEach(d => line(x, [[gx + d * 150 * s, 520], [gx + d * 150 * s, cy]], INK, 100 * s)), [-1, 1].forEach(d => line(x, [[gx + d * 150 * s, 520], [gx + d * 150 * s, cy]], '#8e94a6', 70 * s));
  box(x, gx - 230 * s, cy - 110 * s, 460 * s, 220 * s, 40, '#6b7186', 12);
  ell(x, gx, cy, R * 0.93, R, '#22232b', INK, 16); ell(x, gx, cy, R * 0.8, R * 0.86, null, '#3a3c48', 22);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; line(x, [[gx + Math.cos(a) * R * 0.84, cy + Math.sin(a) * R * 0.9], [gx + Math.cos(a) * R * 0.97, cy + Math.sin(a) * R * 1.03]], '#14151b', 16); }
  ell(x, gx, cy, R * 0.46, R * 0.5, '#b9bfcc', INK, 14); ell(x, gx, cy, R * 0.16, R * 0.17, '#6b7186', INK, 10);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; ell(x, gx + Math.cos(a) * R * 0.33, cy + Math.sin(a) * R * 0.36, 14 * s, 14 * s, '#6b7186', INK, 5); }
  if (o.label) txt(x, o.label, 540, 330, 250 * s, '#2f6fe0', 1, -0.03);
}
const duo = (x, m, t, od, og) => { const d = mvAt(m, 'dave'), g = mvAt(m, 'gio'); daveAt(x, m, d.x, d.z, od, d.y); gioAt(x, m, g.x, g.z, Object.assign({ look: [-0.6, 0.3] }, og), g.y); return [d, g]; };
const GIO_TICKET = { mood: 'smug', arms: [[-0.3, 0.9, -0.4, 0.7], [0.46, 0.92, 0.5, 1.12]], hold: (gg, a) => ticket(gg, a[1][2], a[1][3] + 0.12, -0.3) };
const wet = (x, m, t, d) => { const q = proj(m.c, [d.x, d.y + 1.85, d.z]); duck(x, q[0] - 6, q[1] - 34, 1.1, shake(t, 0.08, 5)); drops(x, q[0], q[1] + 60, t, 6); };
const JX = 300, JY = 1330; // the jet on the road in the side view
const tire = (t, a = 1) => Math.abs(Math.sin(t * 20)) * a;
const exhaust = (x, t, px, py) => { for (let i = 0; i < 7; i++) { const u = (t * 1.6 + i / 7) % 1; ell(x, px - u * 330, py - u * 40 - Math.sin(i * 3) * 10, 40 + u * 120, 30 + u * 80, `rgba(235,225,225,${0.85 * (1 - u)})`); } };


// ---------- calm remake helpers ----------
function bars(x, k1, k2, t) { // one clear card: wing area x100 against weight x1000
  box(x, 120, 170, 840, 330, 40, 'rgba(20,24,40,0.92)', 6, '#ffd21f');
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const row = (label, y, val, col, k) => {
    x.font = '700 50px P'; x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeText(label, 170, y); x.fillStyle = '#ffffff'; x.fillText(label, 170, y);
    box(x, 170, y + 34, 740, 54, 27, '#2c3350', 0); if (k > 0) box(x, 170, y + 34, Math.max(54, 740 * val * k), 54, 27, col, 0);
  };
  row('WING AREA  x100', 245, 0.1, '#7ff0e6', k1); row('WEIGHT  x1,000', 385, 1.0, '#ff6b6b', k2);
}
const CAL = { plate: 'farm', capY: 1180 };
const calmDuoShot = (name, from, od, og, extra, o = {}) => SH(name, from, (x, m, t, lt) => { giant(x, { s: 1 + 0.01 * lt, gx: 800 }); duo(x, m, t, od(t, lt), og(t, lt)); if (extra) extra(x, m, t, lt); }, Object.assign({ plate: 'farm', capY: 1180 }, o));
const lakeDuo = (name, from, od, og, extra) => SH(name, from, (x, m, t, lt) => { const dd = duo(x, m, t, od(t, lt), og(t, lt)); if (extra) extra(x, m, t, lt, dd); }, { plate: 'lake', capY: 1330 });
const still = Math.PI / 2;

episode({
  title: 'TEN TIMES\nBIGGER?!',
  titleEnd: 2.6,
  tail: 0.9,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: [['jumbo jet', '#ffe04d'], ['hundred', '#7ff0e6'], ['thousand', '#ff6b6b'], ['Snap', '#ff6b6b'], ['boat', '#7ff0e6'], ['Spruce Goose', '#ffe04d'], ['twenty times bigger', '#ff6b6b']],
  shots: [
    calmDuoShot('hook', 0, (t, lt) => ({ mood: 'worried', look: [0.2, 0.9] }), (t, lt) => Object.assign({ look: [-0.6, 0.3] }, GIO_TICKET), null, { zoom: (t, lt) => 1 + 0.008 * t }),
    calmDuoShot('ten', WI('Ten times'), (t, lt) => ({ mood: 'worried', look: [0.3, 0.9] }), (t, lt) => Object.assign({ look: [-0.6, 0.3] }, GIO_TICKET), (x, m, t, lt) => { card(x, '10x BIGGER', 540, 420, 120, '#ffd21f', INK, pop(t, at('Ten times') + 0.05), 0); }),
    calmDuoShot('fly', WI('Dave has'), (t, lt) => ({ mood: 'worried', look: [0.7, 0.2] }), (t, lt) => Object.assign({ look: [-0.8, 0.2] }, GIO_TICKET)),
    calmDuoShot('huge', WI('Its huge'), (t, lt) => ({ mood: 'shock', look: [0.3, 0.95], arms: OPEN }), (t, lt) => ({ mood: 'smug', pose: 'present', look: [-0.6, 0.3] })),
    SH('wing', WI('The wing area'), (x, m, t, lt) => { jet(x, JX + 180, 1000, 0.7, { pilot: true }); bars(x, ease(clamp((lt - 0.3) / 1.4)), 0, t); }, { plate: 'side', capY: 1300 }),
    SH('heavy', WI('But the plane'), (x, m, t, lt) => { const sg = 0.35 * ease(clamp((lt - 0.2) / 1.0)); jet(x, JX + 180, 1000, 0.7, { pilot: true, squash: 6 * sg }); bars(x, 1, sg, t); }, { plate: 'side', capY: 1300 }),
    SH('heavy2', WI('thousand times'), (x, m, t, lt) => { const sg = ease(clamp(lt / 1.3)); jet(x, JX + 180, 1000 + 14 * sg, 0.7, { pilot: true, squash: 26 * sg }); bars(x, 1, 0.35 + 0.65 * sg, t); for (let i = 0; i < 4; i++) { const u = clamp((lt - 0.9) / 1.0); ell(x, 200 + i * 150, 1190 - u * 30, 36 + u * 50, 22 + u * 26, `rgba(220,210,190,${0.6 * (1 - u)})`); } }, { plate: 'side', capY: 1300 }),
    SH('wingzoom', WI('The wings'), (x, m, t, lt) => { const f = 0.3 + 0.7 * ease(clamp(lt / 1.6)); jet(x, 640, 930, 1.45, { wing: 0.5, flex: f, squash: 14 }); }, { plate: 'side', capY: 1300 }),
    SH('snap', WI('Snap'), (x, m, t, lt) => { const sn = clamp((lt - 0.05) / 1.3); jet(x, 470 - 30 * sn, 1100 + 70 * sn * sn, 0.8, { pilot: true, wing: 0.5, snap: sn, rot: -0.1 * ease(sn), squash: 14 }); burst(x, 560, 640, 'SNAP!', 1.0, clamp(lt / 0.9)); }, { plate: 'side', capY: 1300 }),
    SH('noprob', WI('No problem'), (x, m, t, lt) => { const g = mvAt(m, 'gio'); jet(x, 250, 930 + Math.sin(t * 2) * 5, 0.36, { pilot: true, hull: true, tape: true, wing: 0.5 }); gioAt(x, m, g.x, g.z, { mood: 'smug', pose: 'thumb', look: [0.4, 0.1], hold: (gg, a) => hammer(gg, a[1][2], a[1][3], -0.5 + Math.sin(t * 5) * 0.45) }, g.y); }, { plate: 'lake', capY: 1330 }),
    SH('float', WI('It floats'), (x, m, t, lt) => { const u = clamp(lt / 1.4); jet(x, lerp(300, 560, easeOut(u)), 1000 + Math.sin(t * 3) * 6, 0.62, { pilot: true, hull: true, tape: true, wing: 0.5 }); splash(x, lerp(300, 560, easeOut(u)) - 270, 1110, (t * 0.9) % 1, '#e6f8ff'); }, { plate: 'lake2', capY: 1300 }),
    SH('goose', WI('Just like'), (x, m, t, lt) => { jet(x, 560, 960 + Math.sin(t * 2.5) * 6, 0.8, { wood: true, hull: true, pilot: false, wing: 1.4 }); card(x, 'SPRUCE GOOSE', 540, 330, 110, '#d9a566', INK, pop(t, at('Spruce Goose') - 0.1), 0); }, { plate: 'lake2', capY: 1300 }),
    SH('wood', WI('a giant'), (x, m, t, lt) => { const u = clamp(lt / 2.6); jet(x, lerp(560, 500, u), 960 + Math.sin(t * 2.5) * 6, 0.8, { wood: true, hull: true, pilot: false, wing: 1.4 }); }, { plate: 'lake2', capY: 1300 }),
    SH('goose2', WI('It flew'), (x, m, t, lt) => { const u = clamp(lt / 2.6); jet(x, lerp(520, 640, u), 940 - 34 * Math.sin(u * 3.14) + Math.sin(t * 2.5) * 4, 0.8, { wood: true, hull: true, pilot: false, wing: 1.4, rot: -0.03 }); card(x, 'FLEW ONCE. ABOUT 1 MILE.', 540, 330, 76, '#ffffff', INK, pop(t, at('flew once') - 0.2), 0); }, { plate: 'lake2', capY: 1300 }),
    lakeDuo('ask1', WI('Subscribe'), (t) => ({ mood: 'happy', look: [1, 0.1] }), (t) => ({ mood: 'happy', pose: 'present' }), (x, m, t, lt) => { step(x, 1, 'SUBSCRIBE', '', pop(t, at('Subscribe'))); subscribe(x, clamp((lt - 0.2) / 0.7, 0.01, 1), 540, 660); }),
    lakeDuo('ask2', WI('tell us'), (t) => ({ mood: 'happy', pose: 'point', look: [1, 0] }), (t) => ({ mood: 'happy', pose: 'present' }), (x, m, t, lt) => { step(x, 2, 'TYPE A CITY', 'TO PARK IT', pop(t, at('tell us'))); commentBox(x, typed('PARIS', t, at('tell us') + 0.5, 0.5), pop(t, at('tell us') + 0.2), t, 680); }),
    lakeDuo('ask3', WI('send this'), (t) => ({ mood: 'happy', pose: 'thumb' }), (t) => ({ mood: 'laugh', pose: 'wave' }), (x, m, t, lt) => { step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('send this'))); const u = clamp((lt - 0.2) / 1.0); plane(x, lerp(220, 900, ease(u)), lerp(850, 720, u) - Math.sin(u * 3.1416) * 120, 0.7, -0.22 + u * 0.5); }),
    lakeDuo('next', WI('Next time'), (t) => ({ mood: 'worried', look: [0.6, 0.6] }), (t) => ({ mood: 'smug', pose: 'present', look: [-0.5, 0.3] }), (x, m, t, lt) => { card(x, '20x BIGGER', 540, 420, 130, '#ff6b6b', '#fff', pop(t, at('twenty') - 0.1), 0); }),
    SH('look', WI('Dave Look'), (x, m, t, lt) => { const u = ease(clamp(lt / 1.2)); giant(x, { s: lerp(1.0, 1.18, u), label: '20x' }); const d = mvAt(m, 'dave'), g = mvAt(m, 'gio'); daveAt(x, m, d.x, d.z, { mood: u > 0.5 ? 'shock' : 'worried', look: [0.2, u > 0.4 ? 0.95 : 0] }, d.y); gioAt(x, m, g.x, g.z, { pose: 'point', mood: 'smug', look: [-0.3, 0.7] }, g.y); }, { plate: 'farm', capY: 1180 }),
  ],
  sfx: () => [
    ['creak', at('The wings') + 0.3], ['crash', at('Snap')], ['splash', at('It floats')], ['ding', at('It flew') + 0.6], ['pop', at('Subscribe') + 0.2], ['whoosh', at('Next time')],
  ],
});
