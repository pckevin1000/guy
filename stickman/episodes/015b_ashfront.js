// EPISODE 015b: ASHFRONT PROMO (30 Dec 2026), the owner's own Roblox game. Hook H6 (weird invention, "look what I made") with a curiosity text: DAVE MADE A GAME.
// World: a NEW one, our own living room at night (living3d in worlds.js: window with the night city, bookshelf, floor lamp, couch, coffee table, big TV on its own constant cool light). No Maravista plates.
// The owner's development footage plays ON the TV (tvtrack.py builds the frames; render.js puts the frame of the moment in window.TVF; the footage's real sound is muxed by make.py).
// Voices: narrator George (not drawn, 0-3.6 and 33.1-36.75), Dave (Liam) and Gio, one track of 36.75 s. The speaker's mouth moves on the words (face option `talk`).
// Gags: Dave nervous-proud, Gio cheers; Dave traces the bullet drop with his finger; Dave flinches at the rocket; at the house explosion (12.55) Dave is blasted off the couch over the camera and pops up
// behind the couch; popcorn flies; Dave builds a cushion base, steals Gio's popcorn; "No date yet"; Dave searches for players with binoculars hands; they pat the empty seat ("join us"); Gio types the code in the air;
// a drawn wooden crate with a ? and a constant glow; the TV fireball makes both jump; loop: last picture = first picture (rifle on the TV, Dave nervous).
// Photosensitivity: no flashes of our own (no white cut flash: ep.noCutFlash), the TV light on the actors is a constant glow and never follows the footage.
// Label "Development footage, not final gameplay" on every shot.

(() => {   // own scope: the engine files already use short global names
const TEXT = "Dave made a Roblox game all by himself. It is called Ashfront. Every gun reloads differently and every bullet drops. Smoke! Rockets! And Dave, do not stand in that house. 25 versus 25. Build a base, steal their supplies. This is early footage, not final gameplay. No date yet. But I want to release it as soon as I can. I am looking for players to join us on Roblox soon. When it launches, type the code STICKMAN. One free crate with a chance at an ultra-rare item. Subscribe and comment I'm in if you want to play with us";
// word numbers (0-based)
const W_ = { dave: 0, roblox: 3, all: 5, himself: 7, it: 8, called: 10, ashfront: 11, every: 12, reloads: 14, every2: 17, bullet: 18, drops: 19, smoke: 20, rockets: 21, and: 22, dave2: 23, do: 24, stand: 26, that: 28, house: 29, n25a: 30, versus: 31, n25b: 32, build: 33, base: 35, steal: 36, supplies: 38, this: 39, early: 41, footage: 42, not: 43, gameplay: 45, no: 46, date: 47, yet: 48, but: 49, release: 53, soon1: 56, can: 59, i2: 60, looking: 62, players: 64, to: 65, join: 66, roblox2: 69, soon2: 70, when: 71, launches: 73, type: 74, code: 76, stickman: 77, one: 78, free: 79, crate: 80, chance: 83, an: 85, ultra: 86, item: 87, subscribe: 88, comment: 90, im: 91, you: 94, play: 97 };
const A = k => at(W_[k]);
const C_DAVE = '#ff9d73', C_GIO = '#b49cff', KEYS = '#ffd21f', OK = '#7dff9a', CYAN = '#4ff0e0', RED = '#ff5a5a', BLUE = '#5aa0ff';
const T_ROCKET = 9.66, T_BOOM = 12.55, T_FIRE = 33.33, TURNS = [[0, 3.6, 'george'], [3.6, 8.88, 'dave'], [8.88, 13.2, 'gio'], [13.2, 17.84, 'dave'], [17.84, 21.6, 'gio'], [21.6, 26.88, 'dave'], [26.88, 33.12, 'gio'], [33.12, 40, 'george']];

// ---------------------------------------------------------------- helpers
const pop = (t, t0, d = 0.22) => clamp((t - t0) / d);
const seq = (t, L) => { let r = L[0][1]; for (const q of L) if (t >= q[0]) r = q[1]; return r; };
const armsMix = (a, b, u) => mix(typeof a === 'string' ? POSES[a] : a, typeof b === 'string' ? POSES[b] : b, ease(u));
const calm = (t, i = 0) => Math.sin(t * 2.2 + i) * 0.018;
const shk = (t, t0, amp = 24, len = 0.5) => { const u = t - t0; return u > 0 && u < len ? [Math.sin(u * 83) * amp * (1 - u / len), Math.cos(u * 71) * amp * 0.7 * (1 - u / len)] : [0, 0]; };
const V3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
// mouth openness of one speaker on the words he says (undefined = not his turn: the mood's own mouth)
function talk(t, who) {
  const turn = TURNS.find(q => t >= q[0] && t < q[1]); if (!turn || turn[2] !== who) return undefined;
  const w = WORDS.find(w => t >= w.s - 0.03 && t <= w.e + 0.04); if (!w) return undefined;
  return 0.3 + 0.7 * Math.abs(Math.sin((t - w.s) * 15 + w.s * 7));
}
const speaks = (t, who) => { const q = TURNS.find(q => t >= q[0] && t < q[1]); return !!q && q[2] === who; };
// camera that looks from p at q (world), f in pixels, cy = where the looked-at point lands on screen
function aim(p, q, f = 1100, cy = 960, extra = {}) { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2]; return cam(Object.assign({ x: p[0], y: p[1], z: p[2], yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), f, cy, noBoost: true }, extra)); }
// a camera path over one shot: s = {p: [from, to], a: [from, to], f: [from, to], cy, sw: handheld amount}
function rig(s, k, t) {
  const u = ease(k), p = V3(s.p[0], s.p[1] || s.p[0], u), a = V3(s.a[0], s.a[1] || s.a[0], u), f = lerp(s.f[0], (s.f[1] === undefined ? s.f[0] : s.f[1]), u), sw = s.sw === undefined ? 1 : s.sw;
  p[0] += Math.sin(t * 1.7) * 0.012 * sw; p[1] += Math.sin(t * 2.3 + 1) * 0.01 * sw; a[1] += Math.sin(t * 1.3 + 2) * 0.012 * sw;
  return aim(p, a, f, s.cy || 960, { sx: Math.sin(t * 2.9) * 2.5 * sw, sy: Math.sin(t * 3.3 + 1) * 2 * sw });
}

// ---------------------------------------------------------------- the stage: couch left, TV right, both turned a little towards the camera (F = front); in B (behind the couch) the couch faces the TV
const ARR_F = { couch: { x: -0.95, z: 0.3, yaw: 2.3 }, tv: { x: 1.15, z: 1.1, yaw: 0.6 } }, ARR_B = { couch: { x: -0.95, z: 0.3, yaw: 1.45 }, tv: { x: 1.3, z: -0.15, yaw: 1.77 } };
const seatA = (arr, u, dz = -0.08, y = 0) => rotP(arr.couch.x, arr.couch.z, arr.couch.yaw)(-u, y, dz);   // u: to the right as seen from the front of the couch
const U_DAVE = -0.72, U_GIO = 0.0, U_FREE = 0.72;
const tvMid = arr => [arr.tv.x, LR.TVY + LR.TVH / 2, arr.tv.z];                                               // centre of the screen
const tvAxis = (arr, d, da = 0) => { const th = Math.atan2(-Math.cos(arr.tv.yaw), -Math.sin(arr.tv.yaw)) + da, m = tvMid(arr); return [m[0] + Math.cos(th) * d, m[1], m[2] + Math.sin(th) * d]; };   // d metres in front of the screen (da: turned aside)
const headOf = (arr, u, y = 1.5) => { const p = seatA(arr, u); return [p[0], y, p[2]]; };

function legsSit(g, o) {
  [-1, 1].forEach((s, i) => { const sw = o && o.sw ? Math.sin(o.sw + i * 2.4) * 0.06 : 0, kx = s * 0.17, fx = s * 0.21 + sw, fy = 0.07 + (o && o.up ? o.up * (i ? 0.2 : 0.12) : 0);
    line(g, [[s * 0.12, 0.62], [kx, 0.58]], INK, 0.09); line(g, [[kx, 0.58], [fx, fy]], INK, 0.085); ell(g, fx + s * 0.05, fy, 0.13, 0.07, INK); ell(g, fx + s * 0.08, fy + 0.025, 0.045, 0.018, 'rgba(255,255,255,.7)'); });
}
// a person at a world point p3 = [x, y, z] (feet / seat floor); o: guy options (+ legs: {sw, up} to show hanging legs, sc: scale)
function person(x, c, p3, style, o = {}) {
  billboard(x, c, p3, g => { if (o.sc) g.scale(o.sc, o.sc); guy(g, Object.assign({ style }, o)); if (o.legs && !o.back) legsSit(g, o.legs); });
}
const PU = [[-0.4, 0.86, -0.38, 0.62], [0.4, 0.86, 0.38, 0.62]];                        // idle arms
const CLASP = [[-0.4, 0.86, -0.07, 0.8], [0.4, 0.86, 0.07, 0.8]];                        // nervous hands together
const HIPS = [[-0.52, 0.9, -0.24, 0.7], [0.52, 0.9, 0.24, 0.7]];
const CHEER = [[-0.55, 1.2, -0.62, 1.6], [0.55, 1.2, 0.62, 1.6]];
const SHRUG = [[-0.5, 0.98, -0.62, 1.04], [0.5, 0.98, 0.62, 1.04]];
const bucketHold = [[-0.4, 0.86, -0.2, 0.74], [0.4, 0.86, 0.2, 0.74]];

// ---------------------------------------------------------------- props (metres, y up, origin = foot)
function bucket(g, pile = 1) {   // striped popcorn bucket, 0.36 wide, 0.42 tall
  for (let i = 0; i < 9; i++) { const a = i * 0.7, px0 = Math.cos(a) * 0.12 * (i % 3 ? 1 : 0.4), py0 = 0.4 + 0.06 * pile + Math.sin(a * 1.3) * 0.045 + (i % 2) * 0.03; ell(g, px0, py0, 0.07, 0.06, i % 3 ? '#fff6d8' : '#ffe9a0', INK, 0.014); }
  path(g, [[-0.16, 0.02], [0.16, 0.02], [0.19, 0.4], [-0.19, 0.4]], '#fff', INK, 0.028);
  [-0.15, -0.05, 0.05, 0.14].forEach((a, i) => { if (i % 2 === 0) path(g, [[a - 0.045 + 0.003, 0.025], [a + 0.045 - 0.003, 0.025], [a + 0.053, 0.395], [a - 0.053, 0.395]], '#e8433a'); });
  path(g, [[-0.16, 0.02], [0.16, 0.02], [0.19, 0.4], [-0.19, 0.4]], null, INK, 0.028);
}
function can(g, col) { rbox(g, -0.05, 0, 0.1, 0.17, 0.02, col, INK, 0.018); line(g, [[-0.045, 0.12], [0.045, 0.12]], '#fff', 0.025); ell(g, 0, 0.17, 0.05, 0.014, '#dfe3ee', INK, 0.012); }
function cushionSpr(g, col = '#f0bd3f') { rbox(g, -0.42, 0, 0.84, 0.26, 0.1, col, INK, 0.035); line(g, [[-0.34, 0.13], [0.34, 0.13]], 'rgba(120,70,0,.35)', 0.02); rbox(g, -0.36, 0.17, 0.4, 0.05, 0.025, 'rgba(255,255,255,.3)'); }
// the wooden crate (0.9 x 0.78 m): planks, brackets, a big ? ; o.lid = lid opening 0..1
function crate(g, o = {}) {
  const lid = o.lid || 0, bw = 0.9, bh = 0.62;
  rbox(g, -bw / 2, 0, bw, bh, 0.04, '#b7803f', INK, 0.04);
  for (let i = 1; i < 3; i++) line(g, [[-bw / 2 + 0.02, bh * i / 3], [bw / 2 - 0.02, bh * i / 3]], '#7a4e22', 0.03);
  [-0.31, 0.31].forEach(px0 => { rbox(g, px0 - 0.045, 0, 0.09, bh, 0.015, '#d29a52', INK, 0.025); });
  [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([s, u]) => { const bx = s * (bw / 2 - 0.06), by = u ? bh - 0.06 : 0.06; path(g, [[bx - 0.06, by - 0.06], [bx + 0.06, by - 0.06], [bx + 0.06, by + 0.06], [bx - 0.06, by + 0.06]], '#8c93a8', INK, 0.02); ell(g, bx, by, 0.014, 0.014, '#d8dcec'); });
  ell(g, 0, bh / 2 + 0.01, 0.22, 0.22, '#ffd34d', INK, 0.04);
  gt(g, '?', 0, bh / 2 + 0.01, 0.34, INK, 0.3);
  g.save(); g.translate(-bw / 2, bh); g.rotate(lid * 0.55); rbox(g, 0, 0, bw, 0.13, 0.035, '#c98f48', INK, 0.04); line(g, [[0.06, 0.065], [bw - 0.06, 0.065]], 'rgba(255,255,255,.25)', 0.02); g.restore();
}
function gt(g, s, px0, py0, h, col, max) { g.save(); g.translate(px0, py0); g.scale(h / 100, -h / 100); g.font = '700 100px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 6, max ? max / h * 100 : undefined); g.restore(); }
function kernels(x, t, t0, ox, oy, n = 22) {   // popcorn in the air (screen space, ballistic), from (ox, oy)
  const u = t - t0; if (u < 0 || u > 1.6) return;
  for (let i = 0; i < n; i++) { const vx = (rnd(i + 3) - 0.5) * 900, vy = -(450 + rnd(i + 9) * 900), px0 = ox + vx * u, py0 = oy + vy * u + 1500 * u * u, r = 9 + rnd(i + 5) * 9; if (py0 > 2000) continue; x.save(); x.translate(px0, py0); x.rotate(u * (3 + rnd(i) * 6)); ell(x, 0, 0, r * 1.2, r, i % 3 ? '#fff6d8' : '#ffe9a0', INK, 3.5); ell(x, -r * 0.3, -r * 0.2, r * 0.45, r * 0.4, '#fff'); x.restore(); }
}

// ---------------------------------------------------------------- text and cards (screen space)
function txt(x, s, px0, py0, size, fill, o = {}) {
  x.save(); x.translate(px0, py0); if (o.rot) x.rotate(o.rot); if (o.sc) x.scale(o.sc, o.sc); x.font = `700 ${size}px P`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (o.stroke !== 0) { x.lineWidth = o.stroke || size * 0.22; x.strokeStyle = o.sCol || '#000'; x.strokeText(s, 0, 0, o.max); }
  x.fillStyle = fill; x.fillText(s, 0, 0, o.max); x.restore();
}
function panel(x, w, h, col, k, cx, cy) { const sc = 0.88 + 0.12 * easeOut(k); x.translate(cx, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 1.6); x.fillStyle = 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 44); x.fill(); x.lineWidth = 11; x.strokeStyle = col; x.stroke(); }
function devLabel(x) {   // the small label whenever footage is visible: white, dark outline, 34 px, inside the safe zone, below the captions
  x.save(); x.font = '700 34px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const s = 'Development footage, not final gameplay';
  x.lineWidth = 9; x.strokeStyle = 'rgba(0,0,0,.9)'; x.strokeText(s, 520, 1412, 900); x.fillStyle = '#fff'; x.fillText(s, 520, 1412, 900); x.restore();
}
function ashBanner(x, t) {   // ASHFRONT, big, while the name is spoken
  const t0 = A('ashfront') - 0.1, t1 = 5.32, u = t - t0; if (u < 0 || t > t1) return;
  const k = back(u / 0.22), a = clamp((t1 - t) / 0.18), s = lerp(1.35, 1, easeOut(u / 0.22));
  x.save(); x.globalAlpha = a * clamp(u / 0.08);
  for (let i = 0; i < 26; i++) { const ph = (t * 0.35 + rnd(i) * 3) % 1; x.fillStyle = `rgba(190,185,200,${0.55 * (1 - ph)})`; x.beginPath(); x.ellipse(120 + rnd(i + 4) * 840 + Math.sin(t * 1.4 + i) * 20, 250 + ph * 380, 4 + rnd(i + 2) * 5, 2.5 + rnd(i + 7) * 3, rnd(i) * 3, 0, 7); x.fill(); }
  txt(x, 'ASHFRONT', 540, 370, 178, '#ffe04d', { rot: -0.04, sc: s * Math.min(1, k), stroke: 44, max: 960 });
  txt(x, 'A ROBLOX GAME BY DAVE', 540, 482, 46, '#fff', { rot: -0.04, stroke: 14, max: 800 }); x.restore();
}
function vs25(x, t) {   // 25 vs 25, big, while it is spoken
  const t0 = A('n25a') - 0.05, t1 = 15.36; if (t < t0 || t > t1) return; const k = pop(t, t0, 0.25), a = clamp((t1 - t) / 0.16);
  x.save(); x.globalAlpha = a; x.translate(540, 380); x.scale(back(k) * 0.98 + 0.02, back(k) * 0.98 + 0.02);
  txt(x, '25', -290, 0, 250, RED, { stroke: 50 }); txt(x, 'vs', 0, 24, 100, '#fff', { stroke: 26 }); txt(x, '25', 290, 0, 250, BLUE, { stroke: 50 });
  x.restore();
}
function noDate(x, t) {   // a tear-off calendar page: NO DATE YET
  const t0 = A('no') - 0.05, t1 = 21.5; if (t < t0 || t > t1) return; const k = pop(t, t0, 0.25), a = clamp((t1 - t) / 0.15);
  x.save(); x.globalAlpha = a; x.translate(540, 390); x.rotate(lerp(-0.2, -0.03, easeOut(k * 1.3))); x.scale(0.8 + 0.2 * back(k), 0.8 + 0.2 * back(k));
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.roundRect(-340, -160, 700, 340, 30); x.fill();
  x.fillStyle = '#fff6ea'; x.beginPath(); x.roundRect(-350, -175, 700, 340, 30); x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#e03a46'; x.beginPath(); x.roundRect(-350, -175, 700, 92, [30, 30, 0, 0]); x.fill(); x.stroke();
  [-200, 0, 200].forEach(px0 => { x.fillStyle = '#8c93a8'; x.beginPath(); x.roundRect(px0 - 14, -205, 28, 60, 12); x.fill(); x.lineWidth = 6; x.stroke(); });
  txt(x, 'NO DATE YET', 0, -128, 56, '#fff', { stroke: 0 }); txt(x, '? ? ?', 0, -10, 120, '#d8232f', { stroke: 12, sCol: '#fff' });
  txt(x, 'WHEN IT IS READY', 0, 98, 46, INK, { stroke: 0 }); x.restore();
}
function lookingFor(x, t) {   // LOOKING FOR PLAYERS (the word Roblox as plain text)
  const t0 = A('looking') - 0.1, t1 = 26.58; if (t < t0 || t > t1) return; const k = pop(t, t0, 0.25), a = clamp((t1 - t) / 0.16);
  x.save(); x.globalAlpha = a; panel(x, 880, 330, CYAN, k, 540, 400); x.globalAlpha = a * clamp(k * 1.5);
  txt(x, 'LOOKING FOR', 0, -92, 88, '#fff', { stroke: 0 }); txt(x, 'PLAYERS', 0, 2, 128, KEYS, { stroke: 0 }); txt(x, 'ON ROBLOX', 0, 100, 62, CYAN, { stroke: 0 }); x.restore();
}
function codeCard(x, t) {   // CODE: STICKMAN from 27.8 to 33; "1 FREE CRATE", then "A CHANCE AT AN ULTRA-RARE ITEM", small print
  const t0 = 27.8, t1 = 33.06; if (t < t0 || t > t1) return; const k = pop(t, t0, 0.25), a = clamp((t1 - t) / 0.15) * clamp((t - t0) / 0.1);
  x.save(); x.globalAlpha = a; x.save(); panel(x, 880, 290, KEYS, k, 540, 330); x.globalAlpha = a * clamp(k * 1.5);
  txt(x, 'CODE:', 0, -82, 70, '#c9c2e8', { stroke: 0 }); const w = pop(t, A('stickman') - 0.05, 0.2), sc = 1 + 0.1 * Math.sin(Math.min(1, w) * Math.PI); txt(x, 'STICKMAN', 0, 40, 156, KEYS, { stroke: 0, sc, max: 800 }); x.restore();
  if (t >= A('one') - 0.05 && t < A('an') - 0.05) { const q = pop(t, A('one') - 0.05, 0.22); txt(x, '1 FREE CRATE', 540, 540, 92, '#fff', { stroke: 22, sc: 0.8 + 0.2 * back(q) }); }
  if (t >= A('an') - 0.05) { const q = pop(t, A('an') - 0.05, 0.22), s = 0.85 + 0.15 * back(q); txt(x, 'A CHANCE AT', 540, 500, 76, '#fff', { stroke: 20, sc: s }); txt(x, 'AN ULTRA-RARE ITEM', 540, 582, 76, KEYS, { stroke: 20, sc: s, max: 940 }); }
  if (t >= A('one') - 0.05) { x.globalAlpha = a * pop(t, A('one'), 0.3); txt(x, 'Works when the game launches. Cosmetic items only.', 520, 1216, 30, '#fff', { stroke: 9, max: 900 }); }
  x.restore();
}
function askCard(x, n, lines, t, t0, cy, col) {
  if (t < t0) return; const e = easeOut((t - t0) / 0.32), h = lines.length > 1 ? 210 : 170; x.save(); x.globalAlpha = clamp((t - t0) / 0.12); panel(x, 860, h, col, 1, 495, cy - (1 - e) * 110); x.globalAlpha = clamp((t - t0) / 0.15);
  ell(x, -345, 0, 62, 62, col, INK, 8); x.fillStyle = INK; x.font = '700 84px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), -345, 6); x.fillStyle = '#fff'; x.font = '700 64px P'; lines.forEach((s, i) => x.fillText(s, 70, (i - (lines.length - 1) / 2) * 74 + 4, 640)); x.restore();
}
function overlays(x, t) {
  ashBanner(x, t); vs25(x, t); noDate(x, t); lookingFor(x, t); codeCard(x, t);
  if (t >= 33.1 && t < 40) { askCard(x, 1, ['SUBSCRIBE'], t, 33.1, 290, '#ff6b6b'); askCard(x, 2, ["COMMENT: I'M IN"], t, 34.06, 490, CYAN); }
}
// the bullet drop: a dotted arc that droops, drawn over the footage while "every bullet drops" is spoken
function dropArc(x, t) {
  const t0 = A('every2') + 0.05, t1 = 8.86; if (t < t0 || t > t1) return; const u = clamp((t - t0) / 0.9), a = clamp((t1 - t) / 0.15); x.save(); x.globalAlpha = a; x.lineCap = 'round';
  const P = v => [130 + v * 820, 560 + 80 * v - 140 * Math.sin(v * 1.8) + 520 * v * v * v];
  for (let i = 0; i < 26; i++) { const v = i / 25; if (v > u) break; const p = P(v); x.fillStyle = i % 2 ? '#ffe04d' : '#fff'; x.beginPath(); x.arc(p[0], p[1], 9 + 3 * v, 0, 7); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 3; x.stroke(); }
  const p = P(u); x.translate(p[0], p[1]); x.rotate(0.9 + u); rbox(x, -26, -9, 52, 18, 8, '#ffd34d', '#000', 5); rbox(x, 14, -9, 14, 18, 8, '#ff8a3a'); x.restore();
}

// ---------------------------------------------------------------- the shot wrapper: room in bg, everything else in fg
const CAPY = 1290;
const SH = (name, from, f, o = {}) => ({ from, name, capY: o.capY || CAPY, draw(t, lt, k) {
  const r = f(t, lt, k), sk = o.shake ? o.shake(t) : [0, 0]; r.c.sx += sk[0]; r.c.sy += sk[1];
  this.capY = name === 'hook' && t < 0.05 ? 9999 : (o.capY || CAPY);
  const arr = r.arr || ARR_F;
  return { c: r.c, bg: x => livingRoom(x, r.c, t, { couch: arr.couch, tv: arr.tv, noCouch: true, table: false }), fg: x => { r.fg(x); dropArc(x, t); overlays(x, t); devLabel(x); } };
} });

// Dave and Gio on the couch seen from the front: the people behind it, the couch, the two sitters, the table
function sitters(x, c, t, arr, d, g, o = {}) {
  const sd = seatA(arr, U_DAVE), sg = seatA(arr, U_GIO);
  if (o.behind) o.behind(x);
  livingCouch(x, c, arr.couch);
  if (!o.noDave) person(x, c, [sd[0], 0, sd[2]], 'dave', Object.assign({ sit: true, legs: { sw: 0 }, talk: talk(t, 'dave') }, d));
  if (!o.noGio) person(x, c, [sg[0], 0, sg[2]], 'buddy', Object.assign({ sit: true, legs: { sw: 0 }, talk: talk(t, 'gio') }, g));
  if (o.table !== false) livingTable(x, c, arr.couch);
  if (o.after) o.after(x);
}
// the same two seen from behind: the table far away, the sitters, then the couch (its backrest hides their lower bodies)
function behind(x, c, t, arr, d, g, o = {}) {
  const sd = seatA(arr, U_DAVE), sg = seatA(arr, U_GIO), sf = seatA(arr, U_FREE);
  livingTable(x, c, arr.couch);
  if (!o.noDave) person(x, c, [sd[0], o.dy || 0, sd[2]], 'dave', Object.assign({ sit: true, back: true }, d));
  if (!o.noGio) person(x, c, [sg[0], 0, sg[2]], 'buddy', Object.assign({ sit: true, back: true }, g));
  livingCouch(x, c, arr.couch);
  if (o.after) o.after(x);
}
const bob = (t, who) => speaks(t, who) ? Math.abs(Math.sin(t * 11)) * 0.018 : 0;

// ---------------------------------------------------------------- the camera of frame 0 (the last shot ends on it too: the loop)
const HOOKP = { p: [1.2, 1.5, -2.6], a: [-0.4, 1.35, 0.6], f: 850 };
const FDAVE = { mood: 'worried', arms: CLASP, tilt: 0.05, look: [0.7, 0.3] }, FGIO = { mood: 'happy', arms: [[-0.4, 0.86, -0.3, 0.7], [0.4, 0.86, 0.3, 0.7]], look: [0.7, 0.4], tilt: -0.04 };
const TVB = tvMid(ARR_B), TVF_ = tvMid(ARR_F);

// ---------------------------------------------------------------- the episode
const colors = [];
const paint = (a, b, col) => { for (let i = a; i <= b; i++) colors.push([i, col]); };
paint(8, 19, C_DAVE); paint(20, 29, C_GIO); paint(30, 38, C_DAVE); paint(39, 48, C_GIO); paint(49, 70, C_DAVE); paint(71, 87, C_GIO);
[11, 77, 88, 90, 91, 92].forEach(i => colors.push([i, KEYS]));
const S = (name, from, f, o) => SH(name, W_[from] === undefined ? from : W_[from], f, o);

episode({
  title: 'DAVE MADE\nA GAME',
  titleEnd: 3.0,
  noCutFlash: true,
  tail: 0.25,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors,
  shots: [
    // 1 HOOK (0 - 1.6): frame 0 = the TV with the rifle firing + Dave's nervous face; the title fades at 3 s
    SH('hook', 0, (t, lt, k) => { const c = rig({ p: [HOOKP.p, [1.05, 1.5, -2.35]], a: [HOOKP.a, [-0.45, 1.35, 0.6]], f: [HOOKP.f, 900], cy: 1010, sw: 0 }, k, t);
      return { c, fg: x => sitters(x, c, t, ARR_F, FDAVE, FGIO) }; }),
    // 2 (1.6 - 3.48) "all by himself": wide from behind the couch, backs of two heads, the TV ahead; Dave throws his arms up
    S('wide', 'all', (t, lt, k) => { const c = rig({ p: [[-3.6, 1.95, 0.95], [-3.25, 1.9, 0.8]], a: [[0.9, 1.35, 0.0]], f: [900, 980], cy: 980 }, k, t), u = pop(t, 2.1, 0.3);
      return { c, arr: ARR_B, fg: x => behind(x, c, t, ARR_B, { arms: armsMix(PU, CHEER, u), bob: 0.02 * u * Math.sin(t * 9) }, { arms: armsMix(PU, CHEER, pop(t, 2.3, 0.3)), tilt: 0.05 * Math.sin(t * 5) }) }; }),
    // 3 (3.48 - 5.3) "It is called Ashfront.": Dave close-up, proud; the name stamps in above him
    S('dave3', 'it', (t, lt, k) => { const c = rig({ p: [[-0.3, 1.55, -1.6], [-0.55, 1.55, -1.25]], a: [headOf(ARR_F, U_DAVE, 1.52)], f: [1100, 1200], cy: 960 }, k, t);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: 'proud', arms: [[-0.4, 0.86, -0.38, 0.62], [0.3, 0.98, 0.02, 1.0]], tilt: 0.04 + calm(t), bob: bob(t, 'dave'), look: [0.3, 0.1] }, FGIO, { noGio: true, table: false }) }; }),
    // 4 (5.3 - 7.1) "Every gun reloads differently": the footage fills the width, slow push-in
    S('tvB', 'every', (t, lt, k) => { const c = rig({ p: [tvAxis(ARR_F, 3.05), tvAxis(ARR_F, 2.72)], a: [TVF_], f: [1220, 1220], cy: 880, sw: 0.5 }, k, t);
      return { c, fg: x => { } }; }),
    // 5 (7.1 - 8.84) "and every bullet drops": over Dave's shoulder, he traces the drop with his finger (the dotted arc on the footage)
    S('ots', 'every2', (t, lt, k) => { const c = rig({ p: [[-3.0, 2.05, 0.9], [-2.8, 2.0, 0.8]], a: [[1.0, 1.1, -0.1]], f: [900, 950], cy: 960 }, k, t), u = pop(t, 7.45, 0.3), v = pop(t, 8.3, 0.3);
      return { c, arr: ARR_B, fg: x => behind(x, c, t, ARR_B, { arms: armsMix(armsMix(PU, [[-0.4, 0.86, -0.38, 0.62], [0.55, 1.3, 0.9, 1.5]], u), [[-0.4, 0.86, -0.38, 0.62], [0.55, 1.15, 1.0, 1.0]], v), bob: bob(t, 'dave'), tilt: 0.03 }, { arms: PU }) }; }),
    // 6 (8.84 - 10.44) "Smoke! Rockets!": Gio shouts it, the rocket fires on the TV at 9.66: Dave flinches
    S('smoke', 'smoke', (t, lt, k) => { const c = rig({ p: [[1.2, 1.5, -2.6], [1.1, 1.5, -2.4]], a: [HOOKP.a], f: [850, 880], cy: 1010 }, k, t), fl = pop(t, T_ROCKET, 0.12) * (1 - pop(t, T_ROCKET + 0.35, 0.4));
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: t >= T_ROCKET ? 'shock' : 'happy', arms: armsMix(PU, CLASP, 0), lean: -0.12 * fl, tilt: 0.06 * fl, look: [0.7, 0.2] },
        { mood: 'happy', arms: armsMix([[-0.4, 0.86, -0.38, 0.62], [0.55, 1.2, 0.8, 1.55]], [[-0.55, 1.2, -0.6, 1.6], [0.6, 1.0, 0.95, 1.2]], pop(t, 9.2, 0.3)), look: [0.7, 0.3], bob: bob(t, 'gio'), tilt: -0.04 }) }; }, { shake: t => shk(t, T_ROCKET, 10, 0.3) }),
    // 7 (10.44 - 11.7) "And Dave, do not stand in that": Gio close-up, worried, points at Dave
    S('gio7', 'and', (t, lt, k) => { const c = rig({ p: [[0.2, 1.5, -1.5], [0.05, 1.5, -1.3]], a: [headOf(ARR_F, U_GIO, 1.5)], f: [1150, 1250], cy: 860 }, k, t);
      return { c, fg: x => sitters(x, c, t, ARR_F, FDAVE, { mood: 'worried', arms: POSES.point, tilt: -0.05 + calm(t), bob: bob(t, 'gio'), look: [-0.7, 0.1] }, { noDave: true, table: false }) }; }),
    // 8 (11.7 - 13.12) "stand in that house": from behind, Dave stands up, the house blows up at 12.55 and he is blasted off the couch over the camera
    S('flung', 'stand', (t, lt, k) => { const c = rig({ p: [[-3.95, 2.0, 0.9], [-3.8, 1.95, 0.85]], a: [[0.9, 1.4, 0.0]], f: [800, 820], cy: 980, sw: 0.4 }, k, t), sd = seatA(ARR_B, U_DAVE), sg = seatA(ARR_B, U_GIO), u = t - T_BOOM;
      const up = ease((t - 11.78) / 0.2), steps = ease((t - 12.2) / 0.3), hero = ease((t - 11.9) / 0.15);
      return { c, arr: ARR_B, fg: x => {
        livingTable(x, c, ARR_B.couch);
        person(x, c, [sg[0], 0, sg[2]], 'buddy', { sit: true, back: true, arms: u > 0 ? CHEER : PU, bob: u > 0 ? 0.03 * Math.sin(u * 40) : 0, tilt: u > 0 ? 0.1 : 0 });
        if (u < 0) person(x, c, [sd[0] + steps * 0.12, 0.6 * up, sd[2] + steps * 0.05], 'dave', up < 0.02 ? { sit: true, back: true } : { back: true, arms: armsMix(PU, [[-0.55, 1.15, -0.4, 1.5], [0.55, 1.15, 0.4, 1.5]], hero), lean: 0.05 * steps, tilt: 0.03 });
        livingCouch(x, c, ARR_B.couch);
        if (u >= 0 && u < 0.8) { const p0 = [sd[0] + 0.12, 0.62, sd[2] + 0.05], v = [-3.5, 3.6, -1.1]; const p = [p0[0] + v[0] * u, p0[1] + v[1] * u - 4.9 * u * u, p0[2] + v[2] * u];
          billboard(x, c, p, g => { g.rotate(-u * 3.2); guy(g, { style: 'dave', arms: POSES.panic, mood: 'shock', walk: u * 40, look: [0, 0] }); }); }
        if (u >= 0 && u < 1.2) { const q = proj(c, [sg[0], 1.1, sg[2]]); kernels(x, t, T_BOOM, q[0], q[1] + 40, 26); }
      } }; }, { shake: t => shk(t, T_BOOM, 34, 0.55) }),
    // 9 (13.12 - 14.18) "25 versus": the reverse angle, low: Dave's dazed head rises behind the couch, popcorn bucket on Gio's head
    S('rise', 'n25a', (t, lt, k) => { const c = rig({ p: [[1.2, 0.75, -2.5], [1.0, 0.95, -2.2]], a: [[-1.0, 1.3, 0.3]], f: [900, 900], cy: 980 }, k, t), sd = seatA(ARR_F, -0.9, -1.1), up = ease((t - 13.15) / 0.55);
      return { c, fg: x => {
        person(x, c, [sd[0], -0.75 + 0.9 * up, sd[2]], 'dave', { arms: armsMix(PU, CHEER, ease((t - 13.5) / 0.3)), mood: t < 13.55 ? 'dizzy' : 'happy', talk: t < 13.55 ? undefined : talk(t, 'dave'), tilt: 0.1 * Math.sin(t * 7) * (1 - up) });
        sitters(x, c, t, ARR_F, FDAVE, { mood: 'shock', arms: SHRUG, look: [0, 0.2], hold: g => { g.save(); g.translate(0, 1.93); g.rotate(0.2); g.scale(1, -1); g.translate(0, -0.42); bucket(g, 0); g.restore(); } }, { noDave: true });
        const q = proj(c, [seatA(ARR_F, U_GIO)[0], 2.0, seatA(ARR_F, U_GIO)[2]]); kernels(x, t, T_BOOM - 0.0, q[0], q[1], 26);
        if (t < 13.55) { const h = proj(c, [sd[0], 2.0, sd[2]]); dizzyStars(x, h[0], h[1] - 30, 90, t); }
      } }; }, { }),
    // 10 (14.18 - 15.38) "25": the TV from the side, the team picture; the big 25 vs 25 card
    S('tv25', 'n25b', (t, lt, k) => { const c = rig({ p: [tvAxis(ARR_F, 2.95, 0.45), tvAxis(ARR_F, 2.7, 0.2)], a: [TVF_], f: [1220, 1220], cy: 880, sw: 0.5 }, k, t);
      return { c, fg: x => { } }; }),
    // 11 (15.38 - 16.34) "Build a base,": Dave stacks couch cushions into a base while the soldier on the TV hides behind sandbags
    S('base', 'build', (t, lt, k) => { const c = rig({ p: [[1.0, 1.45, -2.4], [0.9, 1.45, -2.2]], a: [[-0.5, 1.3, 0.5]], f: [900, 930], cy: 1000 }, k, t), pops = [15.55, 15.78, 15.98];
      const cu = (i, u, dz, y) => { const u0 = (t - pops[i]) / 0.25; if (u0 <= 0) return; const e = easeOut(Math.min(1, u0)), p = seatA(ARR_F, u, dz, y), s0 = seatA(ARR_F, U_DAVE, -0.1, 0.9), q = [lerp(s0[0], p[0], e), lerp(s0[1], p[1], e) + Math.sin(e * Math.PI) * 0.4, lerp(s0[2], p[2], e)];
        billboard(x_, c, q, g => { g.rotate((1 - e) * 1.3); g.scale(0.66, 0.66); cushionSpr(g, ['#ff7aa8', '#4fe3d8', '#f0bd3f'][i]); }); };
      let x_; return { c, fg: x => { x_ = x; sitters(x, c, t, ARR_F, { mood: seq(t, [[0, 'effort'], [15.98, 'proud']]), arms: armsMix(PU, [[-0.55, 1.1, -0.5, 1.5], [0.55, 1.1, 0.5, 1.5]], ((t * 3) % 1)), look: [0.6, 0.2], tilt: 0.04 * Math.sin(t * 9), bob: bob(t, 'dave') }, { mood: 'worried', arms: [[-0.4, 0.86, -0.3, 0.7], [0.4, 0.86, 0.3, 0.7]], look: [-0.5, 0.3] }, { table: false, after: xx => { cu(0, 0.86, -0.05, 0.6); cu(1, 0.86, -0.05, 0.78); cu(2, 0.86, -0.05, 0.96); } }); } }; }),
    // 12 (16.34 - 17.76) "steal their supplies.": low angle, Dave snatches Gio's popcorn bucket
    S('steal', 'steal', (t, lt, k) => { const c = rig({ p: [[0.35, 0.95, -1.7], [0.2, 1.1, -1.5]], a: [[-1.25, 1.35, 0.1]], f: [1100, 1100], cy: 960 }, k, t), g1 = ease((t - 16.7) / 0.18), g2 = ease((t - 16.9) / 0.22), sd = seatA(ARR_F, U_DAVE), sg = seatA(ARR_F, U_GIO);
      return { c, fg: x => { sitters(x, c, t, ARR_F, { mood: 'smug', arms: armsMix(armsMix(PU, [[-0.4, 0.86, -0.38, 0.62], [0.5, 0.95, 0.85, 0.9]], g1), [[-0.4, 0.86, -0.38, 0.62], [0.3, 0.9, 0.12, 0.78]], g2), lean: 0.06 * g1, look: [0.5, 0.2], bob: bob(t, 'dave') }, { mood: seq(t, [[0, 'happy'], [16.8, 'shock'], [17.2, 'angry']]), arms: [[-0.4, 0.86, -0.2, 0.74], [0.4, 0.86, 0.2, 0.74]], look: [-0.6, 0.2], tilt: -0.05 }, { table: false });
        const bx = lerp(sg[0], sd[0] + 0.15, g2), bz = lerp(sg[2], sd[2], g2); if (g2 < 1) billboard(x, c, [bx + 0.0, 0.55, bz - 0.15], g => bucket(g)); else billboard(x, c, [sd[0] + 0.15, 0.55, sd[2] - 0.15], g => bucket(g)); } }; }),
    // 13 (17.76 - 19.14) "This is early footage,": high angle from the right: Gio points at the TV (dust hits)
    S('high', 'this', (t, lt, k) => { const c = rig({ p: [[1.6, 2.55, -2.2], [1.3, 2.4, -2.0]], a: [[-0.2, 1.1, 0.5]], f: [850, 880], cy: 980 }, k, t);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: 'neutral', arms: PU, look: [0.4, 0.3], tilt: 0.04, bob: 0 }, { mood: 'neutral', arms: [[-0.4, 0.86, -0.38, 0.62], [0.55, 1.1, 0.95, 1.4]], look: [0.7, 0.3], bob: bob(t, 'gio'), tilt: -0.04 }) }; }),
    // 14 (19.14 - 20.6) "not final gameplay.": Gio, low angle, deadpan, wagging a finger
    S('gio14', 'not', (t, lt, k) => { const c = rig({ p: [[0.2, 0.55, -1.3], [0.1, 0.7, -1.2]], a: [headOf(ARR_F, U_GIO, 1.5)], f: [1000, 1050], cy: 880 }, k, t), wag = Math.sin((t - 19.2) * 12) * 0.12;
      return { c, fg: x => sitters(x, c, t, ARR_F, FDAVE, { mood: 'smug', arms: [[-0.4, 0.86, -0.38, 0.62], [0.55, 1.2, 0.62 + wag, 1.58]], tilt: calm(t) - 0.04, bob: bob(t, 'gio'), look: [0, 0] }, { noDave: true, table: false }) }; }),
    // 15 (20.6 - 21.46) "No date yet.": both shrug under the calendar card
    S('nodate', 'no', (t, lt, k) => { const c = rig({ p: [[0.3, 1.45, -2.0], [0.2, 1.45, -1.8]], a: [[-1.2, 1.35, 0.15]], f: [900, 950], cy: 1010 }, k, t), u = pop(t, 20.7, 0.2);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: 'worried', arms: armsMix(PU, SHRUG, u), tilt: 0.06, bob: 0.03 * u * Math.sin(t * 8), look: [0.3, 0.3] }, { mood: 'neutral', arms: armsMix(PU, SHRUG, u), tilt: -0.05, look: [-0.3, 0.2] }) }; }),
    // 16 (21.46 - 22.7) "But I want to release it": Dave close-up, determined
    S('rel16', 'but', (t, lt, k) => { const c = rig({ p: [[-0.2, 1.6, -1.5], [-0.35, 1.6, -1.3]], a: [headOf(ARR_F, U_DAVE, 1.52)], f: [1150, 1250], cy: 860 }, k, t), fist = ease((t - 22.1) / 0.25);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: 'angry', arms: armsMix(PU, [[-0.4, 0.86, -0.38, 0.62], [0.5, 1.2, 0.45, 1.55]], fist), tilt: 0.04, bob: bob(t, 'dave'), look: [0.2, 0.2] }, FGIO, { noGio: true, table: false }) }; }),
    // 17 (22.7 - 23.96) "soon as I can.": low from the front, Dave stands on the couch, fist up
    S('hero', 'soon1', (t, lt, k) => { const c = rig({ p: [[0.95, 0.4, -2.1], [0.75, 0.55, -1.85]], a: [[-1.0, 1.75, 0.3]], f: [900, 940], cy: 900 }, k, t), sd = seatA(ARR_F, U_DAVE), up = ease((t - 22.74) / 0.2);
      return { c, fg: x => sitters(x, c, t, ARR_F, {}, { mood: 'happy', arms: armsMix(PU, CHEER, pop(t, 23.0, 0.3)), bob: 0.02 * Math.sin(t * 9), look: [-0.6, 0.5], tilt: -0.05 },
        { noDave: true, table: false, after: xx => person(xx, c, [sd[0], 0.6 * up, sd[2]], 'dave', { mood: 'proud', arms: [[-0.4, 0.86, -0.38, 0.62], [0.5, 1.3, 0.5, 1.75]], tilt: 0.03, lean: 0.02 * Math.sin(t * 6), talk: talk(t, 'dave'), look: [0.2, 0.3] }) }) }; }),
    // 18 (23.96 - 24.9) "I am looking for players": Dave searches with binoculars hands
    S('look', 'i2', (t, lt, k) => { const c = rig({ p: [[-0.1, 1.5, -1.55], [-0.25, 1.5, -1.4]], a: [headOf(ARR_F, U_DAVE, 1.52)], f: [1250, 1250], cy: 860 }, k, t), sc = Math.sin((t - 23.96) * 6.5);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: 'happy', arms: [[-0.34, 1.25, -0.22, 1.58], [0.34, 1.25, 0.22, 1.58]], tilt: 0.12 * sc, look: [sc, 0], bob: bob(t, 'dave'),
        hold: g => { [-1, 1].forEach(s => { rbox(g, s * 0.16 - 0.1, 1.5, 0.2, 0.3, 0.06, '#2a2a38', INK, 0.03); ell(g, s * 0.16, 1.5, 0.1, 0.05, '#5a6a9a', INK, 0.02); }); rbox(g, -0.06, 1.6, 0.12, 0.08, 0.02, '#2a2a38', INK, 0.02); } }, FGIO, { noGio: true, table: false }) }; }),
    // 19 (24.9 - 26.78) "to join us on Roblox soon.": both wave and pat the empty seat
    S('join', 'to', (t, lt, k) => { const c = rig({ p: [[1.0, 1.55, -2.3], [0.8, 1.5, -1.95]], a: [[-0.8, 1.2, 0.35]], f: [900, 950], cy: 1020 }, k, t), pat = Math.abs(Math.sin((t - 25.0) * 5)), sf = seatA(ARR_F, U_FREE);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: 'happy', arms: [[-0.4, 0.86, -0.38, 0.62], [0.66, 1.2, 0.72 + Math.sin(t * 9) * 0.1, 1.68]], tilt: 0.05 * Math.sin(t * 4), look: [0.2, 0.3], bob: bob(t, 'dave') }, { mood: 'happy', arms: [[-0.4, 0.86, -0.38, 0.62], [0.5, 0.9, 0.72, 0.62 + pat * 0.1]], look: [0.6, 0.4], tilt: -0.04, bob: bob(t, 'gio') }) }; }),
    // 20 (26.78 - 27.74) "When it launches,": Gio from the TV side, thrilled
    S('gio20', 'when', (t, lt, k) => { const c = rig({ p: [[0.9, 1.55, -0.55], [0.7, 1.55, -0.7]], a: [headOf(ARR_F, U_GIO, 1.5)], f: [1150, 1200], cy: 860 }, k, t);
      return { c, fg: x => sitters(x, c, t, ARR_F, FDAVE, { mood: 'happy', arms: CHEER, tilt: -0.06 + calm(t), bob: bob(t, 'gio'), look: [0.6, 0.2] }, { noDave: true, table: false }) }; }),
    // 21 (27.74 - 29.76) "type the code STICKMAN.": Gio types the code in the air, the code card on top
    S('code', 'type', (t, lt, k) => { const c = rig({ p: [[0.6, 1.5, -1.9], [0.45, 1.5, -1.7]], a: [[-1.1, 1.3, 0.3]], f: [1000, 1050], cy: 1040 }, k, t), ty = Math.sin(t * 26) * 0.07, ty2 = Math.sin(t * 26 + 2) * 0.07;
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: 'happy', arms: PU, look: [0.3, 0.6], tilt: 0.04, bob: 0 }, { mood: 'proud', arms: [[-0.35, 0.95, -0.28, 0.9 + ty], [0.35, 0.95, 0.28, 0.9 + ty2]], look: [0, 0.2], bob: bob(t, 'gio') }) }; }),
    // 22 (29.76 - 31.46) "One free crate": the crate pops out on the table, glowing; both stare
    S('crate', 'one', (t, lt, k) => { const c = rig({ p: [[1.5, 0.95, -1.9], [1.4, 0.95, -1.8]], a: [[0.13, 0.75, -0.67]], f: [920, 980], cy: 990 }, k, t);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: seq(t, [[0, 'shock'], [30.6, 'happy']]), arms: PU, look: [0.6, -0.1], tilt: 0.05 }, { mood: seq(t, [[0, 'shock'], [30.6, 'happy']]), arms: PU, look: [0.5, -0.1], tilt: -0.05 }, { after: xx => crateOnTable(xx, c, t, 0) }) }; }),
    // 23 (31.46 - 33.08) "a chance at an ultra-rare item": push-in, the lid opens, a steady golden glow
    S('chance', 'an', (t, lt, k) => { const c = rig({ p: [[1.4, 0.95, -1.8], [1.3, 1.0, -1.7]], a: [[0.13, 0.85, -0.67]], f: [980, 1040], cy: 990 }, k, t);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: 'shock', arms: SHRUG, look: [0.6, -0.1], tilt: 0.05 }, { mood: 'happy', arms: SHRUG, look: [0.5, -0.1], tilt: -0.05 }, { after: xx => crateOnTable(xx, c, t, ease((t - 31.7) / 0.7)) }) }; }),
    // 24 (33.08 - 34.04) "Subscribe": the TV fireball at 33.33 makes both jump; card 1
    S('subA', 'subscribe', (t, lt, k) => { const c = rig({ p: [[1.2, 1.5, -2.6], [1.15, 1.5, -2.5]], a: [HOOKP.a], f: [850, 860], cy: 1010 }, k, t), fl = pop(t, T_FIRE, 0.12) * (1 - pop(t, T_FIRE + 0.3, 0.4));
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: t >= T_FIRE ? 'shock' : 'happy', arms: armsMix(PU, [[-0.4, 0.86, -0.38, 0.62], [0.55, 1.3, 0.7, 1.75]], pop(t, 33.15, 0.25)), lean: -0.1 * fl, tilt: 0.05 * fl, look: [0.7, 0.3] }, { mood: t >= T_FIRE ? 'shock' : 'happy', arms: armsMix(PU, [[-0.4, 0.86, -0.38, 0.62], [0.55, 1.3, 0.7, 1.75]], pop(t, 33.25, 0.25)), lean: -0.1 * fl, look: [0.7, 0.3], tilt: -0.04 }) }; }, { shake: t => shk(t, T_FIRE, 12, 0.3) }),
    // 25 (34.04 - 35.44) "comment I'm in if": thumbs up, card 2
    S('subB', 'comment', (t, lt, k) => { const c = rig({ p: [[0.5, 1.4, -1.9], [0.6, 1.45, -2.2]], a: [[-1.1, 1.3, 0.2]], f: [1000, 950], cy: 1030 }, k, t);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: 'happy', arms: POSES.thumb, tilt: 0.05 * Math.sin(t * 5), look: [0.2, 0.3] }, { mood: 'happy', arms: POSES.thumb, look: [0.3, 0.3], tilt: -0.04 }) }; }),
    // 26 (35.44 - 36.75) "you want to play with us": the camera glides back to frame 0: Dave nervous again, the rifle fires on the TV
    S('loop', 'you', (t, lt, k) => { const c = rig({ p: [[0.6, 1.45, -2.2], HOOKP.p], a: [[-1.1, 1.32, 0.2], HOOKP.a], f: [1000, HOOKP.f], cy: 1010, sw: 0 }, k, t), n = ease((k - 0.5) / 0.5);
      return { c, fg: x => sitters(x, c, t, ARR_F, { mood: n > 0.6 ? 'worried' : 'happy', arms: armsMix(POSES.thumb, CLASP, n), tilt: lerp(0, FDAVE.tilt, n), look: [0.7, 0.3] }, { mood: 'happy', arms: armsMix(POSES.thumb, FGIO.arms, n), look: [0.7, 0.4], tilt: lerp(0, FGIO.tilt, n) }) }; }),
  ],
  sfx: () => [['click', 4.08, 0.4], ['thud', 13.12, 0.45], ['ding', A('stickman') - 0.02, 0.4], ['pop', A('one') - 0.04, 0.4], ['click', 33.1, 0.4], ['click', 34.06, 0.4]],
});
// the crate on the coffee table: steady warm glow behind it (never pulsing), a ? floating above when the lid opens
function crateOnTable(x, c, t, lid) {
  const tp = [ARR_F.couch.x + Math.sin(ARR_F.couch.yaw) * 1.45, 0.4, ARR_F.couch.z + Math.cos(ARR_F.couch.yaw) * 1.45], pp = proj(c, [tp[0], tp[1] + 0.4, tp[2]]), d = toCam(c, tp)[2], s = c.f / d, k = back((t - A('one') + 0.04) / 0.3);
  if (k <= 0) return;
  x.save(); x.globalCompositeOperation = 'screen'; glow(x, pp[0], pp[1] - s * 0.1, Math.min(900, s * 1.5), '#ffb13b');
  if (lid > 0) { x.globalAlpha = lid * 0.85; glow(x, pp[0], pp[1] - s * 0.55, Math.min(1000, s * 2.0), '#ffd24d');   // the steady golden light of the open crate; the rays turn slowly (never pulsing)
    for (let i = 0; i < 9; i++) { const a = t * 0.18 + i * (Math.PI * 2 / 9), r = Math.min(1300, s * 2.6); x.globalAlpha = lid * 0.16; x.fillStyle = '#ffe9a0'; x.beginPath(); x.moveTo(pp[0], pp[1] - s * 0.45); x.lineTo(pp[0] + Math.cos(a - 0.1) * r, pp[1] - s * 0.45 + Math.sin(a - 0.1) * r); x.lineTo(pp[0] + Math.cos(a + 0.1) * r, pp[1] - s * 0.45 + Math.sin(a + 0.1) * r); x.closePath(); x.fill(); } }
  x.restore();
  billboard(x, c, [tp[0], tp[1] + 0.02 - (1 - Math.min(1, k)) * 0.2, tp[2]], g => { g.scale(k, k); crate(g, { lid }); });
  if (lid > 0.2) billboard(x, c, [tp[0] - 0.03, tp[1] + 0.8 + 0.03 * Math.sin(t * 1.6) * lid, tp[2]], g => { g.globalAlpha = clamp(lid * 1.4); ell(g, 0, 0, 0.17, 0.17, '#ffd34d', INK, 0.035); ell(g, 0, 0, 0.12, 0.12, null, '#c98f1a', 0.02); gt(g, '?', 0, 0, 0.26, INK, 0.2); });
}
})();
