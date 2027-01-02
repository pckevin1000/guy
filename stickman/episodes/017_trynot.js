// EPISODE 017: TRY NOT TO LAUGH, DAVE VS GIO (2 Jan 2027). Hook H7 CHALLENGE ("Dave bet he could stay serious for twenty seconds"). Voices: narrator George, Dave Liam, Gio (one track, 35.32 s).
// Frame 0 already shows the bet: Dave frozen and stern next to a GIANT stopwatch at 20.00, Gio behind him with a bag of gags, the title TRY NOT / TO LAUGH in front. A live timer counts 20.00 -> 0.00
// (pill top right, starts at "twenty seconds", reads 0.00 at the DING), the GAG n/3 marker ticks, a LAUGH METER (DAVE / GIO bars with faces) climbs: 30 percent after the seagull, 90 after the banana,
// and then Gio's own bar jumps to 100 first. Gags: a seagull steals Dave's cap and wears it (it ends on his shoulder), Gio throws a banana peel, steps back on it and slips (slide + bonk), Gio puts a
// whoopee cushion on the bench and sits on it himself (soft puff, no sound word). Payoff: timer 0.00, YOU WIN card, Dave bursts out laughing. Asks: 1 TYPE 1, 2 OR 3 (three gag icons that light up on
// the numbers), typed comment "3 got me", 2 SUBSCRIBE, 3 SEND TO YOUR LAUGHING FRIEND (one card per shot). Last shot = first camera and pose again (stopwatch back at 20.00) so it loops.
// Places (Maravista, day, all new): LAKE (dock: hook, payoff, loop), HOOP (court), SURF (lifeguard beach), SKATE (skatepark), LODGE (lawn bench), SAND (pink umbrellas). Every plate runs at 15 fps and is never
// blended: snap() puts the camera on exactly the plate frame that is on screen. Every prop (stopwatch, bag, seagull, banana, peel, whoopee cushion, bench, puff) is our own canvas drawing.

(() => {   // own scope: the engine files already use short global names
const TEXT = "Dave bet he could stay serious for twenty seconds. Gio had three gags. Twenty seconds, not one smile. Gag one. A seagull stole his cap. Dave did not blink. Gag two. Gio slipped on his own banana. Dave's eye twitched. Gag three. A whoopee cushion. Gio sat on it. Gio cracked first. Twenty seconds. I win. Ha ha ha ha. Type one, two or three. Which gag breaks you? Subscribe and send this to your laughing friend. Best of three?";
const C_DAVE = '#ff9d73', C_GIO = '#b49cff', KEYS = '#ffd21f', OK = '#7dff9a', BAD = '#ff6b6b', CYAN = '#4ff0e0';
// second of the words (from the voice): timer start, the ding, gags, laugh, asks
const T_START = 5.34, T_END = 24.2, T_RESET = 34.15, G1 = 8.42, G2 = 13.32, G3 = 18.44, T_ASK = 27.32;

// ---------------------------------------------------------------- helpers
const pop = (t, t0, d = 0.22) => clamp((t - t0) / d);
const seq = (t, L) => { let r = L[0][1]; for (const q of L) if (t >= q[0]) r = q[1]; return r; };
const calm = (t, i = 0) => Math.sin(t * 2.2 + i) * 0.018;
const shk = (t, t0, amp = 24, len = 0.5) => { const u = t - t0; return u > 0 && u < len ? [Math.sin(u * 83) * amp * (1 - u / len), Math.cos(u * 71) * amp * 0.7 * (1 - u / len)] : [0, 0]; };
function snap(name, k) {   // the shot's camera on exactly the plate frame that is shown (render.js shows frame floor(k * (n - 1)))
  const i = SHOTS.findIndex(s => s.name === name), len = (SHOTS[i + 1] ? shotStart(i + 1) : DUR) - shotStart(i), sh = window.MVPLAN.shots.find(s => s.name === name);
  const n1 = Math.max(1, Math.ceil(len * sh.fps)); return mv(name, sh.cam.length === 1 ? 0 : Math.floor(k * n1) / n1);
}
// positions relative to the shot's world point ck: r metres to the right of it and aw metres away, as seen by the shot's own view direction ry; h up -> engine position
function rel(m, r, aw, h = 0) { const yw = m.shot.ry, c = m.shot.ck; return [c[0] + Math.cos(yw) * r - Math.sin(yw) * aw, h, -(c[1] - Math.sin(yw) * r - Math.cos(yw) * aw)]; }
const pxr = (m, r, aw, h = 0) => proj(m.c, rel(m, r, aw, h));
const ppmR = (m, r, aw) => m.c.f / toCam(m.c, rel(m, r, aw, 1))[2];
const bbr = (x, m, r, aw, h, fn) => billboard(x, m.c, rel(m, r, aw, h), fn);
function blob(x, m, r, aw, y = 0, rad = 0.5, a = 0.3) {   // soft round shadow on a floor that is y high
  const pts = []; for (let i = 0; i < 16; i++) { const q = i / 16 * Math.PI * 2; pts.push(rel(m, r + Math.cos(q) * rad, aw + Math.sin(q) * rad * 0.6, y + 0.01)); }
  poly(x, m.c, pts, `rgba(24,10,34,${a})`);
}
const who = style => (x, m, r, aw, o, y = 0) => { const p = rel(m, r, aw, 0); actor(x, m.c, p[0], p[2], Object.assign({ style, noShadow: y !== 0 }, o), y); if (y > 0) blob(x, m, r, aw, y, 0.45); };
const dave = who('dave'), gio = who('buddy'), daveBald = who('daveBald');
STYLES.daveBald = Object.assign({}, STYLES.dave, { hat: 'none' });   // Dave without his cap (the seagull has it)
const gt = (g, s, px0, py0, h, col, max) => { g.save(); g.translate(px0, py0); g.scale(h / 100, -h / 100); g.font = '700 100px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 6, max ? max / h * 100 : undefined); g.restore(); };
const IDLE = [[-0.36, 0.88, -0.38, 0.62], [0.36, 0.88, 0.38, 0.62]];
const glove = (g, hx, hy, col = '#fff') => ell(g, hx, hy, 0.085, 0.085, col, INK, 0.034);
const sprite = (x, px, py, s, fn) => { x.save(); x.translate(px, py); x.scale(s, -s); fn(x); x.restore(); };   // a prop drawn in metres, y up, on the screen (for cards)
// who is speaking right now (the word indexes of the lines of Dave and Gio) -> how far the mouth is open
const SPEAK = { dave: [[13, 17], [52, 55]], gio: [[18, 19], [29, 30], [40, 41], [77, 79]] };
function talk(t, who_) { for (const [a, b] of SPEAK[who_]) for (let i = a; i <= b; i++) { const w = WORDS[i]; if (t >= w.s - 0.02 && t <= w.e + 0.02) return (who_ === 'dave' ? 0.12 : 0.25) + (who_ === 'dave' ? 0.22 : 0.6) * Math.abs(Math.sin((t - w.s) * 21 + i)); } return undefined; }
const sweat = (x, m, r, aw, h, t) => { for (let i = 0; i < 2; i++) { const u = (t * 0.9 + i / 2) % 1, p = pxr(m, r + 0.34 + i * 0.1, aw, h - u * 0.35), S = ppmR(m, r, aw); ell(x, p[0], p[1], 0.03 * S, 0.05 * S, '#8fd8ff', INK, 4); } };

// ---------------------------------------------------------------- the timer and the laugh meter
const timerVal = t => t < T_START ? 20 : t < T_END ? 20 * (1 - (t - T_START) / (T_END - T_START)) : t < T_RESET ? 0 : 20;
const LM_DAVE = [[0, 0], [11.7, 0], [12.7, 0.3], [16.7, 0.3], [17.7, 0.9], [25.9, 0.9], [26.05, 1]];
const LM_GIO = [[0, 0], [22.3, 0], [22.6, 1]];
const keyval = (t, K) => { let i = 0; while (i + 1 < K.length && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; return b ? lerp(a[1], b[1], ease((t - a[0]) / (b[0] - a[0]))) : a[1]; };
const gagN = t => t >= G3 - 0.06 ? 3 : t >= G2 - 0.06 ? 2 : t >= G1 - 0.06 ? 1 : 0;
// seven segment digits (from episode 015): the giant stopwatch window and the timer pill
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function d7(g, ch, x0, y0, w, h, on, off) {   // one seven-segment digit in the cell (x0, y0) .. (x0 + w, y0 + h), y up
  const t = w * 0.2;
  const seg = { a: [x0 + t * 0.7, x0 + w - t * 0.7, y0 + h - t / 2, 0], g: [x0 + t * 0.7, x0 + w - t * 0.7, y0 + h / 2, 0], d: [x0 + t * 0.7, x0 + w - t * 0.7, y0 + t / 2, 0], b: [x0 + w - t / 2, y0 + h / 2 + t * 0.4, y0 + h - t * 0.7, 1], c: [x0 + w - t / 2, y0 + t * 0.7, y0 + h / 2 - t * 0.4, 1], f: [x0 + t / 2, y0 + h / 2 + t * 0.4, y0 + h - t * 0.7, 1], e: [x0 + t / 2, y0 + t * 0.7, y0 + h / 2 - t * 0.4, 1] };
  const on_ = SEG[ch] || '';
  Object.keys(seg).forEach(k => {
    const s = seg[k], isOn = on_.indexOf(k) >= 0; g.fillStyle = isOn ? on : off;
    g.beginPath(); if (s[3] === 0) { const xa = s[0], xb = s[1], yc = s[2]; g.moveTo(xa, yc); g.lineTo(xa + t / 2, yc + t / 2); g.lineTo(xb - t / 2, yc + t / 2); g.lineTo(xb, yc); g.lineTo(xb - t / 2, yc - t / 2); g.lineTo(xa + t / 2, yc - t / 2); }
    else { const xc = s[0], ya = s[1], yb = s[2]; g.moveTo(xc, ya); g.lineTo(xc + t / 2, ya + t / 2); g.lineTo(xc + t / 2, yb - t / 2); g.lineTo(xc, yb); g.lineTo(xc - t / 2, yb - t / 2); g.lineTo(xc - t / 2, ya + t / 2); }
    g.closePath(); g.fill();
  });
}
function ledStr(g, str, cx, y0, cw, ch, on, off) {   // "20.00": centred at cx, y up
  const gap = cw * 0.2, dw = cw * 0.36; let tot = 0; for (const c of str) tot += c === '.' ? dw : cw + gap; tot -= gap;
  let xx = cx - tot / 2; for (const c of str) { if (c === '.') { ell(g, xx + dw * 0.35, y0 + cw * 0.14, cw * 0.11, cw * 0.11, on); xx += dw; } else { d7(g, c, xx, y0, cw, ch, on, off); xx += cw + gap; } }
}
const fmt = v => Math.max(0, v).toFixed(2).padStart(5, '0');

// ---------------------------------------------------------------- PROPS (metres, y up, origin = foot of the prop on the floor)
// the GIANT stopwatch: a red ring, ticks, a sweeping hand, an LED window; it stands on a chunky foot
function stopBig(g, val, t, o = {}) {
  rbox(g, -0.5, 0, 1.0, 0.14, 0.06, '#3a3650', INK, 0.035); rbox(g, -0.2, 0.1, 0.4, 0.22, 0.05, '#4d4868', INK, 0.03); rbox(g, -0.46, 0.09, 0.92, 0.03, 0.01, 'rgba(255,255,255,.18)');
  const cy = 1.0, R = 0.68;
  g.save(); g.translate(0, cy); g.rotate(-0.78); rbox(g, -0.08, R - 0.03, 0.16, 0.18, 0.03, '#ffd21f', INK, 0.035); g.restore();
  rbox(g, -0.09, cy + R - 0.03, 0.18, 0.2, 0.03, '#ffd21f', INK, 0.035); rbox(g, -0.17, cy + R + 0.16, 0.34, 0.09, 0.03, '#ffd21f', INK, 0.035);
  ell(g, 0, cy, R, R, '#d9303a', INK, 0.05); ell(g, 0, cy, R * 0.9, R * 0.9, '#f6f6fb', INK, 0.03); ell(g, -0.05, cy + 0.02, R * 0.8, R * 0.8, 'rgba(120,120,160,.08)');
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, l = i % 5 ? 0.05 : 0.11; line(g, [[Math.sin(a) * R * 0.86, cy + Math.cos(a) * R * 0.86], [Math.sin(a) * (R * 0.86 - l), cy + Math.cos(a) * (R * 0.86 - l)]], i % 5 ? '#7a7890' : INK, i % 5 ? 0.014 : 0.028); }
  const a = (1 - val / 20) * Math.PI * 2; line(g, [[-Math.sin(a) * 0.1, cy - Math.cos(a) * 0.1], [Math.sin(a) * R * 0.78, cy + Math.cos(a) * R * 0.78]], '#e63b3b', 0.04); ell(g, 0, cy, 0.05, 0.05, '#e63b3b', INK, 0.02);
  rbox(g, -0.43, cy - 0.5, 0.86, 0.36, 0.05, '#0e1018', INK, 0.035);
  const low = val < 5.5 && val > 0, blink = o.done && Math.sin(t * 26) > 0;
  ledStr(g, fmt(val), 0, cy - 0.46, 0.15, 0.28, blink ? '#ffffff' : low ? '#ff3b3b' : '#ff8a3c', 'rgba(255,100,60,0.13)');
  ell(g, -0.3, cy + 0.42, 0.16, 0.06, 'rgba(255,255,255,.55)', null, 0, 0.7);
}
// the bag of gags: a duffel with a ? patch; o.out = how many props stick out of it (1 banana, 2 cushion edge, 3 fish tail)
function bagProp(g, o = {}) {
  const out = o.out || 0;
  if (out >= 3) { path(g, [[0.12, 0.42], [0.3, 0.78], [0.42, 0.7], [0.3, 0.46]], '#4aa3ff', INK, 0.025); path(g, [[0.28, 0.74], [0.5, 0.86], [0.46, 0.66]], '#2f7fd6', INK, 0.02); }
  if (out >= 2) { ell(g, -0.05, 0.56, 0.2, 0.1, '#e8283c', INK, 0.028, 0.5); ell(g, -0.09, 0.6, 0.07, 0.025, 'rgba(255,255,255,.6)', null, 0, 0.5); }
  if (out >= 1) { g.save(); g.translate(-0.2, 0.5); g.rotate(-0.3); banana(g, false, 1.2); g.restore(); }
  rbox(g, -0.42, 0, 0.84, 0.5, 0.17, '#c9823a', INK, 0.04); rbox(g, -0.42, 0, 0.84, 0.11, 0.05, '#8d5a25', INK, 0.03);
  path(g, [[-0.42, 0.42], [0.42, 0.42], [0.36, 0.5], [-0.36, 0.5]], '#a8682a', INK, 0.03); line(g, [[-0.34, 0.47], [0.34, 0.47]], '#ffd21f', 0.03);
  line(g, [[-0.2, 0.49], [-0.12, 0.66], [0.12, 0.66], [0.2, 0.49]], INK, 0.05); line(g, [[-0.2, 0.49], [-0.12, 0.66], [0.12, 0.66], [0.2, 0.49]], '#8d5a25', 0.028);
  ell(g, 0, 0.24, 0.15, 0.15, '#fff3d6', INK, 0.03); gt(g, '?', 0, 0.245, 0.24, '#c62828');
  ell(g, -0.3, 0.38, 0.08, 0.03, 'rgba(255,255,255,.35)', null, 0, 0.4);
}
// a banana, 0.3 m long: crescent, brown tip and stem; peeled = two peel strips hang from the top
function banana(g, peeled, s = 1) {
  g.save(); g.scale(s, s);
  if (peeled) [[-0.09, -0.24, 0.3], [0.02, -0.28, -0.2]].forEach(([px, py, rr]) => { g.save(); g.translate(px, 0.02); g.rotate(rr); path(g, [[0, 0], [0.05, -0.1], [0.03, py], [-0.02, py + 0.04], [-0.05, -0.1]], '#ffd93b', INK, 0.02); g.restore(); });
  g.beginPath(); g.moveTo(-0.16, 0.02); g.quadraticCurveTo(0.0, -0.14, 0.17, 0.1); g.quadraticCurveTo(0.02, 0.0, -0.16, 0.02); g.closePath(); g.fillStyle = peeled ? '#fff1a8' : '#ffd93b'; g.fill(); g.lineWidth = 0.028; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.moveTo(-0.13, 0.0); g.quadraticCurveTo(0.0, -0.1, 0.13, 0.06); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.014; g.stroke();
  ell(g, 0.17, 0.105, 0.025, 0.02, '#6b4a1c', INK, 0.014); ell(g, -0.165, 0.02, 0.02, 0.018, '#6b4a1c', INK, 0.012);
  g.restore();
}
// the whoopee cushion: a round red rubber pillow with a seam, a shine and a small nozzle; sq 0..1 = how flat it is
function cushion(g, sq = 0) {
  const ry = lerp(0.1, 0.032, sq), rx = lerp(0.27, 0.32, sq);
  rbox(g, 0.2, ry * 0.3, 0.16, 0.05, 0.02, '#e8c79a', INK, 0.02);
  g.beginPath(); g.moveTo(-rx, ry); g.bezierCurveTo(-rx, ry * 2.2, rx, ry * 2.2, rx, ry); g.bezierCurveTo(rx, -0.0, -rx, -0.0, -rx, ry); g.closePath();
  const gr = g.createLinearGradient(0, ry * 2, 0, 0); gr.addColorStop(0, '#ff5567'); gr.addColorStop(1, '#c91b30'); g.fillStyle = gr; g.fill(); g.lineWidth = 0.03; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.moveTo(-rx * 0.82, ry * 1.05); g.quadraticCurveTo(0, ry * 1.55 + 0.02, rx * 0.82, ry * 1.05); g.strokeStyle = 'rgba(120,10,30,.55)'; g.lineWidth = 0.014; g.stroke();
  ell(g, -rx * 0.35, ry * 1.5, rx * 0.3, ry * 0.2, 'rgba(255,255,255,.55)', null, 0, 0.1);
}
function fishProp(g) {
  ell(g, 0, 0.09, 0.2, 0.09, '#4aa3ff', INK, 0.025); path(g, [[0.17, 0.09], [0.32, 0.2], [0.32, -0.02]], '#2f7fd6', INK, 0.022); ell(g, -0.1, 0.12, 0.022, 0.022, '#fff', INK, 0.012); ell(g, -0.105, 0.12, 0.01, 0.01, INK);
  line(g, [[-0.15, 0.05], [-0.13, 0.13]], 'rgba(255,255,255,.5)', 0.014); path(g, [[-0.02, 0.17], [0.05, 0.27], [0.08, 0.16]], '#2f7fd6', INK, 0.02);
}
function capProp(g, s = 1) {   // Dave's teal cap on its own (same shape as the hat)
  g.save(); g.scale(s, s); g.beginPath(); g.moveTo(-0.39, 0.0); g.bezierCurveTo(-0.34, 0.36, 0.34, 0.36, 0.39, 0.0); g.quadraticCurveTo(0, 0.09, -0.39, 0.0); g.fillStyle = '#16b8b0'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.04; g.stroke();
  path(g, [[0.33, 0.03], [0.6, -0.01], [0.58, -0.07], [0.34, -0.02]], '#16b8b0', INK, 0.034); ell(g, 0, 0.28, 0.04, 0.026, '#fff', INK, 0.02); g.restore();
}
// the seagull (0.5 m long, faces right when dir = 1): flap = wing phase while it flies, undefined = standing on its feet; cap = wears Dave's cap
function gull(g, o = {}) {
  g.save(); g.scale(o.dir || 1, 1);
  const fly = o.flap !== undefined, fl = fly ? Math.sin(o.flap) : 0, by = fly ? 0.0 : 0.27;
  if (fly) { line(g, [[-0.02, by - 0.1], [-0.04, by - 0.2]], '#f59a23', 0.025); line(g, [[0.05, by - 0.1], [0.08, by - 0.19]], '#f59a23', 0.025); }
  else { [[-0.04, 0.0], [0.08, 0.0]].forEach(([lx]) => { line(g, [[lx, by - 0.1], [lx, 0.02]], '#f59a23', 0.03); ell(g, lx + 0.03, 0.015, 0.06, 0.02, '#f59a23', INK, 0.014); }); }
  const wing = (col, k) => { const tx = -0.08 - 0.2 * Math.abs(fl) * k, ty = by + 0.08 + 0.62 * fl * k; g.beginPath(); g.moveTo(0.13, by + 0.08); g.quadraticCurveTo(0.24, by + 0.08 + 0.38 * fl * k, tx, ty); g.quadraticCurveTo(-0.22, by + 0.08 + 0.22 * fl * k, -0.18, by + 0.05); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 0.026; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); };
  path(g, [[-0.26, by + 0.02], [-0.5, by + 0.0], [-0.5, by + 0.1], [-0.27, by + 0.1]], '#e7eaf1', INK, 0.026);
  if (fly) wing('#c6ccd9', 0.8);
  ell(g, 0, by, 0.3, 0.17, '#fff', INK, 0.03); ell(g, -0.05, by - 0.06, 0.2, 0.07, 'rgba(120,130,170,.18)');
  if (fly) wing('#dfe3ec', 1); else { ell(g, -0.07, by - 0.01, 0.22, 0.095, '#b3bbcc', INK, 0.024, 0.12); path(g, [[-0.22, by - 0.05], [-0.33, by - 0.09], [-0.22, by - 0.01]], '#4a4f63', INK, 0.014); }
  ell(g, 0.26, by + 0.13, 0.11, 0.1, '#fff', INK, 0.03);
  path(g, [[0.35, by + 0.15], [0.56, by + 0.1], [0.35, by + 0.08]], '#ffb81f', INK, 0.022); ell(g, 0.47, by + 0.095, 0.014, 0.014, '#e63b3b');
  ell(g, 0.3, by + 0.16, 0.02, 0.02, '#fff'); ell(g, 0.305, by + 0.16, 0.012, 0.012, INK); line(g, [[0.26, by + 0.2], [0.34, by + 0.18]], INK, 0.02);
  if (o.cap) { g.save(); g.translate(0.25, by + 0.2); g.rotate(-0.15); capProp(g, 0.34); g.restore(); }
  g.restore();
}
// the bench: a 3D set of planks, long side along the shot's r axis; pass 'back' = far legs, backrest, seat; 'front' = the near legs
const BL = 0.95, BD = 0.24, BH = 0.47;
function bench(x, m, r, aw, pass) {
  const c = m.c, P = (a, b, h) => rel(m, r + a, aw + b, h), wood = '#b87a3e', dark = '#8a5528', metal = '#3a3b48';
  if (pass === 'back') {
    [-BL + 0.12, BL - 0.12].forEach(a => { poly(x, c, [P(a - 0.04, BD - 0.05, 0), P(a + 0.04, BD - 0.05, 0), P(a + 0.04, BD - 0.05, BH), P(a - 0.04, BD - 0.05, BH)], metal, INK, 0.02); });
    [[0.56, 0.7], [0.74, 0.88]].forEach(([h0, h1]) => poly(x, c, [P(-BL, BD, h0), P(BL, BD, h0), P(BL, BD, h1), P(-BL, BD, h1)], wood, INK, 0.022));
    [-BL + 0.12, BL - 0.12].forEach(a => poly(x, c, [P(a - 0.04, BD, BH), P(a + 0.04, BD, BH), P(a + 0.04, BD, 0.9), P(a - 0.04, BD, 0.9)], metal, INK, 0.02));
    poly(x, c, [P(-BL, -BD, BH), P(BL, -BD, BH), P(BL, BD, BH), P(-BL, BD, BH)], '#c98a4a', INK, 0.024);     // seat top
    poly(x, c, [P(-BL, -BD, BH - 0.07), P(BL, -BD, BH - 0.07), P(BL, -BD, BH), P(-BL, -BD, BH)], dark, INK, 0.024);    // seat front edge
    for (let i = 1; i < 4; i++) { const b = -BD + i * BD * 0.5; gline(x, c, [P(-BL, b, BH + 0.003), P(BL, b, BH + 0.003)], 'rgba(90,50,20,.5)', 0.012); }
  } else {
    [-BL + 0.12, BL - 0.12].forEach(a => { poly(x, c, [P(a - 0.04, -BD + 0.05, 0), P(a + 0.04, -BD + 0.05, 0), P(a + 0.04, -BD + 0.05, BH - 0.07), P(a - 0.04, -BD + 0.05, BH - 0.07)], metal, INK, 0.02); });
  }
}
// peel on the floor: three petals around a brown stem
function peelFloor(x, m, r, aw, k = 1) {
  if (k <= 0) return; blob(x, m, r, aw, 0, 0.3 * k, 0.25);
  [0.4, 2.5, 4.4].forEach((a, i) => { const L = 0.36 * k, w = 0.13 * k, ca = Math.cos(a), sa = Math.sin(a), P = (l, s) => rel(m, r + ca * l - sa * s, aw + (sa * l + ca * s) * 0.7, 0.012);
    poly(x, m.c, [P(0, 0), P(L * 0.35, w), P(L, w * 0.3), P(L * 1.05, -w * 0.2), P(L * 0.4, -w)], i === 0 ? '#ffd93b' : '#f5c92a', INK, 0.02); poly(x, m.c, [P(0.02, 0), P(L * 0.5, w * 0.3), P(L * 0.9, 0)], null, 'rgba(255,255,255,.5)', 0.012); });
  const c0 = pxr(m, r, aw, 0.02), S = ppmR(m, r, aw); ell(x, c0[0], c0[1], 0.03 * S, 0.02 * S, '#6b4a1c', INK, 3);
}
// the puff of air: cream clouds that grow and fade, a few lines shoot out (no words)
function puff(x, px, py, u, S = 1) {
  if (u <= 0 || u >= 1) return; const e = easeOut(u), al = (1 - u) * 0.95;
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.4, d = (40 + e * 110) * S, r = (34 + e * 50 + rnd(i) * 20) * S; x.fillStyle = `rgba(255,246,228,${al})`; x.beginPath(); x.arc(px + Math.cos(a) * d * 1.1, py + Math.sin(a) * d * 0.55 - e * 40 * S, r, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = `rgba(23,18,25,${al * 0.6})`; x.stroke(); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.2; line(x, [[px + Math.cos(a) * (120 + e * 60) * S, py + Math.sin(a) * (70 + e * 30) * S], [px + Math.cos(a) * (170 + e * 90) * S, py + Math.sin(a) * (100 + e * 50) * S]], `rgba(255,255,255,${al})`, 9 * S); }
}
function tears(x, px, py, t, S = 1, n = 6) { for (let i = 0; i < n; i++) { const k = (t * 2.4 + i / n) % 1, s = i % 2 ? 1 : -1, qx = px + s * (120 + k * 150 + rnd(i) * 30) * S, qy = py - 60 * S + k * 140 * S + Math.sin(k * 3) * 30; ell(x, qx, qy, 11 * S, 17 * S, `rgba(143,216,255,${1 - k})`, `rgba(23,18,25,${1 - k})`, 3); } }
function lines3(x, a, b, r, a0, k) { for (let i = -1; i < 2; i++) { const q = a0 + i * 0.5; line(x, [[a + Math.cos(q) * r, b + Math.sin(q) * r], [a + Math.cos(q) * (r + 46 * k), b + Math.sin(q) * (r + 46 * k)]], '#fff', 11); } }
function dust(x, cx, cy, u, n = 9, w = 420, col = '238,226,206') { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = rnd(i + 2) * 2 - 1, r = 40 + rnd(i) * 46 + u * 70; const px0 = cx + a * w * (0.5 + 0.7 * u), py0 = cy - rnd(i + 7) * 60 - u * 70, R = r * 1.5, al = Math.min(1, u * 6) * (1 - u), g = x.createRadialGradient(px0, py0, 0, px0, py0, R); g.addColorStop(0, `rgba(${col},${0.8 * al})`); g.addColorStop(0.55, `rgba(${col},${0.5 * al})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px0, py0, R, 0, 7); x.fill(); } }
function confetti(x, u, n = 46) { if (u < 0) return; const cols = ['#ff5a5a', '#ffd34d', '#4ff0e0', '#b49cff', '#7dffa0']; for (let i = 0; i < n; i++) { const v = u + rnd(i + 11) * 0.9, a = 60 + rnd(i) * 860 + Math.sin(v * 2.4 + i) * 40, b = -260 + v * (330 + rnd(i + 3) * 190) + rnd(i + 5) * 900; if (b > 1400 || (a > 200 && a < 800 && b > 600 && b < 1300)) continue; x.save(); x.translate(a, b); x.rotate(v * 2.5 + i); x.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(v * 4 + i))); x.fillStyle = cols[i % 5]; x.beginPath(); x.roundRect(-15, -9, 30, 18, 4); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(23,18,25,.55)'; x.stroke(); x.restore(); } }

// ---------------------------------------------------------------- UI: one tidy card style, x 60..930, above the faces and the bottom overlay
function panel(x, w, h, col, k, cx = 495, cy = 400) { const sc = 0.85 + 0.15 * easeOut(k); x.translate(cx, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 1.6); x.fillStyle = 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 46); x.fill(); x.lineWidth = 11; x.strokeStyle = col; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; }
function chipGag(x, n, k) {   // GAG n/3 (top left)
  if (k <= 0) return; x.save(); x.translate(250, 190); x.scale(0.9 + 0.1 * back(k), 0.9 + 0.1 * back(k)); x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-190, -50, 380, 100, 30); x.fill(); x.lineWidth = 8; x.strokeStyle = n === 3 ? BAD : KEYS; x.stroke();
  ell(x, -125, 0, 34, 34, KEYS, INK, 6); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = '700 44px P'; x.fillText(String(n), -125, 3); x.fillStyle = '#fff'; x.font = '700 52px P'; x.fillText('GAG ' + n + '/3', 38, 3, 240); x.restore(); x.textBaseline = 'alphabetic';
}
function timerPill(x, val, t, k) {   // the live timer (top right), LED digits; red in the last 5 seconds
  if (k <= 0) return; const low = val < 5.5, done = val <= 0.005; x.save(); x.translate(745, 190); x.scale(0.9 + 0.1 * back(k), 0.9 + 0.1 * back(k));
  x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-190, -50, 380, 100, 30); x.fill(); x.lineWidth = 8; x.strokeStyle = done ? OK : low ? BAD : CYAN; x.stroke();
  ell(x, -140, 2, 28, 28, '#f6f6fb', INK, 5); line(x, [[-140, 2], [-140, -16]], '#e63b3b', 5); line(x, [[-140, 2], [-128, 8]], INK, 5); rbox(x, -148, -36, 16, 9, 3, '#ffd21f', INK, 3);
  x.restore();
  x.save(); x.translate(745 + 35, 190 + 37); x.scale(1, -1); ledStr(x, fmt(val), 0, 0, 46, 74, done && Math.sin(t * 22) > 0 ? '#fff' : low ? '#ff3b3b' : '#ff8a3c', 'rgba(255,100,60,0.14)'); x.restore();
}
function faceIcon(x, px, py, r, v, col) {   // a little face that strains as the meter fills
  ell(x, px, py, r, r, '#f6f2fa', INK, 5); ell(x, px, py, r, r, 'rgba(0,0,0,0)', col, 4);
  const sq = v > 0.6; if (sq) { line(x, [[px - r * 0.5, py - r * 0.05], [px - r * 0.25, py - r * 0.3], [px - r * 0.05, py - r * 0.05]], INK, 5); line(x, [[px + r * 0.05, py - r * 0.05], [px + r * 0.25, py - r * 0.3], [px + r * 0.5, py - r * 0.05]], INK, 5); }
  else { ell(x, px - r * 0.33, py - r * 0.15, r * 0.11, r * 0.15, INK); ell(x, px + r * 0.33, py - r * 0.15, r * 0.11, r * 0.15, INK); }
  if (v < 0.25) line(x, [[px - r * 0.3, py + r * 0.4], [px + r * 0.3, py + r * 0.4]], INK, 5); else if (v < 0.6) line(x, [[px - r * 0.3, py + r * 0.42], [px, py + r * 0.3], [px + r * 0.3, py + r * 0.42]], INK, 5); else { x.beginPath(); x.ellipse(px, py + r * 0.4, r * (0.3 + v * 0.15), r * (0.1 + v * 0.3), 0, 0, 7); x.fillStyle = '#4a0f1c'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); }
  if (v > 0.85) { ell(x, px - r * 0.95, py + r * 0.1, 6, 10, '#7fd4ff'); ell(x, px + r * 0.95, py + r * 0.1, 6, 10, '#7fd4ff'); }
}
function meterCard(x, t, k) {   // LAUGH METER: DAVE and GIO bars (second row)
  if (k <= 0) return; const vd = keyval(t, LM_DAVE), vg = keyval(t, LM_GIO); x.save(); x.translate(495, 318); x.scale(0.92 + 0.08 * back(k), 0.92 + 0.08 * back(k)); x.globalAlpha = clamp(k * 1.5);
  x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-435, -62, 870, 124, 34); x.fill(); x.lineWidth = 8; x.strokeStyle = '#ff6fa5'; x.stroke();
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#ffc2d9'; x.font = '700 30px P'; x.fillText('LAUGH METER', -380, -42);
  [[-395, vd, C_DAVE, 'DAVE'], [30, vg, C_GIO, 'GIO']].forEach(([ox, v, col, nm]) => {
    faceIcon(x, ox + 38, 14, 34, v, col); x.fillStyle = col; x.font = '700 32px P'; x.textAlign = 'left'; x.fillText(nm, ox + 88, -12, 150);
    x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.roundRect(ox + 88, 6, 232, 30, 15); x.fill();
    const fw = 232 * v; if (fw > 3) { const gr = x.createLinearGradient(ox + 88, 0, ox + 320, 0); gr.addColorStop(0, '#7dff9a'); gr.addColorStop(0.55, '#ffd21f'); gr.addColorStop(1, '#ff4d5e'); x.save(); x.beginPath(); x.roundRect(ox + 88, 6, fw, 30, 15); x.clip(); x.fillStyle = gr; x.fillRect(ox + 88, 6, 232, 30); x.restore(); }
    x.lineWidth = 4; x.strokeStyle = INK; x.beginPath(); x.roundRect(ox + 88, 6, 232, 30, 15); x.stroke();
    x.fillStyle = '#fff'; x.font = '700 34px P'; x.textAlign = 'left'; x.fillText(Math.round(v * 100) + '%', ox + 330, 22, 90);
  });
  x.restore(); x.textBaseline = 'alphabetic';
}
function hud(x, t, o) {
  if (window.THUMB_TITLE) return;   // the cover has its own big word where the chips sit
  const loop = t >= at(77) - 0.06;
  if (o.hide) return;
  if (t < T_ASK - 0.05 || loop) {
    const n = loop ? 0 : gagN(t), t0 = [0, G1, G2, G3][n] - 0.06, big = o.big;
    if (!big) chipGag(x, n, n ? pop(t, t0, 0.25) : 1);
    if (!loop && t >= T_START && t < T_ASK - 0.05) timerPill(x, timerVal(t), t, pop(t, T_START, 0.25));
    if (!loop && !big && t >= G1 - 0.06 && t < T_ASK - 0.05) meterCard(x, t, pop(t, G1 - 0.06, 0.3));
  }
}
function marker(x, n, t, t0) {   // the big GAG n/3 card (012 style), 1.1 s
  const u = t - t0; if (u < 0 || u > 1.1) return; const k = back(u / 0.25) * (u > 0.96 ? 1 - ease((u - 0.96) / 0.14) : 1); if (k <= 0) return;
  x.save(); x.translate(495, 470); x.scale(k, k); x.fillStyle = 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-430, -140, 860, 280, 50); x.fill(); x.lineWidth = 13; x.strokeStyle = n === 3 ? BAD : KEYS; x.stroke();
  ell(x, -290, 0, 92, 92, KEYS, INK, 11); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = '700 120px P'; x.fillText(String(n), -290, 8);
  x.fillStyle = '#fff'; x.font = '700 124px P'; x.fillText('GAG ' + n + '/3', 95, 2, 560); x.restore(); x.textBaseline = 'alphabetic';
}
function titleCard(x, t, a) {   // TRY NOT / TO LAUGH on frame 0 (the cover) and back again in the last 0.4 s; in the foreground, above the faces
  if (window.THUMB_TITLE) return; if (a <= 0) return; x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  [['TRY NOT', 385, '#ffe04d'], ['TO LAUGH', 545, '#fff']].forEach(([s, y, col]) => { x.font = '700 168px P'; const w = x.measureText(s).width; if (w > 940) x.font = `700 ${Math.floor(168 * 940 / w)}px P`; x.lineWidth = 34; x.strokeStyle = '#000'; x.strokeText(s, 540, y); x.fillStyle = col; x.fillText(s, 540, y); });
  x.restore();
}
function askCard(x, n, lines, t, t0, cy, col) {
  if (t < t0) return; const e = easeOut((t - t0) / 0.32), h = lines.length > 1 ? 250 : 170; x.save(); x.globalAlpha = clamp((t - t0) / 0.12); panel(x, 860, h, col, 1, 495, cy - (1 - e) * 120); x.globalAlpha = clamp((t - t0) / 0.15);
  ell(x, -345, 0, 62, 62, col, INK, 8); x.fillStyle = INK; x.font = '700 84px P'; x.fillText(String(n), -345, 6); x.fillStyle = '#fff'; x.font = '700 62px P'; lines.forEach((s, i) => x.fillText(s, 60, (i - (lines.length - 1) / 2) * 74 + 4, 650)); x.restore();
}
function pickCard(x, t, t0, cy) {   // ask 1: TYPE 1, 2 OR 3 with the three gags as tiles that light up on the numbers
  if (t < t0) return; const e = easeOut((t - t0) / 0.32); x.save(); x.globalAlpha = clamp((t - t0) / 0.12); panel(x, 860, 400, CYAN, 1, 495, cy - (1 - e) * 120);
  ell(x, -345, -125, 52, 52, CYAN, INK, 8); x.fillStyle = INK; x.font = '700 70px P'; x.fillText('1', -345, -120); x.fillStyle = '#fff'; x.font = '700 60px P'; x.fillText('TYPE 1, 2 OR 3', 40, -125, 600);
  const TS = [at(61), at(62), at(64)];
  [['gull', -270], ['banana', 0], ['cush', 270]].forEach(([ic, cx], i) => {
    const on = pop(t, TS[i] - 0.05, 0.2), sc = 1 + 0.12 * back(on) - (t > TS[i] + 0.55 ? 0.08 : 0); x.save(); x.translate(cx, 50); x.scale(sc, sc);
    x.fillStyle = on > 0.3 ? 'rgba(255,210,31,.95)' : 'rgba(255,255,255,.14)'; x.beginPath(); x.roundRect(-115, -105, 230, 215, 30); x.fill(); x.lineWidth = 6; x.strokeStyle = on > 0.3 ? INK : 'rgba(255,255,255,.4)'; x.stroke();
    if (ic === 'gull') sprite(x, 0, 62, 180, g => { g.translate(-0.06, 0); gull(g, { cap: true, dir: 1 }); }); if (ic === 'banana') sprite(x, 0, 55, 330, g => banana(g, true, 1)); if (ic === 'cush') sprite(x, -6, 58, 300, g => cushion(g, 0));
    ell(x, -80, -70, 30, 30, on > 0.3 ? INK : '#fff', INK, 4); x.fillStyle = on > 0.3 ? '#fff' : INK; x.font = '700 40px P'; x.fillText(String(i + 1), -80, -66); x.restore();
  });
  x.restore();
}
function typedBox(x, typed, k, t, cy) {   // a comment box with the answer being typed
  if (k <= 0) return; x.save(); const sc = 0.85 + 0.15 * easeOut(k); x.translate(495, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 1.6);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-420, -120, 840, 240, 44); x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; ell(x, -320, 0, 62, 62, '#7b5cf0', INK, 8); x.fillStyle = '#fff'; x.font = '700 66px P'; x.fillText('?', -320, 5);
  x.textAlign = 'left'; x.fillStyle = '#7a7590'; x.font = '700 42px P'; x.fillText('WHICH GAG BREAKS YOU?', -230, -52, 620); x.fillStyle = typed ? INK : '#aaa6b8'; x.font = '700 80px P'; const s = typed || '1, 2 or 3'; x.fillText(s, -230, 40, 600);
  const w = typed ? Math.min(600, x.measureText(typed).width) : 0; if (Math.sin(t * 8) > -0.2) { x.fillStyle = '#2f6fe0'; x.fillRect(-224 + w, 0, 8, 80); } x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}
function subCard(x, t, t0, cy) {   // ask 2: a red SUBSCRIBE button that gets pressed
  if (t < t0) return; const e = easeOut((t - t0) / 0.32), pr = t > t0 + 0.4 && t < t0 + 0.6 ? 0.94 : 1; x.save(); x.globalAlpha = clamp((t - t0) / 0.12); panel(x, 860, 200, '#ff6b6b', 1, 495, cy - (1 - e) * 120);
  ell(x, -345, 0, 62, 62, '#ff6b6b', INK, 8); x.fillStyle = INK; x.font = '700 84px P'; x.fillText('2', -345, 6);
  x.save(); x.translate(60, 0); x.scale(pr, pr); x.fillStyle = t > t0 + 0.5 ? '#3a3650' : '#e62b2b'; x.beginPath(); x.roundRect(-270, -62, 540, 124, 62); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#fff'; x.font = '700 62px P'; x.fillText(t > t0 + 0.5 ? 'SUBSCRIBED' : 'SUBSCRIBE', 20, 4, 430);
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-235, -26); x.lineTo(-235, 26); x.lineTo(-195, 0); x.closePath(); x.fill(); x.restore(); x.restore();
}
function sendCard(x, t, t0, cy) {   // ask 3: SEND TO YOUR LAUGHING FRIEND with a flying arrow
  if (t < t0) return; const e = easeOut((t - t0) / 0.32); x.save(); x.globalAlpha = clamp((t - t0) / 0.12); panel(x, 860, 250, OK, 1, 495, cy - (1 - e) * 120);
  ell(x, -345, 0, 62, 62, OK, INK, 8); x.fillStyle = INK; x.font = '700 84px P'; x.fillText('3', -345, 6); x.fillStyle = '#fff'; x.font = '700 58px P'; x.fillText('SEND TO YOUR', 55, -40, 640); x.fillText('LAUGHING FRIEND', 55, 30, 640);
  const u = (t - t0 - 0.2) % 1.1; if (u > 0) { x.globalAlpha = 1 - u / 1.1; x.translate(300 + u * 90, 90 - u * 20); x.rotate(-0.35); path(x, [[0, 0], [-34, -18], [-22, 0], [-34, 18]], OK, INK, 4); } x.restore();
}
function winCard(x, t, t0) {   // YOU WIN! slams in with a shake and stays
  const u = t - t0; if (u < 0) return; const k = back(u / 0.3); x.save(); x.translate(495 + (u < 0.4 ? Math.sin(u * 90) * 12 * (1 - u / 0.4) : 0), 470); x.scale(k, k); x.rotate(-0.04);
  x.fillStyle = '#12c46a'; x.beginPath(); x.roundRect(-430, -150, 860, 300, 56); x.fill(); x.lineWidth = 14; x.strokeStyle = '#fff'; x.stroke(); x.lineWidth = 7; x.strokeStyle = INK; x.beginPath(); x.roundRect(-448, -168, 896, 336, 64); x.stroke();
  star(x, -330, -4, 70, KEYS, INK, 8, u * 1.2); star(x, 330, -4, 70, KEYS, INK, 8, -u * 1.2);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 150px P'; x.lineJoin = 'round'; x.lineWidth = 26; x.strokeStyle = INK; x.strokeText('YOU WIN!', 0, 8, 640); x.fillStyle = '#fff'; x.fillText('YOU WIN!', 0, 8, 640); x.restore(); x.textBaseline = 'alphabetic';
}

// ---------------------------------------------------------------- the shot wrapper: plate (never blended) + background extras + fg, shaken together
const SH = (name, from, f, o = {}) => ({ from, name, capY: o.capY || 1340, draw(t, lt, k) {
  const m = snap(name, k), sk = o.shake ? o.shake(t) : [0, 0]; this.capY = name === 'hook' && t < 0.05 ? 9999 : name === 'loop' && t > DUR - 0.05 ? 9999 : (o.capY || 1340);
  return { c: m.c, bg: x => { window.PLATE_F = 0; x.save(); if (sk[0] || sk[1]) { x.translate(540 + sk[0], 960 + sk[1]); x.scale(1.05, 1.05); x.translate(-540, -960); } mvPlate(x, m); if (o.bgf) o.bgf(x, m, t, lt, k); x.restore(); },
    fg: x => { x.save(); x.translate(sk[0], sk[1]); f(x, m, t, lt, k); x.restore(); if (o.front) { x.save(); x.translate(sk[0], sk[1]); o.front(x, m, t, lt, k); x.restore(); } hud(x, t, { big: o.big && t < o.big + 1.1, hide: o.hide });
      if (o.cards) o.cards(x, t, lt); if (o.title !== undefined) titleCard(x, t, o.title(t)); } };
} });
const shotColors = []; const paint = (a, b, c) => { for (let i = a; i <= b; i++) shotColors.push([i, c]); };
paint(13, 17, C_DAVE); paint(52, 59, C_DAVE); [18, 19, 29, 30, 40, 41, 77, 78, 79].forEach(i => shotColors.push([i, C_GIO])); [61, 62, 64].forEach(i => shotColors.push([i, KEYS]));

// ---------------------------------------------------------------- shared scenes
const dv = (x, m, r, aw, t, o = {}, y = 0) => (o.bald ? daveBald : dave)(x, m, r, aw, Object.assign({ arms: IDLE, mood: 'stare', look: [0, 0], tilt: calm(t) * 0.5, talk: talk(t, 'dave') }, o), y);
const gv = (x, m, r, aw, t, o = {}, y = 0) => gio(x, m, r, aw, Object.assign({ arms: IDLE, mood: 'smug', look: [0, 0], tilt: calm(t), talk: talk(t, 'gio') }, o), y);
const lying = (t, k = 1) => ({ rot: 1.45 + Math.sin(t * 19) * 0.07 * k });   // rolling on the floor (pivot is the waist: lower it by y = -0.72)
function hookScene(x, m, t, o = {}) {   // the bet: Dave frozen next to the giant stopwatch, Gio behind him with the bag (hook, loop, dstern)
  gv(x, m, -0.98, 0.95, t, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.0, 0.62, 1.3]], look: [0.4, 0.1], tilt: 0.07 + calm(t), talk: o.gtalk, mood: 'smug' });
  blob(x, m, -1.16, 0.2, 0, 0.55, 0.3); bbr(x, m, -1.16, 0.2, 0, g => bagProp(g, { out: 3 }));
  dv(x, m, -0.12, 0, t, { talk: o.dtalk });
  blob(x, m, 0.86, -0.5, 0, 0.58, 0.35); bbr(x, m, 0.86, -0.5, 0, g => { g.scale(0.85, 0.85); stopBig(g, o.tv === undefined ? 20 : o.tv, t); });
}
function twitchAmt(t) { let f = 0; [16.92, 17.24, 17.5, 17.7, 17.86, 18.0, 18.13, 18.25].forEach(p => { f = Math.max(f, 1 - Math.abs(t - p) / 0.06); }); return clamp(f); }
function twitchEye(g, f) {   // Dave's left eye (screen left) snaps half shut: skin-coloured lid, a thick lid line, little shake marks
  if (f <= 0.02) return; const ex = -0.155, ey = 1.595;
  g.save(); g.beginPath(); g.ellipse(ex, ey, 0.105, 0.115, 0, 0, 7); g.clip(); ell(g, ex, ey + 0.16 - 0.16 * f, 0.15, 0.15, '#ece8f0'); g.restore();
  line(g, [[ex - 0.1, ey + 0.08 - 0.08 * f], [ex, ey + 0.0 - 0.1 * f + 0.09], [ex + 0.1, ey + 0.08 - 0.08 * f]], INK, 0.042);
  for (let i = 0; i < 3; i++) line(g, [[ex - 0.17 - i * 0.05, ey + 0.13 - i * 0.07], [ex - 0.24 - i * 0.06, ey + 0.16 - i * 0.09]], INK, 0.024);
}

// gag 1: the seagull. It swoops in from the top right, grabs the cap off Dave's head (10.30) and leaves with it
const GL = { a: 9.7, grab: 10.3, gone: 11.35 };
function gullPos(t) {   // (r, aw, h) of the flying gull in shot g1s
  if (t < GL.grab) { const u = clamp((t - GL.a) / (GL.grab - GL.a)), e = Math.pow(u, 1.5); return [lerp(2.9, 0.05, e), lerp(-0.7, -0.12, e), lerp(3.4, 2.4, e)]; }
  const u = clamp((t - GL.grab) / (GL.gone - GL.grab)), e = u * u * (3 - 2 * u); return [lerp(0.05, -2.5, e), lerp(-0.12, 0.6, e), lerp(2.4, 2.75, e)];
}
// gag 2: Gio eats a banana, throws the peel over his shoulder (14.82), steps back onto it (15.2 -> 15.55) and slips: flip in the air, lands on his back with a bonk (16.40)
const SLIP = { toss: 14.82, land: 15.2, slip: 15.55, down: 16.4 };
const PEEL = [0.1, 0.95];
function slipGio(x, m, t) {
  const stepU = clamp((t - SLIP.land) / 0.33), aw = lerp(0.1, PEEL[1], ease(stepU)), u = clamp((t - SLIP.slip) / (SLIP.down - SLIP.slip));
  const flip = u > 0, yy = flip ? 1.25 * Math.pow(Math.sin(Math.PI * u), 0.8) - 0.74 * ease((u - 0.55) / 0.45) : 0, rot = flip ? 2.5 * Math.PI * ease(u) : 0;
  const mood = t < SLIP.slip ? 'smug' : t < SLIP.down ? 'shock' : 'dizzy', eat = t < SLIP.toss;
  const arms = eat ? [[-0.36, 0.88, -0.38, 0.62], [0.36, 1.15, 0.2, 1.38]] : flip && u < 0.9 ? [[-0.5, 1.4, -0.6, 1.75], [0.5, 1.4, 0.6, 1.75]] : [[-0.36, 0.88, -0.38, 0.62], [0.42, 1.0, 0.5, 0.75]];
  if (t >= SLIP.land) peelFloor(x, m, PEEL[0], PEEL[1], pop(t, SLIP.land, 0.15));
  if (flip && u >= 1) blob(x, m, 0.1, aw, 0, 0.7, 0.3);
  gv(x, m, 0.1, aw, t, { arms, mood, look: [0.2, 0.2], rot, walk: stepU > 0 && stepU < 1 ? t * 16 : undefined, tilt: calm(t), talk: talk(t, 'gio'), crouch: 0,
    hold: (g) => { if (eat) { g.save(); g.translate(0.2, 1.42); g.rotate(-0.9); banana(g, true, 1.1); g.restore(); } } }, yy);
  if (t > SLIP.toss && t < SLIP.land) { const u2 = (t - SLIP.toss) / (SLIP.land - SLIP.toss), h = lerp(1.4, 0.05, u2) + 0.9 * Math.sin(u2 * Math.PI); bbr(x, m, lerp(0.35, PEEL[0], u2), lerp(0.1, PEEL[1], u2), h, g => { g.rotate(u2 * 9); banana(g, true, 0.9); }); }
  if (flip && u > 0.95) { const p = pxr(m, 0.1, aw, 1.4); dizzyStars(x, p[0], p[1] - 40, 120, t); }
}
// gag 3: the bench, the cushion on it, Gio sits on it (21.24) and the puff
const SITT = 21.24;
function benchScene(x, m, t, o = {}) {
  const BR = 0.35, BAW = 0.62, sq = t < SITT ? 0 : clamp(1 - (t - SITT - 0.5) / 0.4) * 1, s0 = clamp((t - SITT) / 0.08);
  bench(x, m, BR, BAW, 'back');
  blob(x, m, BR, BAW, 0, 1.0, 0.22);
  bbr(x, m, BR, BAW - 0.02, BH + 0.005, g => cushion(g, t < SITT ? 0 : Math.max(sq, 0.9 * s0 * (t < SITT + 0.5 ? 1 : 0))));
  if (o.dave !== false) dv(x, m, -0.95, 0.35, t, { look: [seq(t, [[0, 0], [SITT + 0.2, 0.7]]), 0], mood: t > SITT + 0.5 ? 'worried' : 'stare', arms: [[-0.3, 0.95, 0.15, 0.85], [0.3, 0.95, -0.12, 0.85]] });
  const wx = lerp(1.35, BR, ease((t - 20.84) / 0.34)), sit = pop(t, SITT - 0.12, 0.16);
  gv(x, m, wx, BAW, t, { mood: seq(t, [[0, 'smug'], [SITT, 'shock'], [SITT + 0.55, 'happy'], [22.05, 'laugh']]), crouch: 0.17 * sit, walk: t < 21.18 ? t * 13 : undefined, look: [-0.3, 0.1], tilt: calm(t) + (t > SITT + 0.5 ? Math.sin(t * 25) * 0.03 : 0) }, 0.0);
  bench(x, m, BR, BAW, 'front');
  if (t > SITT) { const p = pxr(m, BR, BAW - 0.1, BH + 0.08); puff(x, p[0], p[1], (t - SITT - 0.02) / 0.75, ppmR(m, BR, BAW) / 420); }
}

// ---------------------------------------------------------------- THE EPISODE
const dT = t => clamp((2.75 - t) / 0.25);
const eT = t => clamp((t - (DUR - 0.45)) / 0.3);
episode({
  tail: 0.7,
  title: 'TRY NOT\nTO LAUGH', titleEnd: 0,
  maxWords: 2,
  maxChars: 14,
  noCutFlash: true,
  text: TEXT,
  colors: shotColors,
  shots: [
    // ===== A the bet: frame 0 = Dave stern at 20.00, Gio with the bag, the title in front =====
    SH('hook', 0, (x, m, t) => hookScene(x, m, t), { title: dT, capY: 1400 }),
    SH('dclose', 7, (x, m, t) => { dv(x, m, 0, 0, t, { look: [seq(t, [[0, 0], [2.3, 0.7], [2.7, -0.4], [3.1, 0]]), 0] }); sweat(x, m, 0, 0, 1.56, t); }, { title: dT, capY: 1400 }),
    SH('gbag', 9, (x, m, t) => {
      const L = [[3.72, 0.55, -0.55, 0.0], [3.96, 0.1, -0.75, 0.0], [4.36, -0.5, -0.6, 0.0]], pr = [banana, cushion, fishProp];
      bbr(x, m, -0.55, -0.15, 0, g => { blob(x, m, 0, 0, 0, 0, 0); bagProp(g, {}); });
      gv(x, m, 0.25, 0.3, t, { arms: [[-0.36, 0.88, -0.38, 0.62], t > 3.7 ? [0.5, 1.2, 0.85, 1.55] : [0.4, 1.0, 0.5, 0.8]], mood: t > 4.4 ? 'happy' : 'smug', look: [-0.5, 0.2], tilt: calm(t) * 2 });
      L.forEach(([t0, r, aw], i) => { const u = clamp((t - t0) / 0.5); if (u <= 0) return; const px = lerp(-0.55, r, ease(u)), pw = lerp(-0.15, aw, ease(u)), h = u < 1 ? lerp(0.6, 0.02, u * u) + 0.8 * Math.sin(u * Math.PI) : 0.02;
        if (u >= 1) blob(x, m, r, aw, 0, 0.3, 0.25); bbr(x, m, px, pw, h, g => { g.rotate(u < 1 ? u * 6.3 : (i === 0 ? 0.1 : 0)); if (i === 0) banana(g, false, 1.6); else if (i === 1) cushion(g, 0); else fishProp(g); }); });
    }, { title: dT, capY: 1400 }),
    SH('dstern', 13, (x, m, t) => { hookScene(x, m, t, { tv: timerVal(t), dtalk: talk(t, 'dave') }); sweat(x, m, -0.25, 0, 1.55, t); }, { capY: 1400 }),
    SH('dmouth', 16, (x, m, t) => { dv(x, m, 0, 0, t, { look: [seq(t, [[0, 0], [7.2, 0.8], [7.8, -0.6]]), 0], talk: talk(t, 'dave') }); sweat(x, m, 0, 0, 1.56, t); }, { capY: 1400 }),
    // ===== B gag one: the seagull steals the cap (SURF) =====
    SH('g1m', 18, (x, m, t) => {
      gv(x, m, 0.85, 0.5, t, { arms: [[-0.2, 1.0, 0.0, 1.22], [0.2, 1.0, 0.0, 1.22]], look: [-0.5, 0], tilt: 0.05 + calm(t) });
      dv(x, m, -0.55, 0.25, t);
      if (t > 9.15) bbr(x, m, 3.0 - (t - 9.15) * 1.2, 4.0, 3.3 + (t - 9.15) * 0.4, g => { gull(g, { flap: t * 24, dir: -1 }); });
    }, { big: G1 - 0.06, cards: (x, t) => marker(x, 1, t, G1 - 0.06), capY: 1400 }),
    SH('g1s', 20, (x, m, t) => {
      const gp = gullPos(t), took = t > GL.grab;
      (took ? daveBald : dave)(x, m, 0, 0, { arms: IDLE, mood: 'stare', look: took ? [-0.7 - 0.3 * clamp((t - GL.grab) / 0.6), 0.6] : [seq(t, [[0, 0], [GL.a + 0.2, 0.6]]), 0.3], tilt: took ? -0.04 : calm(t) * 0.5, talk: talk(t, 'dave') });
      if (t > GL.a && t < GL.gone + 0.1) bbr(x, m, gp[0], gp[1], gp[2], g => { g.scale(1.4, 1.4); gull(g, { flap: t * 30, dir: -1, cap: took }); });
      if (t > GL.grab && t < GL.grab + 0.4) { const p = pxr(m, 0.05, -0.12, 2.3); lines3(x, p[0], p[1], 120, 1.2, (t - GL.grab) / 0.4); }
    }, { cards: (x, t) => { }, capY: 1400 }),
    SH('g1e', 25, (x, m, t) => {
      daveBald(x, m, -0.05, 0, { arms: IDLE, mood: 'stare', look: [seq(t, [[0, 0], [12.2, 0.2], [12.35, 0.4]]), seq(t, [[0, 0.1], [12.2, 1.0], [12.75, 0.1]])], tilt: calm(t) * 0.3 + (Math.abs(t - 12.85) < 0.05 ? 0.03 : 0), talk: talk(t, 'dave') });
      bbr(x, m, -0.05, 0, 1.93, g => { g.scale(1.3, 1.3); g.rotate(calm(t, 3) * 1.5); gull(g, { dir: t > 12.6 ? 1 : -1, cap: true }); });
      if (Math.abs(t - 12.85) < 0.2) { const p = pxr(m, 0.15, -0.1, 1.6), S = ppmR(m, 0, 0); for (let i = 0; i < 3; i++) line(x, [[p[0] + 0.3 * S + i * 0.05 * S, p[1] - 0.13 * S - i * 0.07 * S], [p[0] + 0.38 * S + i * 0.05 * S, p[1] - 0.18 * S - i * 0.09 * S]], INK, 7); }
    }, { capY: 1420 }),
    // ===== C gag two: the banana (SKATE) =====
    SH('g2m', 29, (x, m, t) => {
      gv(x, m, 0.85, 0.5, t, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.4, 1.12, 0.3, 1.45]], look: [-0.5, 0], tilt: 0.05 + calm(t), hold: (g) => { g.save(); g.translate(0.3, 1.5); g.rotate(-0.3); banana(g, false, 1.3); g.restore(); } });
      dv(x, m, -0.55, 0.25, t);
    }, { big: G2 - 0.06, cards: (x, t) => marker(x, 2, t, G2 - 0.06), capY: 1400 }),
    SH('g2a', 31, (x, m, t) => slipGio(x, m, t), { capY: 1420 }),
    SH('g2b', 36, (x, m, t) => { slipGio(x, m, t); if (t > SLIP.down && t < SLIP.down + 0.55) { const p = pxr(m, 0.1, PEEL[1], 0.5); burst(x, p[0], p[1] - 160, 'BONK!', 0.45, (t - SLIP.down) / 0.55); } }, { shake: t => shk(t, SLIP.down, 26, 0.4), capY: 1420 }),
    SH('g2e', 37, (x, m, t) => { dv(x, m, 0, 0, t, { hold: (g) => twitchEye(g, twitchAmt(t)), talk: undefined, look: [0.1, 0] }); sweat(x, m, 0, 0, 1.56, t); }, { shake: t => { const f = twitchAmt(t); return f > 0.5 ? [Math.sin(t * 90) * 5 * f, 0] : [0, 0]; }, capY: 1420 }),
    // ===== D gag three: the whoopee cushion (SAND marker, LODGE bench) =====
    SH('g3m', 40, (x, m, t) => {
      gv(x, m, 0.85, 0.4, t, { arms: [[-0.2, 0.85, -0.1, 0.75], [0.2, 0.85, 0.1, 0.75]], look: [-0.6, 0.1], tilt: 0.06 + calm(t), hold: (g) => { g.save(); g.translate(0.34, 0.78); g.rotate(1.1); cushion(g, 0); g.restore(); } });
      dv(x, m, -0.55, 0.25, t, { look: [0, 0] }); sweat(x, m, -0.55, 0.25, 1.5, t);
    }, { big: G3 - 0.06, cards: (x, t) => marker(x, 3, t, G3 - 0.06), capY: 1400 }),
    SH('g3i', 42, (x, m, t) => {
      bench(x, m, 0, 0, 'back');
      const put = clamp((t - 20.02) / 0.3), out = clamp((t - 20.5) / 0.45), cr = lerp(0.3, 0.0, ease(put)), ch = lerp(1.0, BH + 0.005, ease(put));
      if (t >= 19.72) { blob(x, m, cr, 0, BH, 0.3, 0.2 * put); bbr(x, m, cr, 0, ch, g => cushion(g, put > 0.92 && put < 1 ? 0.35 : 0)); }
      const hp = pxr(m, cr + 0.34 + ease(out) * 0.6, 0.0, ch + 0.08 + ease(out) * 1.0), S = ppmR(m, 0, 0), dir = [0.5, -0.86];
      if (t >= 19.72 && out < 1) { x.save(); x.lineCap = 'round'; x.lineWidth = 0.3 * S; x.strokeStyle = INK; x.beginPath(); x.moveTo(hp[0], hp[1]); x.lineTo(hp[0] + dir[0] * 1100, hp[1] + dir[1] * 1100); x.stroke(); x.lineWidth = 0.23 * S; x.strokeStyle = '#7b5cf0'; x.stroke(); x.restore(); ell(x, hp[0], hp[1], 0.14 * S, 0.14 * S, '#fff', INK, 0.045 * S); }
    }, { bgf: (x) => { x.fillStyle = 'rgba(255,236,190,0.2)'; x.fillRect(0, 0, 1080, 1920); }, capY: 1420 }),
    SH('g3s', 45, (x, m, t) => benchScene(x, m, t), { capY: 1420 }),
    SH('g3c', 49, (x, m, t) => {
      const fall = clamp((t - 22.92) / 0.5), e = ease(fall);
      bench(x, m, 0.35, 0.62, 'back'); bbr(x, m, 0.35, 0.6, BH + 0.005, g => cushion(g, 0));
      if (fall < 1) gv(x, m, 0.35 - 1.1 * e, 0.62, t, { mood: 'laugh', rot: 2.4 * e, crouch: 0.17 * (1 - e), tilt: Math.sin(t * 26) * 0.05 * (1 - e), talk: undefined, arms: fall > 0 ? [[-0.5, 1.4, -0.6, 1.75], [0.5, 1.4, 0.6, 1.75]] : [[-0.4, 0.8, -0.15, 0.85], [0.4, 0.8, 0.15, 0.85]] }, -1.0 * e);
      bench(x, m, 0.35, 0.62, 'front');
      if (fall < 1) { const p = pxr(m, 0.35 - 1.1 * e, 0.62, 1.56 - e), S = ppmR(m, 0.35, 0.62); tears(x, p[0], p[1], t, S / 500, 8); }
      if (fall >= 1) { const p = pxr(m, -0.9, 0.62, 0.3); dust(x, p[0], p[1] + 40, (t - 23.42) / 0.5, 7, 380); }
    }, { shake: t => shk(t, 23.42, 22, 0.4), capY: 1420 }),
    // ===== E payoff: 0.00, YOU WIN, Dave cracks up =====
    SH('win0', 52, (x, m, t) => {
      const done = t > T_END;
      blob(x, m, -0.55, 1.6, 0, 0.9, 0.3); gv(x, m, -0.55, 1.6, t, Object.assign({ mood: 'laugh', talk: undefined, tilt: Math.sin(t * 24) * 0.05 }, lying(t)), -0.72);
      dv(x, m, -0.35, 0, t, { mood: done ? 'proud' : 'stare', arms: done ? [[-0.4, 0.9, -0.5, 0.62], [0.5, 1.2, 0.6, 1.45]] : IDLE });
      blob(x, m, 0.7, -0.4, 0, 0.58, 0.35); bbr(x, m, 0.7, -0.4, 0, g => { g.scale(0.85, 0.85); stopBig(g, timerVal(t), t, { done }); });
      if (done && t < T_END + 0.6) { const p = pxr(m, 0.7, -0.4, 1.0); burst(x, p[0], p[1] - 260, 'DING!', 0.42, (t - T_END) / 0.6); }
    }, { capY: 1400 }),
    SH('win', 54, (x, m, t) => {
      dv(x, m, 0, 0.2, t, { mood: 'proud', arms: [[-0.5, 1.3, -0.62, 1.75], [0.5, 1.3, 0.62, 1.75]], look: [0, 0], tilt: calm(t, 2) * 3, talk: talk(t, 'dave') });
    }, { hide: true, cards: (x, t) => { winCard(x, t, 25.2); confetti(x, (t - 25.2) * 1.4, 40); }, capY: 1420 }),
    SH('laugh', 56, (x, m, t) => { dv(x, m, 0, 0, t, { mood: 'laugh', talk: undefined, tilt: Math.sin(t * 27) * 0.07, crouch: 0.03 + Math.abs(Math.sin(t * 14)) * 0.05 }); const p = pxr(m, 0, 0, 1.56); tears(x, p[0], p[1], t, 1.3, 8); }, { shake: t => shk(t, 25.96, 16, 1.2), capY: 1420 }),
    // ===== F the asks: one card per shot =====
    SH('ask1', 60, (x, m, t) => {
      dv(x, m, -0.55, 0, t, { mood: 'laugh', talk: undefined, arms: [[-0.4, 0.8, -0.15, 0.85], [0.4, 0.8, 0.15, 0.85]], tilt: Math.sin(t * 22) * 0.05 });
      gv(x, m, 0.6, 0.25, t, { mood: 'laugh', talk: undefined, arms: [[-0.36, 0.88, -0.38, 0.62], [0.4, 1.15, 0.3, 1.5]], tilt: Math.sin(t * 19) * 0.05 });
    }, { hide: true, cards: (x, t) => pickCard(x, t, at(60) - 0.05, 470), capY: 1400 }),
    SH('ask2', 65, (x, m, t) => {
      dv(x, m, -0.5, 0, t, { mood: 'laugh', talk: undefined, tilt: Math.sin(t * 22) * 0.05 });
      gv(x, m, 0.55, 0.15, t, { mood: 'laugh', talk: undefined, tilt: Math.sin(t * 19) * 0.05 });
    }, { hide: true, cards: (x, t) => { const s = '3 got me', n = Math.max(0, Math.min(s.length, Math.floor((t - 29.95) / 0.1))); typedBox(x, s.slice(0, n), pop(t, 29.4, 0.3), t, 400); }, capY: 1420 }),
    SH('ask3', 69, (x, m, t) => {
      dv(x, m, -0.5, 0.05, t, { mood: 'laugh', talk: undefined, arms: [[-0.4, 0.8, -0.15, 0.85], [0.4, 0.8, 0.15, 0.85]], tilt: Math.sin(t * 22) * 0.05 });
      gv(x, m, 0.55, 0.2, t, { mood: 'laugh', talk: undefined, tilt: Math.sin(t * 19) * 0.05, arms: [[-0.36, 0.88, -0.38, 0.62], [0.4, 1.15, 0.3, 1.5]] });
    }, { hide: true, cards: (x, t) => subCard(x, t, at(69) - 0.05, 480), capY: 1420 }),
    SH('ask4', 71, (x, m, t) => {
      blob(x, m, 0.95, 0.5, 0, 0.9, 0.3); gv(x, m, 0.95, 0.5, t, Object.assign({ mood: 'laugh', talk: undefined }, lying(t)), -0.72);
      dv(x, m, -0.45, 0, t, { mood: 'laugh', talk: undefined, tilt: Math.sin(t * 22) * 0.05, arms: [[-0.36, 0.88, -0.38, 0.62], [0.4, 1.15, 0.5, 1.5]], hold: (g) => { g.save(); g.translate(0.5, 1.55); g.rotate(-0.2); rbox(g, -0.11, -0.05, 0.22, 0.4, 0.04, '#23212e', INK, 0.026); rbox(g, -0.085, -0.02, 0.17, 0.33, 0.025, '#7fd4ff'); g.restore(); glove(g, 0.5, 1.5); } });
    }, { hide: true, cards: (x, t) => sendCard(x, t, at(71) - 0.05, 470), capY: 1420 }),
    // ===== G "Best of three?" and the loop: the last shot ends on exactly the first camera and pose =====
    SH('loop', 77, (x, m, t) => hookScene(x, m, t, { gtalk: talk(t, 'gio') }), { title: eT, capY: 1400 }),
  ],
  sfx: () => [['pop', 3.95, 0.3], ['click', T_START, 0.4], ['whoosh', 10.12, 0.4], ['slide', 15.5, 0.35], ['bonk', SLIP.down, 0.45], ['boing', SITT, 0.4], ['ding', T_END, 0.4], ['pop', 25.2, 0.35]],
});
})();
