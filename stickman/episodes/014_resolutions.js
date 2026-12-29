// EPISODE 014: DAVE vs GIO, WHOSE NEW YEAR'S RESOLUTION LASTS LONGER? (29 Dec 2026). Hook H10 COMPARISON: ten resolutions against one slice of pizza.
// Twelve Maravista places: PARK (hook + loop), PALM and BLV (the list), CAFE (Gio's slice), HOOP (day 1, the gym), MART (day 2, the salad),
// SAND (day 6, the wind), MARKET at night (the calendar card), LUNA (Dave gives up), PIER (Gio's throne), CITY and BLV (the teams), SURF at sunset (the asks).
// Our own Dave and Gio, our own scroll, barbell, pigeon and pizza; no logos, no game footage. The card with the calendar shows no date and no percentage.
// Gags: the giant scroll "10 RESOLUTIONS" unrolls and knocks Gio's slice off its plate; the list ticks on one by one; the barbell squashes Dave (thud);
// a pigeon runs off with the salad; the wind takes the empty scroll; a calendar shows Dave's day-6 marker BEFORE Quitter's Day; Gio on a pizza-box throne;
// scoreboard DAVE 0 / GIO 1; loop: Dave unrolls a new scroll, DAY 1 again.
// Voices: narrator George, Dave Liam, Gio (one track, 35.24 s). Comment triggers: type DAVE or GIO (hook), type the day YOU quit, type your team (end).
// Plates run at 15 fps and are never blended: snap() puts the camera on exactly the plate frame that is on screen.

(() => {   // own scope: the engine files already use short global names
const TEXT = "Two friends. Two resolutions. Who quits first? Ten resolutions. Gym, salad, steps! One. More pizza. Day one. Dave lifts. The bar wins. Day two! A pigeon stole my salad! Day six. Dave's list is empty. Strava named a Quitter's Day. Dave quit before it. I quit all ten. Day six. Slice six. Still winning. Team Dave, ten big ones? Team Gio, one slice? Type your team. Subscribe. Send a friend who quits first.";
// word numbers (0-based)
const W_ = { two: 0, who: 4, quits: 5, first: 6, ten: 7, gym: 9, salad: 10, steps: 11, one: 12, pizza: 14, day1: 15, dave: 17, lifts: 18, bar: 20, wins: 21, day2: 22, pigeon: 25, stole: 26, my: 27, salad2: 28, day6: 29, six: 30, daveS: 31, list: 32, empty: 34, strava: 35, quitter: 38, qday: 39, daveQ: 40, quit: 41, before: 42, it: 43, i: 44, quit2: 45, all: 46, ten2: 47, day6b: 48, slice: 50, six2: 51, still: 52, teamD: 54, ten3: 56, teamG: 59, one2: 61, slice2: 62, type: 63, team: 65, sub: 66, send: 67, quits2: 71 };
const C_DAVE = '#ff9d73', C_GIO = '#b49cff', KEYS = '#ffd21f', OK = '#7dff9a', BAD = '#ff6b6b';
const A = k => at(W_[k]);

// ---------------------------------------------------------------- helpers
const pop = (t, t0, d = 0.22) => clamp((t - t0) / d);
const seq = (t, L) => { let r = L[0][1]; for (const q of L) if (t >= q[0]) r = q[1]; return r; };
const armsMix = (a, b, u) => mix(typeof a === 'string' ? POSES[a] : a, typeof b === 'string' ? POSES[b] : b, ease(u));
const fmt = n => Math.round(n).toLocaleString('en-US');
const calm = (t, i = 0) => Math.sin(t * 2.2 + i) * 0.018;   // breathing instead of hopping
// the shot's camera on exactly the plate frame that is shown (render.js shows frame floor(k * (n - 1)))
function snap(name, k) {
  const i = SHOTS.findIndex(s => s.name === name), len = (SHOTS[i + 1] ? shotStart(i + 1) : DUR) - shotStart(i), sh = window.MVPLAN.shots.find(s => s.name === name);
  const n1 = Math.max(1, Math.ceil(len * sh.fps)); return mv(name, sh.cam.length === 1 ? 0 : Math.floor(k * n1) / n1);
}
// a point of the scene: d metres ahead of the anchor, s to the right, h up  ->  engine position
function pos(m, d, s, h = 0) { const a = window.MVPLAN.scenes[m.shot.scene].anchor, y = a.yaw; return [a.p[0] - Math.sin(y) * d + Math.cos(y) * s, h, -(a.p[2] - Math.cos(y) * d - Math.sin(y) * s)]; }
const px = (m, d, s, h = 0) => proj(m.c, pos(m, d, s, h));
const ppmAt = (m, d, s) => m.c.f / toCam(m.c, pos(m, d, s, 1))[2];
const who = style => (x, m, d, s, o, y = 0) => { const p = pos(m, d, s); actor(x, m.c, p[0], p[2], Object.assign({ style }, o), y); };
const dave = who('dave'), gio = who('buddy');
const bb = (x, m, d, s, h, fn) => billboard(x, m.c, pos(m, d, s, h), fn);
// text in a billboard (y up), h = letter size in metres
function gt(g, s, px0, py0, h, col, max) { g.save(); g.translate(px0, py0); g.scale(h / 100, -h / 100); g.font = '700 100px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 6, max ? max / h * 100 : undefined); g.restore(); }
// a screen shake that dies away: [dx, dy] in pixels
const shk = (t, t0, amp = 24, len = 0.5) => { const u = t - t0; return u > 0 && u < len ? [Math.sin(u * 83) * amp * (1 - u / len), Math.cos(u * 71) * amp * 0.7 * (1 - u / len)] : [0, 0]; };

// ---------------------------------------------------------------- PROPS (metres, y up) --------------------------------
function slice(g, bite = 0) {   // a slice of pizza, tip at (0, 0), crust on top, 0.62 m long
  g.save(); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-0.3, 0.56); g.quadraticCurveTo(0, 0.7, 0.3, 0.56); g.closePath(); g.fillStyle = '#ffc93c'; g.fill(); g.lineWidth = 0.04; g.strokeStyle = INK; g.stroke();
  g.save(); g.clip(); [[-0.1, 0.4, 0.07], [0.12, 0.3, 0.06], [0.03, 0.55, 0.065], [-0.02, 0.17, 0.045]].forEach(p => ell(g, p[0], p[1], p[2], p[2], '#e8433a', INK, 0.018)); ell(g, 0.14, 0.45, 0.028, 0.02, '#fff3b0'); ell(g, -0.17, 0.52, 0.025, 0.018, '#fff3b0'); g.restore();
  line(g, [[-0.31, 0.57], [0, 0.72], [0.31, 0.57]], INK, 0.17); line(g, [[-0.31, 0.57], [0, 0.72], [0.31, 0.57]], '#e59a4a', 0.12); line(g, [[-0.2, 0.62], [0, 0.7], [0.18, 0.64]], '#f6c17a', 0.03);
  g.restore();
}
const SLC = document.createElement('canvas'); SLC.width = 256; SLC.height = 320; const SLG = SLC.getContext('2d');
function sliceBitten(g, bite) {   // the slice with a bite out of the crust, drawn on its own small canvas first so the hole is clean
  if (!(bite > 0)) return slice(g, 0);
  SLG.setTransform(1, 0, 0, 1, 0, 0); SLG.clearRect(0, 0, 256, 320); SLG.setTransform(330, 0, 0, -330, 128, 300); slice(SLG, 0);
  SLG.globalCompositeOperation = 'destination-out'; [[-0.12, 0.7], [0.03, 0.76], [0.17, 0.7]].forEach(q => { SLG.beginPath(); SLG.arc(q[0], q[1], 0.1 * bite, 0, 7); SLG.fill(); }); SLG.globalCompositeOperation = 'source-over'; SLG.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.scale(1 / 330, -1 / 330); g.drawImage(SLC, -128, -300); g.restore();
}
function note(g) { rbox(g, -0.23, -0.23, 0.46, 0.46, 0.02, '#ffe14d', INK, 0.03); rbox(g, -0.23, 0.13, 0.46, 0.1, 0.02, '#f2c629'); gt(g, '1', 0, -0.045, 0.36, INK); }
function plate(g) { ell(g, 0, 0, 0.3, 0.07, '#fff', INK, 0.03); ell(g, 0, 0.01, 0.2, 0.04, '#e7e1ee'); }
function barbell(g) {   // front view, plates edge-on; centre of the bar at (0, 0), 1.8 m wide
  g.save(); g.scale(0.84, 1);
  rbox(g, -1.08, -0.035, 2.16, 0.07, 0.03, '#cfd3dd', INK, 0.03);
  [-1, 1].forEach(s => { rbox(g, s > 0 ? 0.86 : -1.0, -0.42, 0.14, 0.84, 0.04, '#2d3347', INK, 0.034); rbox(g, s > 0 ? 0.72 : -0.86, -0.32, 0.14, 0.64, 0.04, '#e8324a', INK, 0.034); rbox(g, s > 0 ? 0.64 : -0.74, -0.06, 0.1, 0.12, 0.03, '#8d95a8', INK, 0.028); ell(g, s * 0.93, 0.28, 0.025, 0.025, 'rgba(255,255,255,.8)'); });
  g.restore();
}
function salad(g, bite = 0) {   // a bowl of salad, rim at y = 0
  [[-0.14, 0.06, 0.1, '#4ac26b'], [0.04, 0.1, 0.12, '#6fdb7a'], [0.15, 0.05, 0.09, '#3fae5c'], [-0.04, 0.03, 0.09, '#8be68c']].forEach(p => ell(g, p[0], p[1], p[2], p[2] * 0.8, p[3], INK, 0.022)); ell(g, -0.08, 0.14, 0.04, 0.04, '#ff5a4f', INK, 0.018); ell(g, 0.11, 0.13, 0.036, 0.036, '#ff5a4f', INK, 0.018); ell(g, 0.0, 0.17, 0.03, 0.03, '#ffd34d', INK, 0.016);
  g.beginPath(); g.moveTo(-0.27, 0); g.quadraticCurveTo(-0.22, -0.24, 0, -0.24); g.quadraticCurveTo(0.22, -0.24, 0.27, 0); g.closePath(); g.fillStyle = '#4fd0c8'; g.fill(); g.lineWidth = 0.034; g.strokeStyle = INK; g.stroke();
  ell(g, 0, 0, 0.29, 0.05, '#8fe9e2', INK, 0.028); line(g, [[0.2, 0.1], [0.4, 0.34]], INK, 0.04); line(g, [[0.2, 0.1], [0.4, 0.34]], '#d9dce6', 0.02);
}
function flag(g, t, n) {   // a white flag on a stick, (0, 0) = hand
  line(g, [[0, -0.15], [0, 1.0]], INK, 0.07); line(g, [[0, -0.15], [0, 1.0]], '#c98a4a', 0.035);
  g.beginPath(); g.moveTo(0.02, 0.98); for (let i = 0; i <= 8; i++) g.lineTo(0.02 + i * 0.07, 0.98 + Math.sin(t * 9 - i * 0.8) * 0.05 * (i / 8)); for (let i = 8; i >= 0; i--) g.lineTo(0.02 + i * 0.07, 0.58 + Math.sin(t * 9 - i * 0.8) * 0.05 * (i / 8)); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 0.035; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  gt(g, n, 0.3, 0.79, 0.2, INK);
}
function crown(g) { path(g, [[-0.28, 0], [-0.3, 0.3], [-0.14, 0.17], [0, 0.36], [0.14, 0.17], [0.3, 0.3], [0.28, 0]], '#ffd34d', INK, 0.034); [[-0.3, 0.3], [0, 0.36], [0.3, 0.3]].forEach(p => ell(g, p[0], p[1] + 0.02, 0.035, 0.035, '#ff5a8a', INK, 0.018)); line(g, [[-0.26, 0.06], [0.26, 0.06]], '#fff1a0', 0.03); }
function crust(g) { line(g, [[-0.14, 0], [0, 0.07], [0.14, 0]], INK, 0.12); line(g, [[-0.14, 0], [0, 0.07], [0.14, 0]], '#e59a4a', 0.075); }
function plane(g) { path(g, [[-0.5, 0], [0.5, 0.12], [-0.5, 0.2]], '#fff', INK, 0.03); path(g, [[-0.5, 0], [0.5, 0.12], [-0.12, -0.04]], '#d9dff0', INK, 0.03); line(g, [[-0.5, 0.2], [-0.1, 0.06]], INK, 0.02); }
function pigeon(g, t, wing = 0, peck = 0, run = 0) { // feet at (0, 0), faces left; run = leg phase
  const l1 = Math.sin(run) * 0.09, l2 = -Math.sin(run) * 0.09;
  line(g, [[-0.04, 0.1], [-0.04 + l1, 0]], '#ff7a59', 0.026); line(g, [[0.05, 0.1], [0.05 + l2, 0]], '#ff7a59', 0.026); ell(g, -0.07 + l1, 0, 0.05, 0.016, '#ff7a59'); ell(g, 0.02 + l2, 0, 0.05, 0.016, '#ff7a59');
  path(g, [[0.16, 0.2], [0.4, 0.23], [0.38, 0.14], [0.14, 0.11]], '#6d7891', INK, 0.02); ell(g, 0.02, 0.18, 0.2, 0.125, '#9aa6bf', INK, 0.026);
  g.save(); g.translate(-0.13, 0.25); g.rotate(peck * 0.9); path(g, [[-0.16, 0.13], [-0.27, 0.09], [-0.15, 0.07]], '#ffb13b', INK, 0.014); ell(g, -0.07, 0.03, 0.075, 0.1, '#4fae96', null); ell(g, -0.07, 0.11, 0.09, 0.085, '#7f8ba6', INK, 0.024); ell(g, -0.1, 0.13, 0.026, 0.026, '#ffd34d', INK, 0.01); ell(g, -0.105, 0.13, 0.01, 0.01, INK); g.restore();
  g.save(); g.translate(0.06, 0.22); g.rotate(-wing * 1.5); path(g, [[-0.08, 0.03], [0.24, 0.05], [0.2, -0.06], [0.0, -0.09]], '#7f8ba6', INK, 0.022); line(g, [[0.05, -0.05], [0.2, -0.01]], '#4d566d', 0.022); g.restore();
}
function boxes(g, n, o = {}) {   // a stack of pizza boxes, 1.1 m wide, 0.15 m each, bottom at y = 0
  for (let i = 0; i < n; i++) { const dx = Math.sin(i * 2.3) * 0.035, w = 1.1 - (o.taper ? i * 0.02 : 0); rbox(g, -w / 2 + dx, i * 0.15, w, 0.15, 0.025, i % 2 ? '#f2e0b8' : '#ecd4a2', INK, 0.032); rbox(g, -w / 2 + dx + 0.06, i * 0.15 + 0.055, w - 0.12, 0.03, 0.012, '#e8433a'); if (i === n - 1) ell(g, dx, i * 0.15 + 0.075, 0.05, 0.05, null, '#e8433a', 0.02); }
}
// the giant scroll in screen pixels: roll at x0, paper to xe, vertical centre yc, height hh; text only when o.text. rot turns the whole thing about its roll.
function scrollSheet(x, x0, yc, xe, hh, t, o = {}) {
  const len = Math.max(0, xe - x0), r = hh * 0.17; x.save(); x.translate(x0, yc); if (o.rot) x.rotate(o.rot); x.lineJoin = 'round';
  const wv = u => Math.sin(u * 7 - t * 6) * 9 * Math.min(1, u * 2) * (o.wave === undefined ? 1 : o.wave);
  if (len > r) {
    x.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24; i ? x.lineTo(u * len, -hh / 2 + wv(u)) : x.moveTo(0, -hh / 2); } for (let i = 24; i >= 0; i--) { const u = i / 24; x.lineTo(u * len, hh / 2 + wv(u + 0.15)); } x.closePath();
    const g = x.createLinearGradient(0, -hh / 2, 0, hh / 2); g.addColorStop(0, '#fff2d2'); g.addColorStop(1, '#f0d9a2'); x.fillStyle = g; x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke();
    x.save(); x.clip();
    if (o.text) { x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#b4232f'; x.font = '700 150px P'; x.fillText('10', r * 2 + 30, -hh * 0.14); x.fillStyle = INK; x.font = '700 62px P'; x.fillText('RESOLUTIONS', r * 2 + 30, hh * 0.26);
      for (let i = 0; i < 4; i++) { const yy = -hh * 0.3 + i * hh * 0.2; x.strokeStyle = 'rgba(120,80,40,.4)'; x.lineWidth = 7; x.strokeRect(r * 2 + 560, yy - 16, 32, 32); line(x, [[r * 2 + 620, yy], [r * 2 + 780, yy]], 'rgba(120,80,40,.4)', 7); } }
    x.restore();
    // the free end curls
    const cx = len; x.beginPath(); x.roundRect(cx - r * 0.5, -hh / 2 - 8 + wv(1), r, hh + 16, r * 0.5); x.fillStyle = '#e7cd98'; x.fill(); x.lineWidth = 10; x.stroke(); line(x, [[cx - r * 0.12, -hh / 2 + 22], [cx - r * 0.12, hh / 2 - 22]], 'rgba(120,80,40,.5)', 6);
  }
  // the roll (a vertical tube with a red ribbon and wooden ends)
  x.beginPath(); x.roundRect(-r, -hh / 2 - 22, r * 2, hh + 44, r); x.fillStyle = '#f1dba8'; x.fill(); x.lineWidth = 11; x.stroke();
  line(x, [[-r * 0.35, -hh / 2 + 10], [-r * 0.35, hh / 2 - 10]], 'rgba(120,80,40,.45)', 7); line(x, [[r * 0.3, -hh / 2 + 10], [r * 0.3, hh / 2 - 10]], 'rgba(120,80,40,.35)', 7);
  x.fillStyle = '#e8324a'; x.fillRect(-r - 4, -26, r * 2 + 8, 40); x.lineWidth = 8; x.strokeRect(-r - 4, -26, r * 2 + 8, 40);
  [-1, 1].forEach(s => { x.beginPath(); x.arc(0, s * (hh / 2 + 34), r * 0.55, 0, 7); x.fillStyle = '#b6783a'; x.fill(); x.lineWidth = 9; x.stroke(); });
  x.restore();
}

// ---------------------------------------------------------------- UI: one tidy card style, x 60..930, above the faces
function panel(x, w, h, col, k, cx = 495, cy = 400) { const sc = 0.85 + 0.15 * easeOut(k); x.translate(cx, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 1.6); x.fillStyle = 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 46); x.fill(); x.lineWidth = 11; x.strokeStyle = col; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; }
// a small stat panel: label over a big value. s = pulse scale
function stat(x, cx, cy, w, label, val, o = {}) {
  const k = o.k === undefined ? 1 : o.k; if (k <= 0) return; x.save(); x.translate(cx, cy); const s = (o.s || 1) * (0.85 + 0.15 * easeOut(k)); x.scale(s, s); x.globalAlpha = clamp(k * 1.6);
  x.fillStyle = 'rgba(16,12,28,.94)'; x.beginPath(); x.roundRect(-w / 2, -72, w, 144, 34); x.fill(); x.lineWidth = 9; x.strokeStyle = o.border || KEYS; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#c9c2e8'; x.font = '700 36px P'; x.fillText(label, 0, -37, w - 30); x.fillStyle = o.col || '#fff'; x.font = `700 ${o.size || 82}px P`; x.fillText(val, 0, 21, w - 26); x.restore();
}
const pulse = (t, t0, d = 0.5) => { const u = (t - t0) / d; return u > 0 && u < 1 ? 1 + 0.4 * Math.sin(u * Math.PI) * (1 - u) : 1; };
// the three top counters: DAY, LIST, STEPS (any of them can be left out with null)
function hud(x, t, o) {
  if (o.day !== null && o.day !== undefined) stat(x, 180, 225, 250, 'DAY', String(o.day), { k: pop(t, o.dayT || -9, 0.2), s: pulse(t, o.dayT || -9, 0.4) });
  if (o.list !== null && o.list !== undefined) stat(x, 470, 225, 250, 'LIST', String(o.list), { k: pop(t, o.listT0 || -9, 0.2), s: o.listS || 1, col: o.list === 0 ? BAD : '#fff', border: o.list === 0 ? BAD : KEYS });
  if (o.steps !== null && o.steps !== undefined) stat(x, 770, 225, 290, 'STEPS', fmt(o.steps), { k: pop(t, o.stepsT0 || -9, 0.2), s: o.stepsS || 1, col: o.steps < 100 ? BAD : OK, size: 74, border: o.steps < 100 ? BAD : KEYS });
}
// the three chips under the counters: GYM, SALAD, STEPS; cross = time it is crossed out (or null)
function chips(x, t, cross, k0) {
  const lab = ['GYM', 'SALAD', 'STEPS']; lab.forEach((s, i) => {
    const cx = 195 + i * 300, kk = pop(t, k0 + i * 0.07, 0.2); if (kk <= 0) return; const dead = cross[i] !== null && t >= cross[i], u = dead ? easeOut((t - cross[i]) / 0.18) : 0;
    x.save(); x.translate(cx, 372); const sc = (0.85 + 0.15 * easeOut(kk)) * (dead ? 1 + 0.22 * Math.sin(Math.min(1, (t - cross[i]) / 0.3) * Math.PI) : 1); x.scale(sc, sc); x.globalAlpha = clamp(kk * 1.6);
    x.fillStyle = dead ? 'rgba(60,18,28,.95)' : 'rgba(16,12,28,.94)'; x.beginPath(); x.roundRect(-135, -38, 270, 76, 30); x.fill(); x.lineWidth = 7; x.strokeStyle = dead ? BAD : OK; x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 42px P'; x.fillStyle = dead ? '#ff9a9a' : '#fff'; x.fillText(s, 14, 3, 200);
    if (!dead) { line(x, [[-100, 2], [-86, 16], [-62, -14]], OK, 9); } else { line(x, [[-98, -14], [-66, 16]], BAD, 9); line(x, [[-98, 16], [-66, -14]], BAD, 9); line(x, [[-120 + 20 * (1 - u), 2], [-120 + 20 * (1 - u) + 240 * u, 2]], BAD, 9); }
    x.restore();
  });
}
// the list that ticks on, one row per resolution, each exactly when it is spoken
function checklist(x, t, times, k0) {
  const k = pop(t, k0, 0.25); if (k <= 0) return; x.save(); panel(x, 860, 520, KEYS, k, 495, 395);
  x.fillStyle = KEYS; x.font = '700 60px P'; x.fillText('DAVE\'S 10 RESOLUTIONS', 0, -200, 780);
  ['GYM', 'SALAD', '10,000 STEPS'].forEach((s, i) => {
    const u = pop(t, times[i], 0.22); if (u <= 0) return; const y = -88 + i * 112, sx = (1 - easeOut(u)) * 200; x.save(); x.translate(-sx, 0); x.globalAlpha = clamp(u * 2);
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-380, y - 40, 80, 80, 16); x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); line(x, [[-366, y + 2], [-346, y + 24], [-312, y - 22]], '#19a974', 14);
    x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '700 74px P'; x.fillText(s, -268, y + 4, 600); x.restore();
  });
  const u7 = pop(t, times[2] + 0.2, 0.3); if (u7 > 0) { x.globalAlpha = u7 * 0.8; x.textAlign = 'center'; x.fillStyle = '#9b95b8'; x.font = '700 54px P'; x.fillText('+ 7 MORE ...', 0, 222, 700); }
  x.restore();
}
function typedBox(x, head, hint, typed, k, t, cy, ink = '#7b5cf0', icon = '?') {
  if (k <= 0) return; x.save(); const sc = 0.85 + 0.15 * easeOut(k); x.translate(495, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 1.6);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-420, -120, 840, 240, 44); x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; ell(x, -320, 0, 62, 62, ink, INK, 8); x.fillStyle = '#fff'; x.font = '700 66px P'; x.fillText(icon, -320, 5);
  x.textAlign = 'left'; x.fillStyle = '#7a7590'; x.font = '700 46px P'; x.fillText(head, -230, -52, 610); x.fillStyle = typed ? INK : '#aaa6b8'; x.font = '700 78px P'; const s = typed || hint; x.fillText(s, -230, 40, 600);
  const w = typed ? Math.min(600, x.measureText(typed).width) : 0; if (Math.sin(t * 8) > -0.2) { x.fillStyle = '#2f6fe0'; x.fillRect(-224 + w, 0, 8, 80); } x.restore();
}
function askCard(x, n, s, t, t0, cy, col) {
  if (t < t0) return; const e = easeOut((t - t0) / 0.38); x.save(); x.globalAlpha = clamp((t - t0) / 0.12); panel(x, 860, 160, col, 1, 495 + (1 - e) * 260, cy); x.globalAlpha = clamp((t - t0) / 0.15);
  ell(x, -345, 0, 58, 58, col, INK, 8); x.fillStyle = INK; x.font = '700 76px P'; x.fillText(String(n), -345, 5); x.fillStyle = '#fff'; x.font = '700 70px P'; x.fillText(s, 55, 5, 650); x.restore();
}
// the calendar card of the Quitter's Day: no date, no percentage. cells 0..13; Dave's marker on cell 5 (day 6), the flag on cell 9, far after it
function calCard(x, t, t0, tFlag, tDave, tMark, tArrow, cy = 420) {
  const k = pop(t, t0, 0.3); if (k <= 0) return; x.save(); const sc = 0.8 + 0.2 * back(Math.min(1, (t - t0) / 0.32)); x.translate(495, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 2);
  x.fillStyle = 'rgba(16,12,28,.96)'; x.beginPath(); x.roundRect(-440, -300, 880, 600, 46); x.fill(); x.lineWidth = 11; x.strokeStyle = '#ffb13b'; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffb13b'; x.font = '700 62px P'; x.fillText('STRAVA NAMED', 0, -240, 800); x.fillStyle = '#fff'; x.font = '700 82px P'; x.fillText('A QUITTER\'S DAY', 0, -158, 820);
  const cell = i => [-372 + (i % 7) * 124, 20 + Math.floor(i / 7) * 124];
  for (let i = 0; i < 14; i++) {
    const [cx, y] = cell(i), flagOn = i === 9 && t >= tFlag, daveHere = i === 5 && t >= tMark, tick = i < 5 && t >= tDave + i * 0.09;
    x.fillStyle = flagOn ? '#ffd34d' : (daveHere ? '#4a1620' : '#2a2540'); x.beginPath(); x.roundRect(cx - 52, y - 52, 104, 104, 20); x.fill(); x.lineWidth = 6; x.strokeStyle = flagOn ? '#fff1a0' : (daveHere ? BAD : '#58507a'); x.stroke();
    if (tick) line(x, [[cx - 24, y + 2], [cx - 6, y + 22], [cx + 26, y - 20]], OK, 12);
    if (daveHere) { const u = easeOut((t - tMark) / 0.2); x.save(); x.translate(cx, y); x.scale(1 + 0.5 * (1 - u), 1 + 0.5 * (1 - u)); line(x, [[-26, -26], [26, 26]], BAD, 14); line(x, [[-26, 26], [26, -26]], BAD, 14); x.restore(); }
    if (flagOn) { const u = back((t - tFlag) / 0.3); x.save(); x.translate(cx, y); x.scale(u, u); line(x, [[-14, 34], [-14, -36]], INK, 9); path(x, [[-14, -36], [32, -22], [-14, -6]], '#e8324a', INK, 6); x.restore(); }
  }
  // Dave's marker and the arrow to the flag
  if (t >= tMark) { const [cx, y] = cell(5), u = back((t - tMark) / 0.25); x.save(); x.translate(cx, y - 74); x.scale(0.8 * u, 0.8 * u); ell(x, 0, 0, 40, 40, '#fff', INK, 7); ell(x, -12, -3, 5, 6, INK); ell(x, 12, -3, 5, 6, INK); line(x, [[-12, 15], [0, 9], [12, 15]], INK, 5); path(x, [[-30, -18], [0, -48], [30, -18]], '#16b8b0', INK, 6); x.restore(); }
  if (t >= tArrow) { const [ax, ay] = cell(5), [bx, by] = cell(9), u = easeOut((t - tArrow) / 0.35); x.save(); x.setLineDash([22, 16]); x.lineWidth = 12; x.strokeStyle = '#ffd21f'; x.beginPath(); x.moveTo(ax + 20, ay + 60); x.quadraticCurveTo((ax + bx) / 2, ay + 190, lerp(ax + 20, bx - 20, u), lerp(ay + 60, by + 60, u)); x.stroke(); x.restore();
    if (u > 0.9) { x.fillStyle = '#ffd21f'; x.font = '700 50px P'; x.fillText('BEFORE IT', (ax + bx) / 2 + 20, ay + 205, 400); } }
  x.restore();
}
function scoreboard(x, t, t0, cy = 330) {
  const k = pop(t, t0, 0.18); if (k <= 0) return; x.save(); const s = 1 + 0.7 * Math.pow(1 - k, 2); x.translate(495, cy); x.scale(s, s); x.globalAlpha = clamp(k * 2);
  x.fillStyle = 'rgba(16,12,28,.96)'; x.beginPath(); x.roundRect(-410, -120, 820, 240, 44); x.fill(); x.lineWidth = 11; x.strokeStyle = KEYS; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 52px P'; x.fillStyle = C_DAVE; x.fillText('DAVE', -210, -62); x.fillStyle = C_GIO; x.fillText('GIO', 210, -62);
  x.font = '700 150px P'; x.fillStyle = BAD; x.fillText('0', -210, 38); x.fillStyle = OK; x.fillText('1', 210, 38); x.fillStyle = '#9b95b8'; x.font = '700 70px P'; x.fillText('-', 0, 30); x.restore();
}
function teamCard(x, t, t0, name, col, sub, t1, cy = 300) {
  const k = pop(t, t0, 0.25); if (k <= 0) return; x.save(); panel(x, 860, 250, col, k, 495, cy); x.font = '700 120px P'; x.fillStyle = col; x.fillText(name, 0, -44, 780);
  const u = pop(t, t1, 0.2); if (u > 0) { x.save(); x.scale(1 + 0.2 * (1 - u), 1 + 0.2 * (1 - u)); x.fillStyle = '#fff'; x.font = '700 70px P'; x.fillText(sub, 0, 62, 780); x.restore(); } x.restore();
}
const tears = (x, m, d, s, t, h = 1.5) => [-1, 1].forEach(q => { for (let i = 0; i < 2; i++) { const u = (t * 1.1 + i / 2 + (q > 0 ? 0.25 : 0)) % 1, S = ppmAt(m, d, s), p = px(m, d, s, h - u * 0.5); ell(x, p[0] + q * (0.2 + 0.14 * u) * S, p[1], 0.032 * S, 0.05 * S, '#8fd8ff', INK, 4); } });
const lines3 = (x, a, b, r, a0, k) => { for (let i = -1; i < 2; i++) { const q = a0 + i * 0.5; line(x, [[a + Math.cos(q) * r, b + Math.sin(q) * r], [a + Math.cos(q) * (r + 46 * k), b + Math.sin(q) * (r + 46 * k)]], '#fff', 11); } };

// ---------------------------------------------------------------- the shot wrapper: plate (never blended) + fg, both shaken together
const SH = (name, from, f, o = {}) => ({ from, name, capY: o.capY || 1280, draw(t, lt, k) {
  const m = snap(name, k), sk = o.shake ? o.shake(t) : [0, 0];
  return { c: m.c, bg: x => { window.PLATE_F = 0; x.save(); if (sk[0] || sk[1]) { x.translate(540 + sk[0], 960 + sk[1]); x.scale(1.05, 1.05); x.translate(-540, -960); } mvPlate(x, m); x.restore(); }, fg: x => { x.save(); x.translate(sk[0], sk[1]); f(x, m, t, lt, k); x.restore(); } };
} });
const shotColors = []; const paint = (a, b, c) => { for (let i = a; i <= b; i++) shotColors.push([i, c]); };
paint(7, 11, C_DAVE); paint(12, 14, C_GIO); paint(24, 28, C_DAVE); paint(44, 47, C_DAVE); paint(48, 53, C_GIO);
[15, 16, 22, 23, 29, 30].forEach(i => shotColors.push([i, KEYS]));

// ---------------------------------------------------------------- THE EPISODE
let T_ = {};
episode({
  title: 'WHO QUITS\nFIRST?',
  titleEnd: 3.0,
  tail: 0.32,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: shotColors,
  shots: [
    // ===== HOOK (H10 COMPARISON): the scroll "10 RESOLUTIONS" is already unrolling and knocks Gio's slice off its plate =====
    SH('hook', 0, (x, m, t, lt) => {
      const xe = lerp(790, 1010, easeOut(clamp(t / 0.8))), hp = px(m, 5.45, 1.02, 0.8), S = ppmAt(m, 5.45, 1.15), u = t / 1.3, land = u > 0.89;
      dave(x, m, 5.35, -0.56, { arms: armsMix([[-0.45, 0.78, -0.2, 0.34], [0.45, 0.78, 0.2, 0.34]], [[-0.45, 0.8, -0.38, 0.58], [0.45, 0.8, 0.38, 0.58]], (t - 0.3) / 0.6), mood: seq(t, [[0, 'smug'], [1.2, 'laugh']]), look: [0.8, 0.1], tilt: 0.05 + calm(t), lean: 0.04 });
      gio(x, m, 5.45, 0.5, { arms: [[-0.5, 1.0, -0.6, 0.95], [0.46, 0.96, 0.52, 0.78]], mood: 'neutral', look: [land ? -0.4 : 0.6, land ? -0.8 : 0.9], tilt: -0.03 + calm(t), hold: g => {
        g.save(); g.translate(-0.6, 1.24); g.rotate(0.07 + calm(t)); note(g); g.restore(); ell(g, -0.6, 0.95, 0.08, 0.08, '#fff', INK, 0.034);
        g.save(); g.translate(0.52, 0.78); g.rotate(0.35 * Math.min(1, t / 0.4)); g.scale(0.85, 0.85); plate(g); g.restore(); ell(g, 0.52, 0.76, 0.082, 0.082, '#fff', INK, 0.034);
      } });
      scrollSheet(x, 110, 1490, xe, 280, t, { text: true });
      { // the slice: launched off the plate on frame 0, tumbles up and lands flat on the paper
        const U = Math.min(u, 0.89) / 0.89, bn = land ? -34 * Math.abs(Math.sin((u - 0.89) * 14)) * Math.max(0, 1 - (u - 0.89) * 5) : 0;
        x.save(); x.translate(lerp(hp[0], 790, U), lerp(hp[1], 1415, U) - 4 * 130 * U * (1 - U) + bn); x.rotate(-0.3 + 9.18 * U); x.scale(S * 0.62, -S * 0.62); slice(x); x.restore();
      }
      hud(x, t, { day: 1, dayT: -9, list: 10, listT0: -9 });
    }, { capY: 1300 }),
    // ===== "Who quits first?" close two-shot; type DAVE or GIO =====
    SH('hookb', W_.who, (x, m, t, lt) => {
      const tq = A('quits'), tf = A('first'), ty = A('first') + 0.12, full = 'DAVE';
      dave(x, m, 5.0, -0.5, { arms: armsMix('hips', [[-0.45, 0.95, -0.7, 0.9], [0.45, 1.3, 0.6, 1.7]], (t - tf + 0.05) / 0.3), mood: seq(t, [[0, 'smug'], [tq, 'laugh'], [tf, 'smug']]), look: [0.9, 0], tilt: 0.06 + calm(t) });
      gio(x, m, 5.15, 0.45, { arms: [[-0.5, 1.05, -0.58, 1.0], [0.4, 0.88, 0.44, 0.62]], mood: 'neutral', look: [seq(t, [[0, -0.9], [tq, -0.9], [tf + 0.2, 0]]), 0], tilt: -0.04 + calm(t), hold: g => { g.save(); g.translate(-0.58, 1.14); g.rotate(0.07); note(g); g.restore(); ell(g, -0.58, 1.0, 0.08, 0.08, '#fff', INK, 0.034); } });
      hud(x, t, { day: 1, list: 10 });
      typedBox(x, 'WHO QUITS FIRST?', 'type DAVE or GIO', t > ty ? full.slice(0, Math.floor(clamp((t - ty) / 0.4) * full.length)) : '', pop(t, 3.0, 0.2), t, 470);
    }, { capY: 1335 }),
    // ===== the list ticks on, one by one: Gym, salad, steps! =====
    SH('lista', W_.ten, (x, m, t, lt) => {
      const wk = clamp(lt / 0.45), s = lerp(-1.0, 0, ease(wk)), go = wk < 1;
      dave(x, m, 5.8, s, { arms: go ? [[-0.4, 0.86, -0.3, 0.62], [0.42, 0.88, 0.24, 0.9]] : armsMix([[-0.4, 0.86, -0.3, 0.62], [0.42, 0.88, 0.24, 0.9]], [[-0.62, 1.3, -0.46, 1.72], [0.5, 1.0, 0.7, 1.0]], (lt - 0.55) / 0.3), walk: go ? lt * 12 : undefined, mood: 'smug', look: [0, 0.1], tilt: calm(t) });
      checklist(x, t, [A('gym') - 0.02, A('salad') - 0.02, A('steps') - 0.02], A('ten') - 0.02);
    }),
    SH('listb', W_.salad, (x, m, t, lt) => {
      const run = t > A('steps') - 0.1, ph = lt * 15, sw = Math.sin(ph);
      dave(x, m, 6, 0, { arms: [[-0.4, 1.0, -0.5 + 0.12 * sw, 1.2 + 0.1 * sw], [0.4, 1.0, 0.5 - 0.12 * sw, 1.2 - 0.1 * sw]], walk: ph, bob: Math.abs(sw) * 0.05, mood: seq(lt, [[0, 'smug'], [1.0, 'happy']]), look: [0, 0.1], tilt: calm(t) });
      checklist(x, t, [A('gym') - 0.02, A('salad') - 0.02, A('steps') - 0.02], A('ten') - 0.02);
      if (run) lines3(x, px(m, 6, 0, 1.4)[0] + 150, px(m, 6, 0, 1.2)[1], 120, 0, 0.8);
    }),
    // ===== Gio: One. More pizza. =====
    SH('gio', W_.one, (x, m, t, lt) => {
      const tp = A('pizza'), up = easeOut((t - tp + 0.05) / 0.3), bite = clamp((t - tp - 0.45) / 0.25);
      gio(x, m, 4.7, -0.36, { arms: [[-0.4, 0.86, -0.34, 0.66], [0.46, 0.98, 0.5 - 0.1 * bite, 0.88 + 0.5 * bite * 0 + 0.2 * up]], mood: seq(t, [[0, 'neutral'], [tp + 0.5, 'proud']]), look: [0, 0.2], tilt: calm(t), hold: g => {
        const sy = 0.88 + 0.2 * up; g.save(); g.translate(0.5 - 0.1 * bite, sy + 0.06); g.rotate(-0.25 + 0.45 * bite); g.scale(0.9, 0.9); sliceBitten(g, bite); g.restore(); ell(g, 0.5 - 0.1 * bite, sy, 0.085, 0.085, '#fff', INK, 0.034);
      } });
      { const k = pop(t, A('one') - 0.02, 0.25); if (k > 0) { x.save(); panel(x, 860, 330, C_GIO, k, 495, 330); x.fillStyle = C_GIO; x.font = '700 52px P'; x.fillText('GIO\'S RESOLUTIONS', 0, -112, 760); ell(x, -300, 28, 92, 92, C_GIO, INK, 9); x.fillStyle = INK; x.font = '700 130px P'; x.fillText('1', -300, 36);
        const u = pop(t, tp - 0.02, 0.22); if (u > 0) { x.save(); x.translate(-110 + (1 - easeOut(u)) * 160, 30); x.globalAlpha = clamp(u * 2); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-40, -34, 68, 68, 12); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); line(x, [[-30, 2], [-16, 18], [10, -18]], '#19a974', 12); x.textAlign = 'left'; x.font = '700 70px P'; x.fillStyle = '#fff'; x.fillText('MORE PIZZA', 50, 2, 440); x.restore(); } x.restore(); } }
    }, { capY: 1330 }),
    // ===== DAY 1: the gym. Dave lifts. =====
    SH('gyma', W_.day1, (x, m, t, lt) => {
      const tg = A('dave') + 0.0, tl = A('lifts'), l = ease((t - tl) / 0.55), walkIn = clamp(lt / 0.6), s = lerp(-1.6, 0, ease(walkIn)), go = walkIn < 1, cr = t > tg && t < tl + 0.4 ? 0.28 * ease((t - tg) / 0.25) * (1 - ease((t - tl - 0.15) / 0.3)) : 0;
      const barY = lerp(0.28, 1.8, l), arms = t < tg ? [[-0.4, 0.86, -0.3, 0.62], [0.42, 0.88, 0.24, 0.9]] : (t < tl ? [[-0.36, 0.78, -0.55, 0.3], [0.36, 0.78, 0.55, 0.3]] : armsMix([[-0.36, 0.78, -0.55, 0.3], [0.36, 0.78, 0.55, 0.3]], [[-0.6, 1.3, -0.56, 1.72], [0.6, 1.3, 0.56, 1.72]], (t - tl) / 0.55));
      bb(x, m, 5.1, s, 0, g => { g.translate(0, barY); g.rotate(0); barbell(g); });
      dave(x, m, 5, s, { arms, crouch: cr, walk: go ? lt * 11 : undefined, mood: seq(t, [[0, 'smug'], [tg, 'effort']]), look: [0.3, 0.2], tilt: calm(t) + (t > tl ? 0.04 * Math.sin(t * 30) : 0) });
      hud(x, t, { day: 1, dayT: A('day1') - 0.02, list: 10, listT0: A('day1') - 0.02 }); chips(x, t, [null, null, null], A('day1') + 0.1);
    }, { capY: 1260 }),
    // ===== "The bar wins." the bar lands on Dave exactly on 'wins' =====
    SH('gymb', W_.bar - 1, (x, m, t, lt) => {
      const th = A('wins'), u = t - th, hit = t >= th, bk = ease((t - (th - 0.3)) / 0.3);
      const wob = hit ? 0 : Math.sin(lt * 34) * 0.03 * (1 + lt);
      const sq = hit ? easeOut(u / 0.1) * (1 - 0.18 * clamp((u - 0.1) / 0.5)) + 0.1 * Math.sin(Math.min(u, 0.5) * 22) * Math.max(0, 1 - u * 2.2) : 0;   // 1 = flat
      const dh = 2.1 * (1 - 0.62 * sq), pre = lerp(1.78, 1.5, bk), by = hit ? Math.min(pre, dh - 0.1) : pre + wob;
      const p = pos(m, 5, 0); shadow(x, m.c, p[0], p[2], 0.55);
      bb(x, m, 5.1, 0, 0, g => { g.translate(0, by); g.rotate(hit ? 0 : wob * 0.4); barbell(g); });
      bb(x, m, 5, 0, 0, g => { g.scale(1 + 0.55 * sq, 1 - 0.62 * sq); guy(g, { style: 'dave', arms: hit ? [[-0.5, 0.8, -0.7, 0.62], [0.5, 0.8, 0.7, 0.62]] : armsMix([[-0.6, 1.3, -0.56, 1.72], [0.6, 1.3, 0.56, 1.72]], [[-0.72, 1.15, -0.58, 1.45], [0.72, 1.15, 0.58, 1.45]], bk), mood: hit ? 'dizzy' : (t > th - 0.35 ? 'shock' : 'effort'), tilt: hit ? 0 : wob, crouch: hit ? 0 : 0.1 * bk + 0.04 * Math.sin(lt * 24) }); });
      if (hit && u < 0.9) { const q = px(m, 5, 0, 1.0); dizzyStars(x, q[0], q[1] - 60, 190, t); }
      if (hit && u < 0.3) { const q = px(m, 5, 0, 0.45); lines3(x, q[0] - 330, q[1] - 30, 90, Math.PI, 1 - u / 0.3); lines3(x, q[0] + 330, q[1] - 30, 90, 0, 1 - u / 0.3); }
      hud(x, t, { day: 1, list: t >= th + 0.06 ? 9 : 10, listS: pulse(t, th + 0.06, 0.45) }); chips(x, t, [th + 0.06, null, null], -9);
    }, { capY: 1400, shake: t => shk(t, T_.hit, 34, 0.55) }),
    // ===== DAY 2: the supermarket; a pigeon sneaks in =====
    SH('mkta', W_.day2, (x, m, t, lt) => {
      const wk = clamp(lt / 1.4), s = lerp(-1.3, -0.3, ease(wk)), ph = lt * 9, tp = A('pigeon'), bt = Math.sin(lt * 7) > 0.6 ? 1 : 0;
      dave(x, m, 5, s, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.42, 1.0, 0.3 - 0.1 * bt, 1.05 + 0.1 * bt]], walk: ph, bob: Math.abs(Math.sin(ph)) * 0.04, mood: seq(lt, [[0, 'smug'], [0.8, 'happy']]), look: [0.1, 0.1], tilt: calm(t), hold: g => { g.save(); g.translate(0.34, 0.92); g.rotate(-0.2); salad(g); g.restore(); ell(g, 0.3, 1.05, 0.085, 0.085, '#fff', INK, 0.034); } });
      if (t > tp - 0.1) { const u = clamp((t - tp + 0.1) / 0.5), ps = lerp(-2.2, s - 0.95, easeOut(u)), run = t * 24; bb(x, m, 4.6, ps, 0, g => { g.scale(-1.5, 1.5); pigeon(g, t, 0, Math.sin(t * 20) > 0.7 ? 1 : 0, u < 1 ? run : 0); }); }
      hud(x, t, { day: 2, dayT: A('day2') - 0.02, list: 9, listT0: -9, steps: 10000, stepsT0: A('day2') + 0.02 }); chips(x, t, [-1, null, null], -9);
    }, { capY: 1335 }),
    // ===== "stole my salad!" the pigeon runs off with it; the list 9 -> 8, the steps 10,000 -> 3 =====
    SH('mktb', W_.stole, (x, m, t, lt) => {
      const tg = A('my') + 0.08, gr = t >= tg, ru = Math.max(0, t - tg), ps = lerp(-0.1, 2.2, ease(ru / 1.1)), sm = clamp((t - tg) / 0.2), nSteps = t < tg + 0.1 ? 10000 : Math.max(3, 10000 * (1 - ease((t - tg - 0.1) / 0.5))), wob = Math.sin(t * 40) * 0.03;
      dave(x, m, 4.8, 0, { arms: gr ? armsMix([[-0.36, 0.88, -0.38, 0.62], [0.42, 1.0, 0.3, 1.1]], [[-0.6, 1.3, -0.56, 1.72], [0.5, 1.2, 0.7, 1.5]], (t - tg) / 0.2) : [[-0.36, 0.88, -0.38, 0.62], [0.42, 1.0, 0.3, 1.1]], mood: seq(t, [[0, 'happy'], [A('stole'), 'shock'], [tg + 0.5, 'worried']]), look: [gr ? Math.min(1, ru * 2) * 0.9 : 0.1, 0.1], tilt: calm(t) + (gr ? -0.08 : 0), lean: gr ? -0.05 : 0, hold: g => { if (!gr) { g.save(); g.translate(0.34, 0.92); g.rotate(-0.2); salad(g); g.restore(); } ell(g, gr ? 0.7 : 0.3, gr ? 1.5 : 1.05, 0.085, 0.085, '#fff', INK, 0.034); } });
      // the pigeon swoops from the left, grabs the bowl and runs off to the right with it
      { const u = clamp((t - A('stole') + 0.02) / 0.4); if (!gr) { bb(x, m, 4.4, lerp(-2.0, 0.28, easeOut(u)), lerp(0.7, 0.75, u), g => { g.scale(-1.6, 1.6); pigeon(g, t, Math.sin(t * 40), 0, 0); }); }
        else bb(x, m, 4.4, 0.28 + ps, 0.02 + Math.abs(Math.sin(ru * 20)) * 0.05, g => { g.scale(-1.6, 1.6); pigeon(g, t, Math.sin(t * 40) * 0.5, 0, ru * 26); g.save(); g.translate(-0.2, 0.52 + Math.abs(Math.sin(ru * 26)) * 0.03); g.rotate(0.15 + wob); g.scale(-0.75, 0.75); salad(g); g.restore(); }); }
      hud(x, t, { day: 2, list: t >= A('salad2') ? 8 : 9, listS: pulse(t, A('salad2'), 0.45), steps: nSteps, stepsS: t > tg + 0.1 ? pulse(t, tg + 0.55, 0.4) : 1 }); chips(x, t, [-1, A('salad2'), null], -9);
    }, { capY: 1290 }),
    // ===== DAY 6: the beach; the list runs out =====
    SH('beacha', W_.day6, (x, m, t, lt) => {
      const n = 8 - clamp(Math.floor((t - 16.0) / 0.22), 0, 8), lt2 = (t - 16.0) / 0.22;
      dave(x, m, 5, 0, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.0, 0.44, 1.25]], shades: clamp((lt - 0.2) / 0.3), mood: seq(lt, [[0, 'happy'], [0.8, 'smug']]), look: [0.2, 0], tilt: calm(t) + 0.04, hold: g => { g.save(); g.translate(0.44, 1.32); g.rotate(0.1); line(g, [[0, -0.28], [0, 0.1]], '#fff', 0.1); line(g, [[0, 0.1], [0.07, 0.3]], '#ff5a8a', 0.025); ell(g, 0, 0.12, 0.14, 0.12, '#ffb13b', INK, 0.026); ell(g, 0, 0.2, 0.1, 0.04, '#ffd98a'); g.restore(); ell(g, 0.44, 1.24, 0.085, 0.085, '#fff', INK, 0.034); } });
      { const hp = px(m, 5, -0.38, 0.62); scrollSheet(x, hp[0], hp[1], hp[0] + 250, 170, t, { rot: Math.PI / 2, wave: 0.5 }); }
      hud(x, t, { day: 6, dayT: A('day6') - 0.02, list: n, listT0: -9, listS: t > 16 ? pulse(t, 16.0 + Math.floor(Math.max(0, lt2)) * 0.22, 0.2) : 1, steps: 3, stepsT0: -9 }); chips(x, t, [-1, -1, A('day6') + 0.35], -9);
    }, { capY: 1290 }),
    // ===== "list is empty": the wind takes the scroll =====
    SH('beachb', W_.list, (x, m, t, lt) => {
      const te = A('empty'), g0 = te + 0.02, u = Math.max(0, t - g0), sx = px(m, 5, -0.38, 0.62), fly = ease(u / 1.0);
      dave(x, m, 5, 0, { arms: u > 0 ? armsMix([[-0.36, 0.88, -0.38, 0.62], [0.5, 1.0, 0.44, 1.25]], [[-0.6, 1.3, -0.9, 1.6], [0.55, 1.2, 0.6, 1.0]], u / 0.3) : [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.0, 0.44, 1.25]], shades: 1, mood: seq(t, [[0, 'smug'], [te - 0.2, 'worried'], [g0 + 0.15, 'shock']]), look: [u > 0 ? -0.9 : 0.3, 0.1], tilt: calm(t) + (u > 0 ? -0.08 : 0.04), lean: u > 0 ? 0.06 * Math.sin(Math.min(1, u * 3) * 3) : 0 });
      if (u < 1.05) { const qx = lerp(sx[0], 1300, fly), qy = lerp(sx[1], 480, fly) + 60 * Math.sin(u * 9); scrollSheet(x, qx, qy, qx + 250, 170, t * (1 + 2 * (u > 0)), { rot: Math.PI / 2 - fly * 5.2, wave: 1.6 }); }
      if (u > 0) gale(x, t, 0.5 * Math.min(1, u * 3));
      hud(x, t, { day: 6, list: 0, steps: 3 }); chips(x, t, [-1, -1, -1], -9);
      { const k = pop(t, te, 0.2); if (k > 0) { x.save(); x.translate(495, 530); x.rotate(-0.08); x.scale(0.8 + 0.25 * back(k), 0.8 + 0.25 * back(k)); x.font = '700 120px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 30; x.strokeStyle = INK; x.strokeText('EMPTY', 0, 0); x.fillStyle = BAD; x.fillText('EMPTY', 0, 0); x.restore(); } }
    }, { capY: 1290 }),
    // ===== Strava named a Quitter's Day: the calendar card, no date =====
    SH('stravaa', W_.strava, (x, m, t, lt) => {
      const tt = A('strava') - 0.02, pt = A('qday') - 0.2;
      gio(x, m, 6, 0.55, { arms: [[-0.5, 1.2, -0.62, 1.62], [0.36, 0.88, 0.38, 0.62]], mood: 'neutral', look: [-0.3, 0.9], tilt: calm(t) - 0.03 });
      dave(x, m, 5.8, -0.65, { arms: armsMix('hips', [[-0.34, 0.84, -0.36, 0.6], [0.34, 0.84, 0.36, 0.6]], (lt - 0.3) / 0.4), mood: seq(lt, [[0, 'smug'], [0.7, 'worried']]), look: [0.3, 0.9], tilt: calm(t) });
      calCard(x, t, tt, pt, 99, 99, 99);
    }, { capY: 1290 }),
    SH('stravab', W_.daveQ, (x, m, t, lt) => {
      const tq = A('quit') - 0.04, tb = A('before') - 0.02, tOut = A('it') - 0.0;
      dave(x, m, 5.4, 0.45, { arms: armsMix('idle', [[-0.5, 0.95, -0.3, 0.5], [0.5, 0.95, 0.3, 0.5]], (t - tq) / 0.3), mood: seq(t, [[0, 'smug'], [tq, 'shock'], [tq + 0.5, 'worried']]), look: [-0.5, 0.9], tilt: calm(t) + (t > tq ? 0.1 * ease((t - tq) / 0.4) : 0), lean: t > tq ? -0.05 : 0 });
      gio(x, m, 5.55, -0.55, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.5, 1.2, 0.5, 1.55]], mood: 'smug', look: [0.7, 0.8], tilt: calm(t) });
      if (t < tOut) calCard(x, t, -9, -9, A('daveQ'), tq, tb);
      typedBox(x, 'WHICH DAY DO YOU QUIT?', 'type the day YOU quit', t > tOut + 0.18 ? 'day 3'.slice(0, Math.floor(clamp((t - tOut - 0.18) / 0.4) * 5)) : '', pop(t, tOut, 0.2), t, 360, '#ff9d73', '!');
    }, { capY: 1290 }),
    // ===== "I quit all ten." Dave, extreme close-up =====
    SH('close', W_.i, (x, m, t, lt) => {
      const tq = A('quit2'), tt = A('ten2'), fl = ease((t - tq) / 0.35);
      dave(x, m, 5, -0.35, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.0, 0.62, 0.95 + 0.3 * fl]], mood: seq(t, [[0, 'worried'], [tt, 'worried']]), look: [0, seq(t, [[0, 0.4], [tq, -0.9]])], tilt: 0.1 * ease(lt / 0.8) + calm(t), lean: -0.04, hold: g => { if (fl > 0.05) { g.save(); g.translate(0.62, 0.95 + 0.3 * fl - 0.3 * (1 - fl)); g.rotate(0.06); g.scale(0.8 * fl, 0.8 * fl); flag(g, t, '10'); g.restore(); ell(g, 0.62, 0.95 + 0.3 * fl, 0.085, 0.085, '#fff', INK, 0.034); } } });
      tears(x, m, 5, -0.35, t, 1.5);
      typedBox(x, 'WHICH DAY DO YOU QUIT?', 'type the day YOU quit', 'day 3', pop(t, 22.0, 0.2) * (1 - pop(t, 23.1, 0.2)), t, 360, '#ff9d73', '!');
    }, { capY: 1290 }),
    // ===== DAY 6 again, slice six: Gio on the pizza-box throne =====
    SH('thronea', W_.day6b, (x, m, t, lt) => {
      const tb = A('slice'), t6 = A('six2'), bite = clamp((t - tb) / 0.3) * 0.6;
      bb(x, m, 6.0, 0, 0.9, g => { rbox(g, -0.62, 0, 1.24, 1.2, 0.05, '#ecd4a2', INK, 0.04); rbox(g, -0.5, 0.1, 1.0, 1.0, 0.04, '#f6e6c0', INK, 0.028); ell(g, 0, 0.6, 0.3, 0.3, '#e8433a', INK, 0.03); ell(g, 0, 0.6, 0.18, 0.18, '#ffc93c', INK, 0.02); });
      gio(x, m, 5.8, 0, { sit: true, arms: [[-0.78, 1.3, -0.82, 1.78], [0.5, 1.15, 0.54, 1.5]], mood: seq(lt, [[0, 'proud'], [1.0, 'smug']]), look: [-0.2, 0.1], tilt: 0.05 + calm(t), hold: g => {
        g.save(); g.translate(-0.02, 2.0); g.rotate(0.05); crown(g); g.restore();
        g.save(); g.translate(0.54, 1.5); g.rotate(-0.12); g.scale(0.9, 0.9); sliceBitten(g, bite); g.restore(); ell(g, 0.54, 1.5, 0.085, 0.085, '#fff', INK, 0.034);
      } }, 0.4);
      bb(x, m, 5.6, 0, 0, g => { boxes(g, 6); });
      for (let i = 0; i < 5; i++) bb(x, m, 5.2 - (i % 2) * 0.1, -1.6 + i * 0.42, 0, g => crust(g));
      bb(x, m, 5.2, -1.6 + 5 * 0.42, 0.6 + 1.2 * (1 - ease((t - t6 + 0.1) / 0.12)), g => { if (t > t6 - 0.12) crust(g); });
      hud(x, t, { day: 6, dayT: A('day6b') - 0.02 }); stat(x, 470, 225, 250, 'SLICE', t >= t6 ? '6' : '5', { k: pop(t, A('day6b') + 0.05, 0.2), s: pulse(t, t6, 0.4), border: C_GIO, col: C_GIO });
    }, { capY: 1290 }),
    // ===== "Still winning." scoreboard DAVE 0 / GIO 1 =====
    SH('throneb', W_.still, (x, m, t, lt) => {
      const ts = A('still') + 0.0;
      bb(x, m, 5.55, 0, 0.9, g => { rbox(g, -0.62, 0, 1.24, 1.2, 0.05, '#ecd4a2', INK, 0.04); rbox(g, -0.5, 0.1, 1.0, 1.0, 0.04, '#f6e6c0', INK, 0.028); ell(g, 0, 0.6, 0.3, 0.3, '#e8433a', INK, 0.03); ell(g, 0, 0.6, 0.18, 0.18, '#ffc93c', INK, 0.02); });
      gio(x, m, 5.5, 0, { sit: true, arms: [[-0.78, 1.3, -0.82, 1.78], [0.55, 1.2, 0.56, 1.62]], mood: 'proud', look: [0, 0.1], tilt: 0.04 + calm(t), hold: g => { g.save(); g.translate(-0.02, 2.0); crown(g); g.restore(); g.save(); g.translate(0.56, 1.64); g.rotate(-0.12); g.scale(0.9, 0.9); sliceBitten(g, 0.7); g.restore(); ell(g, 0.56, 1.62, 0.085, 0.085, '#fff', INK, 0.034); } }, 0.4);
      bb(x, m, 5.4, 0, 0, g => { boxes(g, 6); });
      scoreboard(x, t, ts, 330);
    }, { capY: 1290, shake: t => shk(t, T_.still, 20, 0.4) }),
    // ===== "Team Dave, ten big ones?" =====
    SH('teama', W_.teamD, (x, m, t, lt) => {
      const tn = A('ten3') - 0.02;
      dave(x, m, 5.4, 0.3, { arms: [[-0.5, 1.05, -0.72, 1.3], [0.34, 0.88, 0.42, 1.0]], mood: seq(lt, [[0, 'smug'], [1.0, 'happy']]), look: [0, 0.1], tilt: 0.05 + calm(t) });
      scrollSheet(x, 110, 1500, lerp(150, 790, easeOut(clamp(lt / 0.5))), 230, t, { text: true });
      teamCard(x, t, A('teamD') - 0.02, 'TEAM DAVE', C_DAVE, '10 BIG ONES', tn);
    }, { capY: 1290 }),
    // ===== "Team Gio, one slice?" =====
    SH('teamb', W_.teamG, (x, m, t, lt) => {
      const tn = A('one2') - 0.02;
      gio(x, m, 5.2, -0.58, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.5, 1.2, 0.56, 1.52]], mood: seq(lt, [[0, 'proud'], [1.0, 'smug']]), look: [0.2, 0.2], tilt: calm(t) + 0.04, hold: g => { g.save(); g.translate(0, 2.0); crown(g); g.restore(); g.save(); g.translate(0.56, 1.54); g.rotate(-0.15); g.scale(0.95, 0.95); slice(g); g.restore(); ell(g, 0.56, 1.52, 0.085, 0.085, '#fff', INK, 0.034); } });
      teamCard(x, t, A('teamG') - 0.02, 'TEAM GIO', C_GIO, '1 SLICE', tn);
    }, { capY: 1290 }),
    // ===== the asks: 1 TYPE YOUR TEAM =====
    SH('aska', W_.type, (x, m, t, lt) => {
      gio(x, m, 5.3, 0.55, { arms: [[-0.5, 1.2, -0.6, 1.62], [0.36, 0.88, 0.38, 0.62]], mood: 'happy', look: [-0.3, 0.3], tilt: calm(t) - 0.03 });
      dave(x, m, 5.2, -0.6, { arms: [[-0.34, 0.84, -0.36, 0.6], [0.5, 1.2, 0.5, 1.6]], mood: 'happy', look: [0.3, 0.3], tilt: calm(t) + 0.03 });
      askCard(x, 1, 'TYPE YOUR TEAM', t, A('type') - 0.02, 235, '#4ff0e0');
    }, { capY: 1290 }),
    // ===== 2 SUBSCRIBE, 3 SEND TO A FRIEND =====
    SH('askb', W_.sub, (x, m, t, lt) => {
      const t2 = A('sub') - 0.02, t3 = A('send') - 0.02, th = ease((t - t3) / 0.6);
      gio(x, m, 5.3, 0.5, { arms: [[-0.5, 1.0, -0.6, 1.2], [0.5, 1.2 - 0.2 * th, 0.6 + 0.3 * th, 1.3 + 0.2 * th]], mood: seq(t, [[0, 'smug'], [t3, 'happy']]), look: [seq(t, [[0, -0.4], [t3, 0.9]]), 0.2], tilt: calm(t) });
      dave(x, m, 5.1, -0.45, { arms: armsMix('idle', [[-0.5, 1.05, -0.6, 1.4], [0.5, 1.2, 0.5, 1.7]], (t - t2 + 0.05) / 0.25), mood: seq(t, [[0, 'happy'], [t3, 'laugh']]), look: [0.4, 0.1], tilt: calm(t) });
      if (t > t3 && t < t3 + 0.85) { const u = (t - t3) / 0.85, p0 = px(m, 5.3, 1.2, 1.5); x.save(); x.translate(lerp(p0[0], 1400, u * u), lerp(p0[1], 520, u) - Math.sin(u * 3) * 90); x.rotate(-0.4 + u * 0.2); x.scale(150 + 90 * u, -(150 + 90 * u)); plane(x); x.restore(); }
      askCard(x, 1, 'TYPE YOUR TEAM', t, 0, 235, '#4ff0e0'); askCard(x, 2, 'SUBSCRIBE', t, t2, 405, '#ff6b6b'); askCard(x, 3, 'SEND TO A FRIEND', t, t3, 575, KEYS);
    }, { capY: 1290 }),
    // ===== LOOP: Dave unrolls a new scroll, DAY 1 again; the last frame is the hook's first frame =====
    SH('loop', W_.quits2, (x, m, t, lt, k) => {
      const xe = lerp(150, 790, easeOut(clamp((lt - 0.1) / 1.0)));
      dave(x, m, 5.35, -0.56, { arms: armsMix([[-0.45, 0.78, -0.2, 0.34], [0.45, 0.78, 0.2, 0.34]], [[-0.5, 0.95, -0.4, 0.7], [0.5, 0.95, 0.4, 0.7]], 0), mood: 'smug', look: [0.8, 0.1], tilt: 0.05 + calm(t), lean: 0.04 });
      gio(x, m, 5.45, 0.5, { arms: [[-0.5, 1.0, -0.6, 0.95], [0.46, 0.96, 0.52, 0.78]], mood: 'neutral', look: [0.6, 0.9], tilt: -0.03 + calm(t), hold: g => {
        g.save(); g.translate(-0.6, 1.24); g.rotate(0.07 + calm(t)); note(g); g.restore(); ell(g, -0.6, 0.95, 0.08, 0.08, '#fff', INK, 0.034);
        g.save(); g.translate(0.52, 0.78); g.scale(0.85, 0.85); plate(g); g.restore(); ell(g, 0.52, 0.76, 0.082, 0.082, '#fff', INK, 0.034); g.save(); g.translate(0.52, 0.8); g.rotate(0.3); g.scale(0.62, 0.62); slice(g); g.restore(); } });
      scrollSheet(x, 110, 1490, xe, 280, t, { text: true });
      hud(x, t, { day: 1, dayT: A('quits2') + 0.1, list: 10, listT0: -9 });
    }, { capY: 1300 }),
  ],
  sfx: () => { T_.hit = A('wins'); T_.still = A('still'); return [
    ['whoosh', 0.1, 0.4], ['thud', A('wins'), 0.45], ['whoosh', A('my') + 0.08, 0.35], ['ding', A('strava') + 0.04, 0.35], ['bonk', A('still') + 0.12, 0.4], ['ding', A('sub') - 0.02, 0.4],
  ]; },
});
})();
