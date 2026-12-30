// EPISODE 015: DAVE STOPPED MIDNIGHT (30 Dec 2026). Hook H2 ANTICIPATION: a giant countdown clock at 23:59:50 with Dave already hanging on its second hand.
// Voices: narrator George, Dave Liam, Gio (one track, 34.93 s). Our own clock, readout, sign, slice, party horn; no logos, no game footage.
// Places (Maravista, night): MARKET (clock plaza: hook, back view, readout, the sign landing, loop), PARK, BLV, CITY, CAFE (pizza), PALM, PIER (card, fireworks, asks), LUNA, SHOW (sticky note).
// Gags: Dave dangles on the second hand and is wiped across the dial; a giant slice jams the gears and flies into Gio's face; the digital readout rolls 23:59:59 -> 23:59:60 (the one fact:
// New Year's Eve 2016 got one extra second; no end date, no total); x60 counter; confetti at 00:00:00; the 2027 sign (small up in the sky from 5 s) drops its rope, tips over and lands flat
// on Dave: only his legs stick out, his dazed face looks through the hole of the 0; Gio's party horn + fireworks; sticky note; loop: a fresh clock at 23:59:50, Dave jumps and grabs the hand.
// Comment trigger: type what you do at midnight. Plates run at 15 fps and are never blended: snap() puts the camera on exactly the plate frame that is on screen.

(() => {   // own scope: the engine files already use short global names
const TEXT = "Ten seconds to midnight. Dave grabbed the clock. If I hold it, 2027 never starts! Dave. It is a clock. Pizza in the gears. Time does not care. Fun fact. In 2016 the world added one extra second to New Year's Eve. One second? I need sixty! Midnight came anyway. The sign landed on Dave. Longest second of my life. Happy New Year. Resolution one: stop touching clocks. Subscribe, type what you do at midnight, and send this to a friend who counts down.";
// word numbers (0-based)
const W_ = { ten: 0, dave: 4, grabbed: 5, clock: 7, if_: 8, hold: 10, y2027: 12, never: 13, starts: 14, dave2: 15, it: 16, clock2: 19, pizza: 20, gears: 23, time: 24, care: 27, fun: 28, fact: 29, in_: 30, y2016: 31, world: 33, added: 34, one: 35, extra: 36, second: 37, eve: 41, one2: 42, second2: 43, need: 45, sixty: 46, midnight: 47, came: 48, sign: 51, landed: 52, on: 53, dave3: 54, longest: 55, life: 59, happy: 60, newyear: 61, resolution: 63, one3: 64, stop: 65, touching: 66, clocks: 67, sub: 68, type: 69, midnight2: 74, and: 75, send: 76, friend: 80, counts: 82 };
const C_DAVE = '#ff9d73', C_GIO = '#b49cff', KEYS = '#ffd21f', OK = '#7dff9a', BAD = '#ff6b6b', CYAN = '#4ff0e0';
const A = k => at(W_[k]);

// ---------------------------------------------------------------- helpers
const pop = (t, t0, d = 0.22) => clamp((t - t0) / d);
const seq = (t, L) => { let r = L[0][1]; for (const q of L) if (t >= q[0]) r = q[1]; return r; };
const armsMix = (a, b, u) => mix(typeof a === 'string' ? POSES[a] : a, typeof b === 'string' ? POSES[b] : b, ease(u));
const calm = (t, i = 0) => Math.sin(t * 2.2 + i) * 0.018;
const shk = (t, t0, amp = 24, len = 0.5) => { const u = t - t0; return u > 0 && u < len ? [Math.sin(u * 83) * amp * (1 - u / len), Math.cos(u * 71) * amp * 0.7 * (1 - u / len)] : [0, 0]; };
// the shot's camera on exactly the plate frame that is shown (render.js shows frame floor(k * (n - 1)))
function snap(name, k) {
  const i = SHOTS.findIndex(s => s.name === name), len = (SHOTS[i + 1] ? shotStart(i + 1) : DUR) - shotStart(i), sh = window.MVPLAN.shots.find(s => s.name === name);
  const n1 = Math.max(1, Math.ceil(len * sh.fps)); return mv(name, sh.cam.length === 1 ? 0 : Math.floor(k * n1) / n1);
}
// the clock point of the shot (Maravista world x, z) and positions relative to it: r metres to the right and aw metres away, as seen by the shot's first camera; h up. -> engine position
function ckw(m) { const a = window.MVPLAN.scenes[m.shot.scene].anchor, y = a.yaw, D = m.shot.ck[0], S = m.shot.ck[1]; return [a.p[0] - Math.sin(y) * D + Math.cos(y) * S, a.p[2] - Math.cos(y) * D - Math.sin(y) * S]; }
function rel(m, r, aw, h = 0) { const yw = m.shot.cam[0].yaw, c = ckw(m); return [c[0] + Math.cos(yw) * r - Math.sin(yw) * aw, h, -(c[1] - Math.sin(yw) * r - Math.cos(yw) * aw)]; }
const pxr = (m, r, aw, h = 0) => proj(m.c, rel(m, r, aw, h));
const ppmR = (m, r, aw) => m.c.f / toCam(m.c, rel(m, r, aw, 1))[2];
const bbr = (x, m, r, aw, h, fn) => billboard(x, m.c, rel(m, r, aw, h), fn);
const who = style => (x, m, r, aw, o, y = 0) => { const p = rel(m, r, aw, 0); actor(x, m.c, p[0], p[2], Object.assign({ style }, o), y); };
const dave = who('dave'), gio = who('buddy');
const gt = (g, s, px0, py0, h, col, max) => { g.save(); g.translate(px0, py0); g.scale(h / 100, -h / 100); g.font = '700 100px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 6, max ? max / h * 100 : undefined); g.restore(); };
const lines3 = (x, a, b, r, a0, k) => { for (let i = -1; i < 2; i++) { const q = a0 + i * 0.5; line(x, [[a + Math.cos(q) * r, b + Math.sin(q) * r], [a + Math.cos(q) * (r + 46 * k), b + Math.sin(q) * (r + 46 * k)]], '#fff', 11); } };

// ---------------------------------------------------------------- THE STORY CLOCK: readout, hand
const TICK_T = [1.9, 3.39, 4.88, 6.37, 7.86, 9.35, 10.84, 12.33, 13.82];   // 23:59:51 ... 23:59:59
const T60 = 16.9, TMID = 19.98, TROLL = 0.2, T_JAM = 9.4, T_LET = 8.2;
const EV = [[-9, '235950']]; TICK_T.forEach((tt, i) => EV.push([tt, '2359' + (51 + i)])); EV.push([T60, '235960']); EV.push([TMID, '000000']); for (let i = 1; i < 16; i++) EV.push([TMID + i, '0000' + String(i).padStart(2, '0')]);
const FRESH = [[-9, '235950']];
function led(t, ev = EV) { let i = 0; while (i + 1 < ev.length && t >= ev[i + 1][0]) i++; const c = ev[i], p = ev[Math.max(0, i - 1)]; return { s: c[1], p: p[1], u: clamp((t - c[0]) / TROLL), ts: c[0] }; }
const secDeg = s => s === '235960' || s === '000000' ? 360 : (s.slice(0, 4) === '0000' ? 360 + 6 * +s.slice(4) : 6 * +s.slice(4));
function meanDeg(t, ev = EV) { const e = led(t, ev), a = secDeg(e.s), b = secDeg(e.p), u = clamp((t - e.ts) / 0.2); return e.s === e.p ? a : lerp(b, a, back(u)); }
const WK = [[3.26, 312], [3.9, 384], [4.45, 322], [5.0, 395], [5.5, 316], [6.05, 390], [6.4, 305], [8.2, 430]];   // the wiper: second-hand angles Dave rides (360 + 24 = 1 o'clock)
function handDeg(t, ev = EV) {
  if (ev === EV && t >= WK[0][0] && t <= T_LET) { let i = 0; while (i + 2 < WK.length && t > WK[i + 1][0]) i++; return lerp(WK[i][1], WK[i + 1][1], ease((t - WK[i][0]) / (WK[i + 1][0] - WK[i][0]))); }
  if (ev === EV && t > T_LET && t < T_LET + 0.5) return lerp(430, meanDeg(t), ease((t - T_LET) / 0.5));
  return meanDeg(t, ev);
}
const handTip = d => [LH * Math.sin(d * Math.PI / 180), HC + LH * Math.cos(d * Math.PI / 180)];
const HC = 3.2, RD = 1.25, LH = 1.12, GOLD = '#e0a93b', NAVY = '#2b3a8c';

// ---------------------------------------------------------------- PROPS (metres, y up, origin = foot of the clock)
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function d7(g, ch, x0, y0, w, h, on, off) {   // one seven-segment digit in the cell (x0, y0) .. (x0 + w, y0 + h)
  const t = w * 0.2, hs = (xa, xb, yc) => path(g, [[xa, yc], [xa + t / 2, yc + t / 2], [xb - t / 2, yc + t / 2], [xb, yc], [xb - t / 2, yc - t / 2], [xa + t / 2, yc - t / 2]], null, null, 0);
  const seg = { a: [x0 + t * 0.7, x0 + w - t * 0.7, y0 + h - t / 2, 0], g: [x0 + t * 0.7, x0 + w - t * 0.7, y0 + h / 2, 0], d: [x0 + t * 0.7, x0 + w - t * 0.7, y0 + t / 2, 0], b: [x0 + w - t / 2, y0 + h / 2 + t * 0.4, y0 + h - t * 0.7, 1], c: [x0 + w - t / 2, y0 + t * 0.7, y0 + h / 2 - t * 0.4, 1], f: [x0 + t / 2, y0 + h / 2 + t * 0.4, y0 + h - t * 0.7, 1], e: [x0 + t / 2, y0 + t * 0.7, y0 + h / 2 - t * 0.4, 1] };
  const on_ = SEG[ch] || '';
  Object.keys(seg).forEach(k => {
    const s = seg[k], isOn = on_.indexOf(k) >= 0; g.fillStyle = isOn ? on : off;
    g.beginPath(); if (s[3] === 0) { const xa = s[0], xb = s[1], yc = s[2]; g.moveTo(xa, yc); g.lineTo(xa + t / 2, yc + t / 2); g.lineTo(xb - t / 2, yc + t / 2); g.lineTo(xb, yc); g.lineTo(xb - t / 2, yc - t / 2); g.lineTo(xa + t / 2, yc - t / 2); }
    else { const xc = s[0], ya = s[1], yb = s[2]; g.moveTo(xc, ya); g.lineTo(xc + t / 2, ya + t / 2); g.lineTo(xc + t / 2, yb - t / 2); g.lineTo(xc, yb); g.lineTo(xc - t / 2, yb - t / 2); g.lineTo(xc - t / 2, ya + t / 2); }
    g.closePath(); g.fill();
  });
}
// the readout box (centre of the box at (0, 1.46)); st = {s, p, u} from led(); col = LED colour; row = the small live counter text
function readout(g, st, col, row, rowCol = '#ffb13b') {
  rbox(g, -0.82, 0.78, 1.64, 0.76, 0.07, '#141826', INK, 0.05); rbox(g, -0.76, 0.84, 1.52, 0.64, 0.05, '#05060c');
  const cw = 0.17, ch = 0.34, gap = 0.035, cell = [0, 1, -1, 2, 3, -1, 4, 5], xs = []; let xx = -0.62;
  cell.forEach(i => { xs.push(xx); xx += i < 0 ? 0.1 : cw + gap; });
  const off = 'rgba(255,90,60,0.13)';
  cell.forEach((idx, j) => {
    const x0 = xs[j], y0 = 1.12;
    if (idx < 0) { const on = Math.sin((st.ts === undefined ? 0 : 0) + 1) > -2; [0.09, 0.24].forEach(dy => ell(g, x0 + 0.03, y0 + dy, 0.025, 0.025, col)); return; }
    const c1 = st.s[idx], c0 = st.p[idx], rolling = c1 !== c0 && st.u < 1;
    g.save(); g.beginPath(); g.rect(x0 - 0.02, y0 - 0.02, cw + 0.04, ch + 0.04); g.clip();
    if (rolling) { const e = easeOut(st.u); d7(g, c0, x0, y0 + e * ch * 1.25, cw, ch, col, off); d7(g, c1, x0, y0 - (1 - e) * ch * 1.25, cw, ch, col, off); } else d7(g, c1, x0, y0, cw, ch, col, off);
    g.restore();
  });
  if (row) gt(g, row, 0, 0.95, 0.115, rowCol, 1.4);
}
function gear(g, cx, cy, r, n, rot, col) {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr = i % 2 ? r * 0.8 : r; g.lineTo(Math.cos(a - 0.12) * rr, Math.sin(a - 0.12) * rr); g.lineTo(Math.cos(a + 0.12) * rr, Math.sin(a + 0.12) * rr); }
  g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 0.03; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); ell(g, 0, 0, r * 0.3, r * 0.3, '#3a3347', INK, 0.025); g.restore();
}
const taper = (g, deg, len, w, tail, fill, stroke, lw) => { g.save(); g.rotate(-deg * Math.PI / 180); path(g, [[-w * 0.5, -tail], [w * 0.5, -tail], [w * 0.28, len * 0.85], [0, len], [-w * 0.28, len * 0.85]], fill, stroke, lw); g.restore(); };
function dialDraw(g, hand, trail) {
  g.save(); g.translate(0, HC);
  ell(g, 0, 0, RD + 0.18, RD + 0.18, GOLD, INK, 0.05); ell(g, 0, 0, RD + 0.07, RD + 0.07, '#a8761a'); ell(g, 0, 0, RD, RD, '#fff6dc', INK, 0.03); ell(g, -0.25, 0.35, RD * 0.7, RD * 0.5, 'rgba(255,255,255,.28)');
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, big = i % 5 === 0, r0 = RD - (big ? 0.2 : 0.11), r1 = RD - 0.04; line(g, [[Math.sin(a) * r0, Math.cos(a) * r0], [Math.sin(a) * r1, Math.cos(a) * r1]], INK, big ? 0.05 : 0.02); }
  for (let n = 1; n <= 12; n++) { const a = n * Math.PI / 6; gt(g, String(n), Math.sin(a) * (RD - 0.46), Math.cos(a) * (RD - 0.46), 0.26, INK); }
  if (trail) { g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a0 = lerp(trail[0], trail[1], i / 12) * Math.PI / 180, a1 = lerp(trail[0], trail[1], (i + 1) / 12) * Math.PI / 180; g.globalAlpha = 0.6 * (i + 1) / 12; line(g, [[LH * Math.sin(a0), LH * Math.cos(a0)], [LH * Math.sin(a1), LH * Math.cos(a1)]], '#fff', 0.1 * (i + 1) / 12 + 0.02); } g.globalAlpha = 1; }
  taper(g, 359.5, RD * 0.66, 0.15, 0.1, '#2a2540', INK, 0.025); taper(g, 359.9, RD * 0.93, 0.1, 0.12, '#3a3354', INK, 0.025);   // hour and minute hand: both at 12
  const hd = hand * Math.PI / 180;
  g.save(); g.rotate(-hand * Math.PI / 180); path(g, [[-0.035, -0.36], [0.035, -0.36], [0.03, LH], [0, LH + 0.06], [-0.03, LH]], '#ff3b3b', INK, 0.025); ell(g, 0, -0.34, 0.08, 0.08, '#ff3b3b', INK, 0.025); g.restore();
  ell(g, 0, 0, 0.1, 0.1, '#ff3b3b', INK, 0.03); ell(g, 0, 0, 0.035, 0.035, '#fff');
  g.restore();
}
// open hatch in the pedestal: the gears; jam = 0..1 (gears stop and shake), open = door angle
function hatch(g, t, o) {
  const op = o.open === undefined ? 0 : o.open, X0 = -0.72, Y0 = 0.22, Wd = 0.82, Hd = 0.44;
  rbox(g, X0 - 0.05, Y0 - 0.05, Wd + 0.1, Hd + 0.1, 0.05, '#d9a53b', INK, 0.04);
  if (op <= 0.02) { rbox(g, X0, Y0, Wd, Hd, 0.04, '#59658f', INK, 0.03); ell(g, X0 + Wd - 0.1, Y0 + Hd / 2, 0.035, 0.035, '#d9a53b', INK, 0.015); return; }
  rbox(g, X0, Y0, Wd, Hd, 0.03, '#0d0a16', INK, 0.03);
  g.save(); g.beginPath(); g.rect(X0, Y0, Wd, Hd); g.clip();
  const sp = o.spin || 0, sh = o.jam ? Math.sin(t * 80) * 0.012 * o.jam : 0;
  gear(g, X0 + 0.24 + sh, Y0 + 0.26, 0.21, 11, sp, '#c9953a'); gear(g, X0 + 0.6, Y0 + 0.3 + sh, 0.17, 9, -sp * 1.22 + 0.2, '#b07f2d'); gear(g, X0 + 0.42, Y0 + 0.07, 0.13, 8, sp * 1.5, '#d8a944');
  g.restore();
  g.save(); g.translate(X0, Y0); g.scale(Math.max(0.12, 1 - op * 0.9), 1); path(g, [[0, 0], [-0.2 * op, 0.05], [-0.2 * op, Hd - 0.05], [0, Hd]], '#59658f', INK, 0.03); g.restore();
}
function clockBody(g, t, o) {   // the whole clock, foot at (0, 0)
  const L = o.led || led(t, o.ev || EV), hand = o.hand === undefined ? handDeg(t, o.ev || EV) : o.hand;
  rbox(g, -1.18, 0, 2.36, 0.17, 0.05, '#1f2552', INK, 0.045);
  path(g, [[-1.05, 0.17], [1.05, 0.17], [0.9, 2.05], [-0.9, 2.05]], NAVY, INK, 0.05);
  const bg = g.createLinearGradient(-1, 0, 1, 0); bg.addColorStop(0, 'rgba(10,10,40,.45)'); bg.addColorStop(0.5, 'rgba(255,255,255,.1)'); bg.addColorStop(1, 'rgba(10,10,40,.35)'); path(g, [[-1.05, 0.17], [1.05, 0.17], [0.9, 2.05], [-0.9, 2.05]], bg);
  line(g, [[-1.0, 0.71], [1.0, 0.71]], GOLD, 0.045); line(g, [[-0.94, 1.62], [0.94, 1.62]], GOLD, 0.045);
  hatch(g, t, o.hatch || {});
  const fl = o.flash ? clamp(1 - (t - o.flash) / 0.35) : 0, col = o.mid ? '#ffd34d' : (L.s === '235960' && L.u < 1 ? '#fff17a' : '#ff5a3c');
  readout(g, L, col, o.row === undefined ? (L.s === '235960' ? '+1 SECOND!' : (L.s.slice(0, 4) === '2359' ? (60 - +L.s.slice(4)) + ' s TO GO' : '2027')) : o.row, L.s === '235960' ? '#fff17a' : '#ffb13b');
  if (fl > 0) { g.fillStyle = `rgba(255,255,255,${0.5 * fl})`; g.fillRect(-0.76, 0.84, 1.52, 0.64); }
  dialDraw(g, hand, o.trail);
}
function clockAt(x, m, t, r, aw, o = {}) {
  const p = rel(m, r, aw, 0); shadow(x, m.c, p[0], p[2], 1.2);
  billboard(x, m.c, p, g => clockBody(g, t, o));
}

// ---------------------------------------------------------------- Dave on the second hand (both hands at the tip, feet off the ground)
const HANG = [[-0.58, 1.5, -0.2, 2.05], [0.58, 1.5, 0.2, 2.05]];
function daveHang(x, m, t, cr, aw, o = {}) {
  const deg = o.deg === undefined ? handDeg(t, o.ev) : o.deg, tip = handTip(deg), tip0 = handTip(o.deg === undefined ? handDeg(t - 0.05, o.ev) : deg);
  const vx = (tip[0] - tip0[0]) / 0.05, sw = clamp(-0.11 * vx, -0.75, 0.75) + (o.wob === undefined ? Math.sin(t * 4.3) * 0.05 : o.wob), p = rel(m, cr + tip[0], aw, tip[1] - 2.05 * (o.sc || 1));
  const gp = rel(m, cr + tip[0], aw, 0); shadow(x, m.c, gp[0], gp[2], 0.5);
  billboard(x, m.c, p, g => { g.scale(o.sc || 1, o.sc || 1); g.translate(0, 2.05); g.rotate(sw); g.translate(0, -2.05); guy(g, Object.assign({ style: 'dave', arms: HANG, walk: o.kick }, o.guy)); });
  return tip;
}
const slice = (g) => {   // a slice of pizza, tip at (0, 0), crust on top, 0.62 m long
  g.save(); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-0.3, 0.56); g.quadraticCurveTo(0, 0.7, 0.3, 0.56); g.closePath(); g.fillStyle = '#ffc93c'; g.fill(); g.lineWidth = 0.04; g.strokeStyle = INK; g.stroke();
  g.save(); g.clip(); [[-0.1, 0.4, 0.07], [0.12, 0.3, 0.06], [0.03, 0.55, 0.065], [-0.02, 0.17, 0.045]].forEach(p => ell(g, p[0], p[1], p[2], p[2], '#e8433a', INK, 0.018)); ell(g, 0.14, 0.45, 0.028, 0.02, '#fff3b0'); ell(g, -0.17, 0.52, 0.025, 0.018, '#fff3b0'); g.restore();
  line(g, [[-0.31, 0.57], [0, 0.72], [0.31, 0.57]], INK, 0.17); line(g, [[-0.31, 0.57], [0, 0.72], [0.31, 0.57]], '#e59a4a', 0.12); line(g, [[-0.2, 0.62], [0, 0.7], [0.18, 0.64]], '#f6c17a', 0.03);
  g.restore();
};
function horn(g, blow) {   // a party horn held at (0, 0), pointing right; the paper tongue rolls out when blown
  path(g, [[-0.07, -0.03], [0.4, -0.14], [0.4, 0.14], [-0.07, 0.03]], '#ff4f7a', INK, 0.028);
  [0.08, 0.2, 0.32].forEach((u, i) => path(g, [[u, -0.04 - u * 0.2], [u + 0.06, -0.04 - u * 0.2 - 0.012], [u + 0.06, 0.04 + u * 0.2 + 0.012], [u, 0.04 + u * 0.2]], i % 2 ? '#fff' : '#ffd34d'));
  ell(g, -0.08, 0, 0.035, 0.03, '#ffd34d', INK, 0.02);
  if (blow > 0) { const L = 1.0 * blow; g.save(); g.translate(0.4, 0); g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.85, 0.01); g.arc(L * 0.85, 0.07, 0.07 * (1 - 0.3 * blow), -Math.PI / 2, Math.PI * 1.2, false); g.lineWidth = 0.065; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke(); g.lineWidth = 0.04; g.strokeStyle = '#7dff9a'; g.stroke(); g.restore(); }
}
function pointerStick(g) { line(g, [[-0.3, -0.05], [1.45, 0.05]], INK, 0.07); line(g, [[-0.3, -0.05], [1.45, 0.05]], '#ffd34d', 0.035); ell(g, 1.47, 0.05, 0.06, 0.06, '#ff3b3b', INK, 0.02); }
const glove = (g, hx, hy) => ell(g, hx, hy, 0.085, 0.085, '#fff', INK, 0.034);

// ---------------------------------------------------------------- FX in screen space
function confetti(x, t, t0, o = {}) {   // a shower from the top, or a burst from (o.ox, o.oy)
  const u = t - t0; if (u < 0) return; const n = o.n || 56, cols = ['#ff5a5a', '#ffd34d', '#4ff0e0', '#b49cff', '#7dffa0', '#ff9ad0'];
  for (let i = 0; i < n; i++) {
    let a, b; const ph = rnd(i + 3);
    if (o.ox !== undefined) { const ang = -Math.PI / 2 + (rnd(i) - 0.5) * (o.spread || 2.6), v = (260 + rnd(i + 5) * 760) * (o.v || 1); if (u > 2.4) continue; a = o.ox + Math.cos(ang) * v * u * Math.exp(-u * 1.2) * 1.1 + Math.sin(u * 3 + i) * 20; b = o.oy + Math.sin(ang) * v * u * Math.exp(-u * 1.2) * 1.1 + 520 * u * u * 0.5; }
    else { const v = u + ph * 2.6; a = (rnd(i) * 1100 - 10 + Math.sin(v * 2 + i) * 36) % 1100; b = ((v * (260 + rnd(i + 5) * 220)) % 2200) - 200; if (u * 600 < b + 200 && !o.steady) continue; }
    if (a < -20 || a > 1100 || b < -30 || b > 1950) continue;
    x.save(); x.translate(a, b); x.rotate(u * (2 + rnd(i + 7) * 4) + i); x.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(u * 4 + i))); x.fillStyle = cols[i % cols.length]; x.beginPath(); x.roundRect(-14, -8, 28, 16, 4); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(23,18,25,.5)'; x.stroke(); x.restore();
  }
}
function firework(x, cx, cy, u, col, n = 30, R = 330) {   // u 0..1
  if (u <= 0 || u >= 1) return; const e = easeOut(u), fade = clamp(1.6 * (1 - u));
  if (u < 0.12) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, 160); g.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - u / 0.12)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 160, 0, 7); x.fill(); }
  x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + rnd(i) * 0.2, r = R * (0.65 + 0.35 * rnd(i + 4)), r1 = r * e, r0 = r * Math.max(0, e - 0.28), dy = 120 * u * u;
    x.strokeStyle = (i % 3 === 0 ? '#fff' : col); x.globalAlpha = fade; x.lineWidth = 8 * (1 - u * 0.5);
    x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 + dy); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 + dy); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 + dy, 7 * (1 - u * 0.6), 0, 7); x.fill();
  }
  x.globalAlpha = 1;
}
function sparksAt(x, cx, cy, u, n = 26) {   // yellow-white sparks from (cx, cy)
  if (u <= 0 || u >= 1) return; x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = -Math.PI * (0.15 + 0.7 * rnd(i)) + (rnd(i + 8) - 0.5) * 1.2, v = 260 + rnd(i + 3) * 700, d = v * easeOut(u), px0 = cx + Math.cos(a) * d, py0 = cy + Math.sin(a) * d + 800 * u * u, l = 30 * (1 - u);
    x.strokeStyle = i % 2 ? '#fff6b0' : '#ffb13b'; x.lineWidth = 8 * (1 - u * 0.6); x.beginPath(); x.moveTo(px0, py0); x.lineTo(px0 - Math.cos(a) * l, py0 - Math.sin(a) * l - 800 * u * 0.04); x.stroke(); }
}
function dust(x, cx, cy, u, n = 9, w = 420, col = '210,200,225') { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = rnd(i + 2) * 2 - 1, r = 40 + rnd(i) * 46 + u * 70; const px0 = cx + a * w * (0.5 + 0.7 * u), py0 = cy - rnd(i + 7) * 60 - u * 70, R = r * 1.5, al = Math.min(1, u * 6) * (1 - u), g = x.createRadialGradient(px0, py0, 0, px0, py0, R); g.addColorStop(0, `rgba(${col},${0.8 * al})`); g.addColorStop(0.55, `rgba(${col},${0.5 * al})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px0, py0, R, 0, 7); x.fill(); } }

// ---------------------------------------------------------------- THE 2027 SIGN: a flat board (5.2 x 1.9 x 0.34 m) drawn as a textured 3D slab
const SW = 5.2, SD = 1.9, STH = 0.34, TXW = 1456, TXH = 532;
const SIGN = (() => {
  const c = document.createElement('canvas'); c.width = TXW; c.height = TXH; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, TXH); bg.addColorStop(0, '#3347c4'); bg.addColorStop(1, '#171f78'); g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, TXW, TXH, 46); g.fill();
  g.lineWidth = 18; g.strokeStyle = '#ffd34d'; g.beginPath(); g.roundRect(14, 14, TXW - 28, TXH - 28, 38); g.stroke();
  for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.12 + 0.3 * rnd(i)) + ')'; g.beginPath(); g.arc(50 + rnd(i + 3) * (TXW - 100), 50 + rnd(i + 9) * (TXH - 100), 2 + rnd(i + 5) * 4, 0, 7); g.fill(); }
  const FS = 470; g.font = `700 ${FS}px P`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const w2 = g.measureText('2').width, w0 = g.measureText('0').width, wAll = g.measureText('2027').width, x0 = (TXW - wAll) / 2, base = TXH / 2 + FS * 0.355, hx = x0 + w2 + w0 / 2, hy = base - FS * 0.355;
  g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = '#0c1040'; g.strokeText('2027', x0, base); g.fillStyle = '#ffd34d'; g.fillText('2027', x0, base);
  g.fillStyle = 'rgba(255,255,255,.4)'; g.save(); g.beginPath(); g.rect(0, 0, TXW, hy - FS * 0.05); g.clip(); g.globalCompositeOperation = 'source-atop'; g.fillText('2027', x0, base); g.restore();
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(hx, hy, w0 * 0.27, FS * 0.28, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  g.lineWidth = 16; g.strokeStyle = '#0c1040'; g.beginPath(); g.ellipse(hx, hy, w0 * 0.27 + 4, FS * 0.28 + 4, 0, 0, 7); g.stroke();
  return { c, hx: (hx / TXW - 0.5) * SW, hz: (0.5 - hy / TXH) * SD, hu: hx / TXW, hv: hy / TXH, ru: w0 * 0.27 / TXW, rv: FS * 0.28 / TXH };   // the hole's place on the board in metres (right of / behind the centre)
})();
function triTex(x, img, s0, s1, s2, t0, t1, t2) {
  const d = (t1[0] - t0[0]) * (t2[1] - t0[1]) - (t2[0] - t0[0]) * (t1[1] - t0[1]); if (Math.abs(d) < 1e-6) return;
  const a = ((s1[0] - s0[0]) * (t2[1] - t0[1]) - (s2[0] - s0[0]) * (t1[1] - t0[1])) / d, b = ((s1[1] - s0[1]) * (t2[1] - t0[1]) - (s2[1] - s0[1]) * (t1[1] - t0[1])) / d;
  const c = ((t1[0] - t0[0]) * (s2[0] - s0[0]) - (t2[0] - t0[0]) * (s1[0] - s0[0])) / d, dd = ((t1[0] - t0[0]) * (s2[1] - s0[1]) - (t2[0] - t0[0]) * (s1[1] - s0[1])) / d, e = s0[0] - a * t0[0] - c * t0[1], f = s0[1] - b * t0[0] - dd * t0[1];
  const cx = (s0[0] + s1[0] + s2[0]) / 3, cy = (s0[1] + s1[1] + s2[1]) / 3, ex = p => [p[0] + Math.sign(p[0] - cx) * 0.7, p[1] + Math.sign(p[1] - cy) * 0.7];
  x.save(); x.beginPath(); [s0, s1, s2].map(ex).forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.clip(); x.transform(a, b, c, dd, e, f); x.drawImage(img, 0, 0); x.restore();
}
// a board centred at (r, aw, h), tilted phi (0 = flat, PI/2 = standing and facing the camera); k = mesh detail
function signDraw(x, m, r, aw, h, phi, k = 1) {
  const cp = Math.cos(phi), sp = Math.sin(phi), P = (u, v, n) => rel(m, r + (u - 0.5) * SW, aw + (0.5 - v) * SD * cp + n * -sp, h + (0.5 - v) * SD * sp + n * cp);
  const Q = (u, v, n) => { const p = P(u, v, n), c = toCam(m.c, p); return c[2] < 0.3 ? null : scr(m.c, c); };
  const side = (a, b, c, d, col) => { const pts = [a, b, c, d].map(q => Q(...q)); if (pts.some(p => !p)) return; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); };
  const n0 = STH / 2, n1 = -STH / 2;
  side([0, 0, n0], [1, 0, n0], [1, 0, n1], [0, 0, n1], '#a8761a'); side([0, 0, n0], [0, 1, n0], [0, 1, n1], [0, 0, n1], '#8a6014'); side([1, 0, n0], [1, 1, n0], [1, 1, n1], [1, 0, n1], '#8a6014'); side([0, 1, n0], [1, 1, n0], [1, 1, n1], [0, 1, n1], '#c9962a');
  const N = Math.round(22 * k), M = Math.max(3, Math.round(8 * k)), g = [];
  for (let j = 0; j <= M; j++) { g.push([]); for (let i = 0; i <= N; i++) g[j].push(Q(i / N, j / M, n0)); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = g[j][i], b = g[j][i + 1], c = g[j + 1][i + 1], d = g[j + 1][i]; if (!a || !b || !c || !d) continue;
    const tu = u => u / N * TXW, tv = v => v / M * TXH;
    triTex(x, SIGN.c, a, b, d, [tu(i), tv(j)], [tu(i + 1), tv(j)], [tu(i), tv(j + 1)]); triTex(x, SIGN.c, b, c, d, [tu(i + 1), tv(j)], [tu(i + 1), tv(j + 1)], [tu(i), tv(j + 1)]);
  }
  const o = [Q(0, 0, n0), Q(1, 0, n0), Q(1, 1, n0), Q(0, 1, n0)]; if (o.every(Boolean)) { x.beginPath(); o.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); }
}
const SIGN_P = { r: 0.5, aw: -1.0 };                   // where the board hangs / lands (centre), relative to the clock
const DU = { r: SIGN_P.r + SIGN.hx, aw: SIGN_P.aw + SIGN.hz };   // Dave stands so that his head ends up under the hole of the 0
const T_REL = 21.05, T_LAND = 22.04, HANG_H = 7.0;
function signState(t) {   // height of the board's centre and its tilt: hanging (vertical) until the rope lets go, then it falls, tips flat and lands
  if (t < T_REL) return { h: HANG_H, phi: Math.PI / 2 + Math.sin(t * 2.2) * 0.03, down: false };
  const u = clamp((t - T_REL) / (T_LAND - T_REL)), hl = STH / 2;
  return { h: lerp(HANG_H, hl, u * u), phi: Math.PI / 2 * (1 - ease(u * 1.05)), down: true, u };
}

// ---------------------------------------------------------------- UI: one tidy card style
function panel(x, w, h, col, k, cx = 495, cy = 400) { const sc = 0.85 + 0.15 * easeOut(k); x.translate(cx, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 1.6); x.fillStyle = 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 46); x.fill(); x.lineWidth = 11; x.strokeStyle = col; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; }
function factCard(x, t, t0, cy = 330) {
  const k = pop(t, t0, 0.25); if (k <= 0) return; x.save(); panel(x, 860, 300, KEYS, k, 495, cy);
  x.fillStyle = '#c9c2e8'; x.font = '700 56px P'; x.fillText('NEW YEAR\'S EVE 2016', 0, -78, 780); x.fillStyle = OK; x.font = '700 150px P'; const u = pop(t, t0 + 0.12, 0.2); x.save(); x.scale(1 + 0.25 * (1 - u), 1 + 0.25 * (1 - u)); x.fillText('+1 SECOND', 0, 42, 800); x.restore(); x.restore();
}
function sticky(x, t, t0, cy = 400) {
  const u = easeOut((t - t0) / 0.45); if (t < t0) return; x.save(); x.translate(lerp(-520, 515, u), cy + (1 - u) * 90); x.rotate(lerp(-0.4, -0.05, u)); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 24; x.shadowOffsetY = 12;
  x.fillStyle = '#ffe14d'; x.beginPath(); x.roundRect(-340, -250, 680, 500, 14); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = '#f2c629'; x.fillRect(-340, -250, 680, 62);
  x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(-90, -280, 180, 62); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 76px P'; x.fillText('RESOLUTION 1:', 0, -108, 620); x.fillStyle = '#d8232f'; x.font = '700 104px P'; x.fillText('STOP', 0, 16, 620); x.fillText('TOUCHING', 0, 118, 620); x.fillText('CLOCKS', 0, 214, 620); x.restore();
}
function askCard(x, n, lines, t, t0, cy, col) {
  if (t < t0) return; const e = easeOut((t - t0) / 0.32), h = lines.length > 1 ? 250 : 170; x.save(); x.globalAlpha = clamp((t - t0) / 0.12); panel(x, 860, h, col, 1, 495, cy - (1 - e) * 120); x.globalAlpha = clamp((t - t0) / 0.15);
  ell(x, -345, 0, 62, 62, col, INK, 8); x.fillStyle = INK; x.font = '700 84px P'; x.fillText(String(n), -345, 6); x.fillStyle = '#fff'; x.font = '700 66px P'; lines.forEach((s, i) => x.fillText(s, 60, (i - (lines.length - 1) / 2) * 76 + 4, 640)); x.restore();
}

// ---------------------------------------------------------------- the shot wrapper: plate (never blended) + fg, both shaken together
const SH = (name, from, f, o = {}) => ({ from, name, capY: o.capY || 1280, draw(t, lt, k) {
  const m = snap(name, k), sk = o.shake ? o.shake(t) : [0, 0]; this.capY = name === 'hook' && t < 0.05 ? 9999 : (o.capY || 1280);
  return { c: m.c, bg: x => { window.PLATE_F = 0; x.save(); if (sk[0] || sk[1]) { x.translate(540 + sk[0], 960 + sk[1]); x.scale(1.05, 1.05); x.translate(-540, -960); } mvPlate(x, m); x.restore(); }, fg: x => { x.save(); x.translate(sk[0], sk[1]); f(x, m, t, lt, k); x.restore(); } };
} });
const ST = (name, from) => SH(name, from, () => {});
const shotColors = []; const paint = (a, b, c) => { for (let i = a; i <= b; i++) shotColors.push([i, c]); };
paint(8, 14, C_DAVE); paint(15, 19, C_GIO); paint(28, 41, C_GIO); paint(42, 46, C_DAVE); paint(55, 59, C_DAVE); paint(60, 67, C_GIO);
[68, 69, 76].forEach(i => shotColors.push([i, KEYS]));
let T_ = {};


// ---------------------------------------------------------------- extra pieces
function titleCard(x, t) {   // the big title lives on frame 0 (the cover) and fades before the end of the first shot
  const a = clamp((2.6 - t) / 0.25); if (a <= 0) return; x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  [['CAN DAVE', 285, '#ffe04d'], ['STOP 2027?', 440, '#fff']].forEach(([s, y, col]) => { x.font = '700 150px P'; const w = x.measureText(s).width; if (w > 940) x.font = `700 ${Math.floor(150 * 940 / w)}px P`; x.lineWidth = 34; x.strokeStyle = '#000'; x.strokeText(s, 540, y); x.fillStyle = col; x.fillText(s, 540, y); });
  x.restore();
}
function hintSign(x, t, px = 810, py = 330, w = 190) {   // the far-away 2027 sign on its rope, small, up in the sky
  const h = w * TXH / TXW; x.save(); x.translate(px, py + Math.sin(t * 1.6) * 6); x.rotate(Math.sin(t * 1.2) * 0.025);
  [-1, 1].forEach(s => { line(x, [[s * w * 0.4, -h / 2 + 3], [s * w * 0.4, -py - 120]], INK, 8); line(x, [[s * w * 0.4, -h / 2 + 3], [s * w * 0.4, -py - 120]], '#d9b878', 3.5); });
  x.drawImage(SIGN.c, -w / 2, -h / 2, w, h); x.restore();
}
const fwShow = (x, t, L) => L.forEach(([t0, cx, cy, col, R]) => firework(x, cx, cy, (t - t0) / 1.25, col, 30, R || 330));
const tearsAt = (x, m, r, aw, t, h = 1.5) => [-1, 1].forEach(q => { for (let i = 0; i < 2; i++) { const u = (t * 1.1 + i / 2 + (q > 0 ? 0.25 : 0)) % 1, S = ppmR(m, r, aw), p = pxr(m, r, aw, h - u * 0.5); ell(x, p[0] + q * (0.2 + 0.14 * u) * S, p[1], 0.032 * S, 0.05 * S, '#8fd8ff', INK, 4); } });
const HOOKP = (t, lt) => ({ mood: seq(t, [[0, 'effort'], [1.2, 'worried']]) });
const HSC = 1.2, T_EJ = 10.0, T_HIT = 10.3, GR = 1.6;
function sliceOnFace(g, t) {   // the slice stuck to Gio's face with strings of cheese
  const w = Math.sin(t * 9) * 0.02;
  g.save(); g.translate(-0.13, 1.46); g.rotate(0.55); g.scale(0.7, 0.7); slice(g); g.restore();
  [[-0.2, 1.3, 1.0], [-0.08, 1.24, 1.2], [0.05, 1.2, 0.8]].forEach(([a, b, l]) => { line(g, [[a, b + 0.1], [a + w * 2, b - 0.06 * l - 0.05], [a + w, b - 0.16 * l]], INK, 0.05); line(g, [[a, b + 0.1], [a + w * 2, b - 0.06 * l - 0.05], [a + w, b - 0.16 * l]], '#ffd34d', 0.028); ell(g, a + w, b - 0.17 * l, 0.03, 0.04, '#ffd34d', INK, 0.012); });
}
function legsLying(x, m, base, t, kick) {   // Dave lies under the board; his legs stick out toward the camera
  [-1, 1].forEach((sd, i) => {
    const k = Math.sin(t * 10 + i * 2.4) * kick, hip = proj(m.c, rel(m, base.r + sd * 0.13, base.aw - 0.8, 0.08)), foot = proj(m.c, rel(m, base.r + sd * 0.15 + k * 0.1, base.aw - 1.85 + k * 0.1, 0.1 + Math.max(0, k) * 0.12)), S = ppmR(m, base.r, base.aw - 1.5);
    line(x, [hip, foot], INK, 0.085 * S); ell(x, foot[0], foot[1] - 0.02 * S, 0.14 * S, 0.075 * S, INK); ell(x, foot[0] + sd * 0.03 * S, foot[1] - 0.045 * S, 0.05 * S, 0.02 * S, 'rgba(255,255,255,.7)');
  });
}
function headInHole(x, m, base, o) {   // drawn AFTER the flat board: his face seen through the hole of the 0 (clipped to the hole), with a little depth shadow
  const pts = []; for (let a = 0; a < 24; a++) { const q = a / 24 * Math.PI * 2; pts.push(proj(m.c, rel(m, SIGN_P.r + (SIGN.hu + SIGN.ru * 0.93 * Math.cos(q) - 0.5) * SW, SIGN_P.aw + (0.5 - SIGN.hv - SIGN.rv * 0.93 * Math.sin(q)) * SD, STH / 2))); }
  const cc = proj(m.c, rel(m, SIGN_P.r + SIGN.hx, SIGN_P.aw + SIGN.hz, STH / 2)), ry = Math.max(...pts.map(p => p[1])) - Math.min(...pts.map(p => p[1]));
  x.save(); x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.clip();
  x.fillStyle = '#0b0a18'; x.fillRect(cc[0] - 600, cc[1] - 600, 1200, 1200);
  billboard(x, m.c, rel(m, base.r, base.aw, 0.2), g => { g.save(); g.scale(0.72, 0.72); g.translate(0, -1.56); g.beginPath(); g.rect(-1, 1.12, 2, 1.6); g.clip(); guy(g, { style: 'dave', mood: o.mood, look: o.look, tilt: o.tilt, arms: POSES.idle }); g.restore(); });
  const gr = x.createRadialGradient(cc[0], cc[1], ry * 0.25, cc[0], cc[1], ry * 0.62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(4,2,14,.55)'); x.fillStyle = gr; x.fillRect(cc[0] - 600, cc[1] - 600, 1200, 1200);
  x.restore();
}
function boardShadow(x, m, r, aw, h, a) {
  const c = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, v]) => proj(m.c, rel(m, r + u * SW * 0.96, aw + v * SD * 0.96, 0.02)));
  x.beginPath(); c.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = `rgba(10,6,24,${a})`; x.fill();
}
const BASE = { r: DU.r, aw: DU.aw };

function loopScene(x, m, t) {   // K2: a fresh clock pops in at 23:59:50; Dave jumps and grabs the hand = frame 0 again (this is also the start of the loop)
  const tn = 32.75, tj = 33.58, tg = 34.3, un = back((t - tn) / 0.35);
  if (t >= tn) { const p = rel(m, 0, 0, 0); shadow(x, m.c, p[0], p[2], 1.2); billboard(x, m.c, p, g => { g.scale(un, un); clockBody(g, t, { ev: FRESH, hand: 300 }); }); }
  confetti(x, t, -2, { steady: true, n: 44 });
  if (t >= tg) daveHang(x, m, 0, 0, -0.18, { sc: HSC, ev: FRESH, deg: 300, wob: 0, guy: { mood: 'effort', look: [0.3, 0.6], tilt: 0.05 }, kick: 0 });
  else {
    const j = clamp((t - tj) / (tg - tj)), tip = handTip(300), x0 = -1.6, idle = t < tj, rx = lerp(x0, tip[0], ease(j));
    const p = rel(m, rx, -0.18, lerp(0, tip[1] - 2.05 * HSC, j * j * (3 - 2 * j)) + 1.6 * 4 * j * (1 - j) * (t >= tj ? 1 : 0) + (idle ? Math.abs(Math.sin(t * 7)) * 0.08 : 0));
    const gp = rel(m, rx, -0.18, 0); shadow(x, m.c, gp[0], gp[2], 0.45);
    billboard(x, m.c, p, g => { const sc = lerp(1, HSC, j); g.scale(sc, sc); guy(g, { style: 'dave', arms: idle ? [[-0.36, 0.88, -0.38, 0.62], [0.36, 0.88, 0.38, 0.62]] : armsMix(POSES.panic, HANG, j), mood: idle ? seq(t, [[0, 'smug'], [tn, 'happy'], [tn + 0.3, 'laugh']]) : 'effort', look: [0.5, 0.7], walk: idle ? undefined : 2.5, tilt: 0.05 }); });
  }
  gio(x, m, 1.35, -0.6, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.38, 1.06, 0.2, 1.3]], mood: 'neutral', look: [-0.8, 0.8], tilt: calm(0) - 0.03, hold: g => { g.save(); g.translate(0.2, 1.3); g.rotate(0.35); horn(g, 0); g.restore(); glove(g, 0.2, 1.3); } });
  askCard(x, 3, ['SEND TO A FRIEND', 'WHO COUNTS DOWN'], t, A('and') + 0.02, 235, '#7dff9a');
}

// ---------------------------------------------------------------- THE EPISODE
episode({
  tail: 0.35,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: shotColors,
  shots: [
    // ===== A1 HOOK (H2 ANTICIPATION): frame 0 already shows Dave hanging on the second hand at 23:59:50, Gio with a party horn, confetti, the big title =====
    SH('hook', 0, (x, m, t, lt) => {
      clockAt(x, m, t, 0, 0);
      confetti(x, t, -2, { steady: true, n: 44 });
      daveHang(x, m, t, 0, -0.18, { sc: HSC, guy: { mood: seq(t, [[0, 'effort'], [1.2, 'worried']]), look: [0.3, 0.6], tilt: 0.05 }, kick: Math.sin(t * 5) * 1.2 });
      gio(x, m, 1.35, -0.6, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.38, 1.06, 0.2, 1.3]], mood: 'neutral', look: [-0.8, 0.8], tilt: calm(t) - 0.03, hold: g => { g.save(); g.translate(0.2, 1.3); g.rotate(0.35); horn(g, 0); g.restore(); glove(g, 0.2, 1.3); } });
      titleCard(x, t);
    }),
    // ===== A2 "Dave grabbed the clock": the hand ticks forward, Dave kicks =====
    SH('grab', 4, (x, m, t, lt) => {
      clockAt(x, m, t, 0, 0);
      confetti(x, t, -2, { steady: true, n: 36 });
      daveHang(x, m, t, 0, -0.18, { guy: { mood: seq(t, [[0, 'worried'], [2.3, 'effort']]), look: [0.4, 0.7], tilt: 0.06 }, kick: Math.sin(t * 11) * 1.6 });
    }, { capY: 1330 }),
    // ===== B1 "If I hold it, 2027" Dave BIG; the second hand wipes him across the dial =====
    SH('wipe', 8, (x, m, t, lt) => {
      clockAt(x, m, t, 0, 0, { trail: [handDeg(t - 0.16), handDeg(t)] });
      daveHang(x, m, t, 0, -0.18, { guy: { mood: seq(t, [[0, 'angry'], [4.2, 'effort']]), look: [0.5, 0.2], tilt: 0.06 }, kick: Math.sin(t * 9) * 1.2 });
    }, { capY: 1340 }),
    // ===== B2 "2027 never starts!" low angle, the hand wipes up to 12; the 2027 sign shows up small in the sky =====
    SH('wipeb', 13, (x, m, t, lt) => {
      clockAt(x, m, t, 0, 0, { trail: [handDeg(t - 0.16), handDeg(t)] });
      daveHang(x, m, t, 0, -0.18, { guy: { mood: seq(t, [[0, 'effort'], [5.4, 'angry']]), look: [0.3, 0.3], tilt: 0.04 }, kick: Math.sin(t * 9) * 1.2 });
      if (t > 5.5) hintSign(x, t, 840, 170, 170 * pop(t, 5.5, 0.4));
    }, { capY: 1330 }),
    // ===== C1 Gio: "Dave. It is a clock." deadpan close-up, Dave sweeps past behind him and lets go =====
    SH('gio', 15, (x, m, t, lt) => {
      clockAt(x, m, t, 0, 0, { trail: t < T_LET ? [handDeg(t - 0.16), handDeg(t)] : null });
      if (t < T_LET) daveHang(x, m, t, 0, -0.18, { guy: { mood: 'effort', look: [0.5, 0.2], tilt: 0.06 }, kick: Math.sin(t * 9) });
      else { const u = t - T_LET, tip = handTip(430), py = tip[1] - 2.05 - 6 * u * u; billboard(x, m.c, rel(m, tip[0] + u * 0.6, -0.18, py), g => guy(g, { style: 'dave', arms: POSES.panic, mood: 'shock', rot: 0.4 * u })); }
      const eye = Math.max(-1, Math.min(1, (handTip(handDeg(t))[0]) / 1.0));
      gio(x, m, 0.3, -2.75, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.4, 0.86, 0.34, 0.62]], mood: 'neutral', look: [t < T_LET ? eye : 0.9, 0.1], tilt: calm(t) });
      hintSign(x, t, 840, 170, 170);
    }, { capY: 1340 }),
    // ===== D1 "Pizza in the gears." Dave runs in and slams a giant slice into the open hatch; sparks, the gears jam =====
    SH('gears', 20, (x, m, t, lt) => {
      const tin = easeOut((t - 8.54) / 0.4), tw = ease((t - 8.98) / 0.25), ts = ease((t - 9.12) / 0.28), jam = t >= T_JAM;
      const dr = lerp(-3.0, -1.5, tin) + (-0.1) * tw + (0.5) * ts, sp = jam ? 6.5 : t * 5;
      clockAt(x, m, t, 0, 0, { hatch: { open: 1, spin: sp, jam: jam ? clamp(1 - (t - T_JAM) / 1.2) : 0 }, flash: jam ? T_JAM : 0, hand: 336 });
      dave(x, m, dr, -0.35, { arms: armsMix([[-0.3, 0.9, 0.1, 0.9], [0.3, 0.9, 0.55, 0.95]], [[-0.1, 0.95, 0.5, 1.0], [0.3, 0.85, 0.66, 0.88]], tw), walk: tin < 1 ? t * 12 : undefined, mood: seq(t, [[0, 'smug'], [8.98, 'effort'], [T_JAM, 'shock']]), look: [0.8, 0.1], tilt: 0.05, lean: 0.06 * ts, hold: g => { g.save(); g.translate(0.2, 0.95); g.rotate(-1.35); g.scale(1.3, 1.3); g.translate(0, -0.36); slice(g); g.restore(); glove(g, 0.55, 0.95); glove(g, 0.66, 0.88); } });
      if (jam) { const c = pxr(m, -0.35, 0, 0.45); sparksAt(x, c[0], c[1], (t - T_JAM) / 0.7); }
    }, { capY: 1340, shake: t => shk(t, T_JAM, 30, 0.5) }),
    // ===== D2 "Time does not care." the slice pops out, flies and sticks to Gio's face; the readout keeps running =====
    SH('slap', 24, (x, m, t, lt) => {
      const fl = clamp((t - T_EJ) / (T_HIT - T_EJ)), hit = t >= T_HIT, hp = [-0.72, 0.44];
      clockAt(x, m, t, 0, 0, { hatch: { open: 1, spin: t < T_EJ ? 6.5 : 6.5 + (t - T_EJ) * 4, jam: t < T_EJ ? 0.8 : 0 }, hand: 336 });
      dave(x, m, -0.45, -0.5, { arms: t < T_HIT + 0.1 ? [[-0.1, 0.95, 0.5, 1.0], [0.3, 0.85, 0.66, 0.88]] : [[-0.5, 1.0, -0.2, 1.4], [0.5, 1.0, 0.2, 1.4]], mood: seq(t, [[0, 'effort'], [T_EJ, 'shock']]), look: [0.8, 0.2], tilt: 0.04 + (t > T_HIT ? 0.06 : 0) });
      gio(x, m, GR, -0.3, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.4, 0.86, 0.34, 0.62]], mood: 'neutral', look: [hit ? 0 : -0.9, hit ? 0.1 : 0.2], tilt: calm(t), hold: g => { if (hit) sliceOnFace(g, t); } });
      if (!hit && t >= T_EJ - 0.02) { const r = lerp(hp[0], GR - 0.1, fl), hh = lerp(hp[1], 1.6, fl) + 1.1 * 4 * fl * (1 - fl); bbr(x, m, r, lerp(-0.1, -0.3, fl), hh, g => { g.rotate(5.5 * fl - 1.0); g.scale(1.1, 1.1); g.translate(0, -0.3); slice(g); }); }
      if (t >= T_EJ - 0.02 && t < T_EJ + 0.5) { const c = pxr(m, -0.3, 0, 0.45); sparksAt(x, c[0], c[1], (t - T_EJ) / 0.5, 14); }
      if (hit && t < T_HIT + 0.35) { const q = pxr(m, GR, -0.3, 1.5); lines3(x, q[0], q[1], 150, -Math.PI / 2, 1 - (t - T_HIT) / 0.35); lines3(x, q[0], q[1], 150, Math.PI / 2, 1 - (t - T_HIT) / 0.35); }
    }, { capY: 1340, shake: t => shk(t, T_HIT, 28, 0.45) }),
    // ===== E1 Gio peels the slice off, takes the pointer: "Fun fact. In 2016" =====
    SH('point', 28, (x, m, t, lt) => {
      clockAt(x, m, t, 1.3, 1.6);
      const pe = clamp((t - 11.8) / 0.5), pt = ease((t - 12.1) / 0.3);
      if (pe > 0 && pe < 1) bbr(x, m, 0.6 - 0.2 * pe, -1.4, lerp(1.6, 0.05, pe * pe), g => { g.rotate(0.6 + pe * 3); g.scale(0.82, 0.82); g.translate(0, -0.3); slice(g); });
      if (pe >= 1) bbr(x, m, 0.4, -1.4, 0.02, g => { g.scale(1, 0.4); g.scale(0.9, 0.9); g.rotate(1.1); slice(g); });
      gio(x, m, 0.6, -1.4, { arms: armsMix([[-0.4, 0.86, -0.34, 0.62], [0.4, 0.86, 0.34, 0.62]], [[-0.4, 0.86, -0.34, 0.62], [0.5, 1.2, 0.95, 1.45]], pt), mood: seq(t, [[0, 'neutral'], [12.4, 'smug']]), look: [0.5, 0.2], tilt: calm(t), hold: g => { if (pe < 1) sliceOnFace(g, t); if (pt > 0.05) { g.save(); g.translate(0.95, 1.45); g.rotate(-0.25); pointerStick(g); g.restore(); glove(g, 0.95, 1.45); } } });
      hintSign(x, t, 850, 170, 170);
    }, { capY: 1340 }),
    // ===== E2 the one fact: NEW YEAR'S EVE 2016: +1 SECOND =====
    SH('card', 32, (x, m, t, lt) => {
      clockAt(x, m, t, 1.4, 1.5);
      const tp = A('added') - 0.04, sw = Math.sin((t - tp) * 12) * 0.05;
      gio(x, m, -0.3, -1.2, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.5, 1.25, 0.9, 1.72]], mood: seq(t, [[0, 'neutral'], [tp, 'smug']]), look: [0.5, 0.7], tilt: calm(t), hold: g => { g.save(); g.translate(0.9, 1.72); g.rotate(0.9 + (t > tp ? sw : 0)); pointerStick(g); g.restore(); glove(g, 0.9, 1.72); } });
      factCard(x, t, tp, 360);
    }, { capY: 1340 }),
    // ===== E3 the readout rolls 23:59:59 -> 23:59:60 with a tick and a sparkle; Dave stares up =====
    SH('flip', 36, (x, m, t, lt) => {
      clockAt(x, m, t, -0.6, 0, { flash: T60 });
      dave(x, m, 0.95, -1.0, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.36, 0.88, 0.38, 0.62]], mood: seq(t, [[0, 'worried'], [T60 - 0.2, 'shock']]), look: [-0.5, 0.9], tilt: 0.08 + calm(t), lean: -0.04 });
      if (t > T60 - 0.05 && t < T60 + 0.9) { const c = pxr(m, -0.1, 0, 1.55); sparkle(x, c[0], c[1], 30 * clamp((t - T60 + 0.05) / 0.2) * (1 - clamp((t - T60 - 0.3) / 0.6)), t); }
      hintSign(x, t, 850, 170, 170);
    }, { capY: 1340 }),
    // ===== F "One second? I need sixty!" Dave huge, eyes wide, x60 pops, the readout holds 23:59:60 =====
    SH('sixty', 42, (x, m, t, lt) => {
      clockAt(x, m, t, -0.55, 0.3);
      dave(x, m, 0.72, -1.5, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.36, 0.88, 0.38, 0.62]], mood: seq(t, [[0, 'shock'], [at(44) + 0.1, 'worried']]), look: [-0.4, 0.5], tilt: 0.04 * Math.sin(t * 9), bob: Math.abs(Math.sin(t * 11)) * 0.015 });
    }, { capY: 1340 }),
    // ===== F2 "I need sixty!" punch-in on Dave: arms up, laughing, "x60" counts up, confetti =====
    SH('sixtyb', 45, (x, m, t, lt) => {
      const tx = A('sixty') - 0.02, u = t - tx, n = Math.round(clamp(u / 0.35) * 59 + 1);
      clockAt(x, m, t, -0.55, 0.3);
      confetti(x, t, tx, { ox: 540, oy: 780, n: 30, v: 0.6, spread: 3.4 });
      dave(x, m, 0.4, -1.5, { arms: armsMix([[-0.36, 0.88, -0.38, 0.62], [0.36, 0.88, 0.38, 0.62]], POSES.panic, (t - tx) / 0.25), mood: seq(t, [[0, 'happy'], [tx, 'laugh']]), look: [-0.4, 0.5], tilt: 0.05 * Math.sin(t * 7), bob: t > tx ? Math.abs(Math.sin(t * 9)) * 0.04 : 0 });
      burst(x, 250, 420, 'x' + n, 1.0, u / 1.4);
    }, { capY: 1340 }),
    // ===== G1 "Midnight came anyway." 00:00:00, confetti, the rope lets go; the 2027 sign starts to fall =====
    SH('midnight', 47, (x, m, t, lt) => {
      const ss = signState(t);
      clockAt(x, m, t, -1.4, 0.8, { mid: t >= TMID });
      signDraw(x, m, SIGN_P.r, SIGN_P.aw, ss.h, ss.phi, 0.8);
      if (!ss.down) [-1, 1].forEach(sd => { const a = proj(m.c, rel(m, SIGN_P.r + sd * SW * 0.4, SIGN_P.aw, ss.h + SD / 2)), b = proj(m.c, rel(m, SIGN_P.r + sd * SW * 0.4, SIGN_P.aw, ss.h + 14)); line(x, [a, b], INK, 7); line(x, [a, b], '#d9b878', 3); });
      else if (t < T_REL + 0.3) [-1, 1].forEach(sd => { const a = proj(m.c, rel(m, SIGN_P.r + sd * SW * 0.4, SIGN_P.aw, ss.h + SD / 2)), u = (t - T_REL) / 0.3, b = proj(m.c, rel(m, SIGN_P.r + sd * SW * 0.4 + sd * u, SIGN_P.aw, ss.h + SD / 2 + 14 * (1 - u))); line(x, [a, b], INK, 7); line(x, [a, b], '#d9b878', 3); });
      confetti(x, t, TMID, { ox: 200, oy: 1250, n: 34, spread: 2.2 }); confetti(x, t, TMID, { ox: 880, oy: 1250, n: 34, spread: 2.2 });
      dave(x, m, DU.r, DU.aw - 0.1, { arms: armsMix(POSES.panic, [[-0.5, 1.0, -0.3, 1.5], [0.5, 1.0, 0.3, 1.5]], (t - 20.9) / 0.2), mood: seq(t, [[0, 'laugh'], [20.9, 'worried'], [T_REL + 0.2, 'shock']]), look: [0, t > 20.9 ? 1 : 0.2], tilt: 0.05 * Math.sin(t * 8) });
      gio(x, m, DU.r + 1.15, DU.aw - 0.3, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.38, 1.06, 0.2, 1.3]], mood: 'neutral', look: [-0.6, t > 20.9 ? 1 : 0.2], tilt: calm(t), hold: g => { g.save(); g.translate(0.2, 1.3); g.rotate(0.35); horn(g, 0); g.restore(); glove(g, 0.2, 1.3); } });
      if (t > T_REL - 0.05 && t < T_REL + 0.3) { const q = pxr(m, SIGN_P.r, SIGN_P.aw, ss.h + SD / 2); lines3(x, q[0] - 200, q[1], 60, Math.PI, 1 - (t - T_REL) / 0.3); lines3(x, q[0] + 200, q[1], 60, 0, 1 - (t - T_REL) / 0.3); }
    }, { capY: 1340 }),
    // ===== G2 "The sign landed on Dave." looking down: the board's shadow grows, it tips flat and lands; only his legs stick out =====
    SH('flat', 51, (x, m, t, lt) => {
      const ss = signState(t), landed = t >= T_LAND, ui = t - T_LAND;
      if (!landed) boardShadow(x, m, SIGN_P.r, SIGN_P.aw, ss.h, 0.55 * Math.pow(clamp(1 - (ss.h - 0.2) / 9.4), 1.4));
      if (!landed) dave(x, m, DU.r, DU.aw, { arms: [[-0.5, 1.0, -0.3, 1.5], [0.5, 1.0, 0.3, 1.5]], mood: seq(t, [[0, 'worried'], [21.75, 'shock']]), look: [0, 1], tilt: 0.05 * Math.sin(t * 20) });
      else legsLying(x, m, BASE, t, 0.6 * clamp(1 - ui / 1.4) + 0.25);
      if (landed) { const c = pxr(m, SIGN_P.r, SIGN_P.aw - SD / 2, 0.1); dust(x, c[0], c[1] - 10, ui / 0.9, 10, 560); }
      signDraw(x, m, SIGN_P.r, SIGN_P.aw, ss.h, ss.phi, 1);
      if (landed) headInHole(x, m, BASE, { mood: 'dizzy', look: [Math.sin(t * 6) * 0.4, 0], tilt: Math.sin(t * 7) * 0.08 });
      if (landed && ui < 1.3) { const c = pxr(m, DU.r, DU.aw, 0.6); dizzyStars(x, c[0], c[1] - 30, 120, t); }
    }, { capY: 1340, shake: t => shk(t, T_LAND, 40, 0.55) }),
    // ===== H "Longest second of my life." his dazed face looks out of the 0, stars circle, the legs twitch =====
    SH('hole', 55, (x, m, t, lt) => {
      legsLying(x, m, BASE, t, 0.25 + 0.2 * Math.sin(t * 2));
      signDraw(x, m, SIGN_P.r, SIGN_P.aw, STH / 2, 0, 1);
      headInHole(x, m, BASE, { mood: seq(t, [[0, 'dizzy'], [24.3, 'worried'], [25.1, 'sleep']]), look: [Math.sin(t * 3) * 0.6, 0.2], tilt: Math.sin(t * 3.3) * 0.1 });
      const c = pxr(m, DU.r, DU.aw, 0.6); dizzyStars(x, c[0], c[1] - 70, 190, t);
    }, { capY: 1340 }),
    // ===== J1 "Happy New Year." Gio blows the party horn, fireworks over the pier =====
    SH('horn', 60, (x, m, t, lt) => {
      fwShow(x, t, [[25.86, 300, 560, '#ff5a8a'], [26.3, 790, 430, '#4ff0e0', 300], [26.75, 520, 700, '#ffd34d', 260]]);
      const b = ease((t - 25.95) / 0.3) * (1 - ease((t - 26.9) / 0.4));
      gio(x, m, 0.2, 0.5, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.38, 1.1, 0.2, 1.42]], mood: seq(t, [[0, 'proud'], [26.2, 'smug']]), look: [0.3, 0.5], tilt: calm(t), hold: g => { g.save(); g.translate(0.2, 1.42); g.rotate(0.15); horn(g, b); g.restore(); glove(g, 0.2, 1.42); } });
    }, { capY: 1340 }),
    // ===== J2 "Resolution one: stop touching clocks." the sticky note slides in; Dave tiptoes to the clock, Gio holds him back =====
    SH('note', 64, (x, m, t, lt) => {
      clockAt(x, m, t, 0, 1.0);
      const tt = ease((t - 28.0) / 0.6), push = ease((t - 29.0) / 0.25), dr = lerp(0.6, 0.3, tt) + 0.3 * push;
      dave(x, m, dr, -1.2, { arms: armsMix([[-0.36, 0.88, -0.38, 0.62], [0.36, 0.88, 0.38, 0.62]], [[-0.4, 1.1, -0.1, 1.5], [0.5, 1.2, 0.8, 1.7]], tt), walk: tt > 0 && tt < 1 ? t * 7 : undefined, mood: seq(t, [[0, 'happy'], [28.0, 'smug'], [29.0, 'shock']]), look: [0.8, 0.5], tilt: 0.06 * tt - 0.15 * push });
      gio(x, m, -0.45, -1.5, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.5, 1.0 + 0.1 * ease((t - 28.9) / 0.15), 1.0, 1.1]], mood: seq(t, [[0, 'smug'], [29.0, 'neutral']]), look: [0.8, 0.1], tilt: calm(t) });
      sticky(x, t, 27.62, 420);
    }, { capY: 1340 }),
    // ===== K1 the ask: 1 SUBSCRIBE, 2 TYPE WHAT YOU DO AT MIDNIGHT, fireworks =====
    SH('askA', 68, (x, m, t, lt) => {
      fwShow(x, t, [[30.1, 260, 800, '#ff5a8a', 280], [30.7, 820, 700, '#4ff0e0', 280], [31.4, 540, 900, '#ffd34d', 300]]);
      dave(x, m, -0.62, -1.5, { arms: POSES.panic, mood: 'laugh', look: [0.3, 0.3], tilt: 0.05 * Math.sin(t * 7), bob: Math.abs(Math.sin(t * 7)) * 0.05 });
      gio(x, m, 0.62, -1.5, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.5, 1.2, 0.7, 1.7]], mood: 'happy', look: [-0.3, 0.3], tilt: calm(t) });
      askCard(x, 1, ['SUBSCRIBE'], t, 30.0, 190, '#ff6b6b'); askCard(x, 2, ['TYPE WHAT YOU DO', 'AT MIDNIGHT'], t, A('type') - 0.02, 375, CYAN);
    }, { capY: 1340 }),
    // ===== K2 "...send this to a friend who counts down." card 3; a fresh clock pops in at 23:59:50; Dave jumps and grabs the hand = frame 0 =====
    SH('loopa', 75, (x, m, t, lt) => loopScene(x, m, t), { capY: 1340 }),
    SH('loop', 81, (x, m, t, lt) => loopScene(x, m, t), { capY: 1340 }),
  ],
  sfx: () => [['click', T_JAM, 0.4], ['splat', T_HIT, 0.4], ['click', T60, 0.4], ['pop', A('sixty') - 0.02, 0.4], ['pop', TMID, 0.4], ['bonk', T_LAND, 0.45]],
});
})();
