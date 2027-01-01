// EPISODE 016: WHAT IF YOUR GRANDMA SECRETLY TRAINED YOU? (1 Jan 2027). Hook H3 CURIOSITY TEXT: a wooden sign on Grandma's garage door says "GRANDMA'S GYM / NO COOKIES BEFORE 50",
// Dave is mid push-up, Grandma stands next to him with a stopwatch. Voices: narrator George, Dave Liam, Grandma Laura, Gio (one track, 42.76 s). Our own characters, props and jokes.
// Grandma = a NEW character (grey bun, round glasses, apron, pink cardigan, strong but sweet). Places (Maravista, day): HOME (garage door + sign), VILLA (front lawn), FARM (tractor tire),
// BARN (Grandma's "garage" with a boxing ring), KITCHEN, ROOM (sofa). Tick counters: PUSH-UPS n/50 (Dave, ticks on every rep, restarts for the "50 each" finale) and SECRET 0/3 .. 3/3.
// Gags: stopwatch click; the padlocked cookie plate just out of Dave's reach; the boxing bell; the tractor tire flip with one hand (3D tyre that rises, stands and lands) while she knits;
// the blindfolded pizza catch with a cheese stretch; the DOJO banner drops and she ties on a black belt; Gio peeks over the sofa at "number three is insane" (open loop) and the family tree
// "same grandma"; COUSINS?! burst; both boys push-up to the end, and the last picture is the first picture again (Gio crawls out of frame). Comment trigger: type your grandma's secret power.
// Every plate runs at 15 fps and is never blended: snap() puts the camera on exactly the plate frame that is on screen.

(() => {   // own scope: the engine files already use short global names
const TEXT = "What if your grandma secretly trained you? Dave just found out. She has three secrets. Number three is insane. Grandma, why is there a boxing ring in your garage? Fifty push-ups, sweetie. Then cookies. Secret one. She flips a tractor tire with one hand. She is knitting at the same time. Secret two. She catches a flying pizza, blindfolded. Grandma, are you a ninja? Sweetie, I was the dojo. Secret 3. Dave and Gio have the same grandma. Wait, we're cousins? 50 each, boys. Type your grandma's secret power. Subscribe and send this to a friend with a scary grandma.";
const C_DAVE = '#ff9d73', C_GIO = '#b49cff', C_GRAN = '#ff9ec8', KEYS = '#ffd21f', OK = '#7dff9a', BAD = '#ff6b6b', CYAN = '#4ff0e0';
const WI = { grandmaQ: 19, fifty: 29, cookies: 33, s1: 34, flips: 37, hand: 43, knit: 46, s2: 51, catches: 54, blind: 58, ninja: 63, sweetie: 64, dojo: 68, s3: 69, gio: 73, same: 76, cousins: 80, each: 81, boys: 83, type: 84, sub: 89, send: 91 };

// ---------------------------------------------------------------- helpers
const pop = (t, t0, d = 0.22) => clamp((t - t0) / d);
const seq = (t, L) => { let r = L[0][1]; for (const q of L) if (t >= q[0]) r = q[1]; return r; };
const armsMix = (a, b, u) => mix(typeof a === 'string' ? POSES[a] : a, typeof b === 'string' ? POSES[b] : b, ease(u));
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
const who = style => (x, m, r, aw, o, y = 0) => { const p = rel(m, r, aw, 0); actor(x, m.c, p[0], p[2], Object.assign({ style, noShadow: y > 0 }, o), y); if (y > 0) blob(x, m, r, aw, y, 0.45); };
const dave = who('dave'), gio = who('buddy');
const gran = (x, m, r, aw, o, y = 0) => who('grandma')(x, m, r, aw, Object.assign({}, o, { hold: (g, arms) => { apron(g, o.belt); if (o.hold) o.hold(g, arms); } }), y);
const gt = (g, s, px0, py0, h, col, max) => { g.save(); g.translate(px0, py0); g.scale(h / 100, -h / 100); g.font = '700 100px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 6, max ? max / h * 100 : undefined); g.restore(); };
const IDLE = [[-0.36, 0.88, -0.38, 0.62], [0.36, 0.88, 0.38, 0.62]];
const glove = (g, hx, hy, col = '#fff') => ell(g, hx, hy, 0.085, 0.085, col, INK, 0.034);
// who is speaking right now (Dave, Grandma, Gio lines) -> how far the mouth is open
const SPEAK = { dave: [[19, 28], [59, 63]], gran: [[29, 33], [64, 68], [81, 83]], gio: [[78, 80]] };
function talk(t, who_) { for (const [a, b] of SPEAK[who_]) for (let i = a; i <= b; i++) { const w = WORDS[i]; if (t >= w.s - 0.02 && t <= w.e + 0.02) return 0.3 + 0.6 * Math.abs(Math.sin((t - w.s) * 21 + i)); } return undefined; }

// ---------------------------------------------------------------- GRANDMA: a new character (grey bun, round glasses, apron, pink cardigan); our own drawing
STYLES.grandma = { shirt: '#ee7fa6', shade: '#c4507c', hat: 'granny', hatCol: '#dcdde8' };
const hatOrig = hat;
hat = function (x, st) {
  if (st.hat !== 'granny') return hatOrig(x, st);
  const hy = 1.56, hc = st.hatCol, ey = hy + 0.035;
  ell(x, 0, hy + 0.52, 0.19, 0.16, hc, INK, 0.03); ell(x, -0.05, hy + 0.57, 0.07, 0.05, 'rgba(255,255,255,.7)');      // the bun
  x.beginPath(); x.moveTo(-0.43, hy + 0.04); x.bezierCurveTo(-0.5, hy + 0.56, 0.5, hy + 0.56, 0.43, hy + 0.04);       // the hair: a dome with the hairline above the eyebrows
  x.quadraticCurveTo(0.33, hy + 0.2, 0.14, hy + 0.3); x.quadraticCurveTo(0, hy + 0.34, -0.14, hy + 0.3); x.quadraticCurveTo(-0.33, hy + 0.2, -0.43, hy + 0.04); x.closePath();
  x.fillStyle = hc; x.fill(); x.lineWidth = 0.034; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
  line(x, [[-0.3, hy + 0.34], [-0.05, hy + 0.47], [0.2, hy + 0.4]], 'rgba(120,120,150,.45)', 0.02);
  ell(x, 0, hy + 0.37, 0.16, 0.045, '#ff6fa5', INK, 0.02);                                                           // pink hair tie
  [-1, 1].forEach(s => ell(x, s * 0.425, hy + 0.0, 0.075, 0.13, hc, INK, 0.026));                                    // side curls
  [-1, 1].forEach(s => { ell(x, s * 0.155, ey, 0.128, 0.128, 'rgba(205,236,255,.32)', INK, 0.03); ell(x, s * 0.155 - 0.05, ey + 0.06, 0.03, 0.018, 'rgba(255,255,255,.85)', null, 0, -0.6); line(x, [[s * 0.28, ey + 0.03], [s * 0.41, ey + 0.05]], INK, 0.026); });
  line(x, [[-0.03, ey + 0.035], [0, ey + 0.05], [0.03, ey + 0.035]], INK, 0.03);                                      // round glasses
};
function apron(g, belt) {   // apron over the cardigan, a pocket with a heart, a black belt once she has shown the dojo
  path(g, [[-0.2, 0.6], [0.2, 0.6], [0.2, 0.96], [0.14, 1.03], [-0.14, 1.03], [-0.2, 0.96]], '#fff6e6', INK, 0.028);
  line(g, [[-0.14, 1.03], [-0.17, 1.18]], INK, 0.05); line(g, [[-0.14, 1.03], [-0.17, 1.18]], '#fff6e6', 0.028); line(g, [[0.14, 1.03], [0.17, 1.18]], INK, 0.05); line(g, [[0.14, 1.03], [0.17, 1.18]], '#fff6e6', 0.028);
  rbox(g, -0.11, 0.66, 0.22, 0.15, 0.04, '#ffd9e6', INK, 0.02); gt(g, '\u2665', 0, 0.74, 0.1, '#e63b6f');
  if (belt) { rbox(g, -0.3, 0.6, 0.6, 0.075, 0.02, '#15121b', INK, 0.02); rbox(g, -0.04, 0.585, 0.1, 0.11, 0.02, '#15121b', INK, 0.02); path(g, [[0.04, 0.6], [0.16, 0.44], [0.22, 0.47], [0.11, 0.62]], '#15121b', INK, 0.018); path(g, [[0.0, 0.6], [-0.07, 0.42], [-0.01, 0.41], [0.05, 0.6]], '#15121b', INK, 0.018); }
}
const bicep = (g, ex, ey, r = 0.12) => { ell(g, ex, ey, r, r * 0.85, '#fff1ea', INK, 0.03); ell(g, ex - r * 0.2, ey + r * 0.2, r * 0.3, r * 0.2, 'rgba(255,255,255,.8)'); };
function stopwatch(g, hx, hy, t, run) {   // in her hand, button on top, the hand sweeps while it runs
  g.save(); g.translate(hx, hy + 0.14); rbox(g, -0.03, 0.1, 0.06, 0.07, 0.02, '#b9bfcc', INK, 0.02); ell(g, 0, 0, 0.14, 0.14, '#e8ecf5', INK, 0.03); ell(g, 0, 0, 0.105, 0.105, '#fff', INK, 0.015);
  const a = run ? t * 5 : 0; line(g, [[0, 0], [Math.sin(a) * 0.09, Math.cos(a) * 0.09]], '#e63b3b', 0.02); ell(g, 0, 0, 0.015, 0.015, INK); g.restore(); glove(g, hx, hy);
}
function knitting(g, hx, hy, t, len = 0.5, go = true) {   // two needles in her fist, a striped scarf hangs from them, a wool ball at the end
  const ck = go ? Math.sin(t * 22) * 0.05 : 0;
  g.save(); g.translate(hx, hy);
  const sc = [['#ff5a8a', '#ffd21f', '#4ff0e0', '#7b5cf0']]; const w = 0.3, L = len;
  rbox(g, -w / 2, -L, w, L, 0.02, '#ff5a8a', INK, 0.024); for (let i = 0; i < 8; i++) if (i % 2) g.fillRect(-w / 2 + 0.012, -L + i * L / 8, w - 0.024, L / 8);
  g.fillStyle = '#ffd21f'; for (let i = 1; i < 8; i += 2) g.fillRect(-w / 2 + 0.012, -L + i * L / 8, w - 0.024, L / 8);
  line(g, [[-0.16, 0.06 + ck], [0.22, 0.2]], INK, 0.05); line(g, [[-0.16, 0.06 + ck], [0.22, 0.2]], '#d9dce6', 0.026);
  line(g, [[0.16, 0.06 - ck], [-0.22, 0.2]], INK, 0.05); line(g, [[0.16, 0.06 - ck], [-0.22, 0.2]], '#d9dce6', 0.026);
  ell(g, -0.22, 0.2, 0.035, 0.035, '#ffd21f', INK, 0.014); ell(g, 0.22, 0.2, 0.035, 0.035, '#ffd21f', INK, 0.014);
  g.restore(); glove(g, hx, hy);
}
function blindfold(g, tilt) {   // a black band over her glasses, the knot at the side
  g.save(); g.translate(0, 1.2); g.rotate(tilt || 0); g.translate(0, -1.2);
  path(g, [[-0.43, 1.52], [0.43, 1.52], [0.43, 1.68], [-0.43, 1.68]], '#23212e', INK, 0.026); line(g, [[-0.4, 1.62], [0.4, 1.62]], 'rgba(255,255,255,.18)', 0.02);
  path(g, [[0.42, 1.6], [0.62, 1.7], [0.6, 1.52]], '#23212e', INK, 0.02); path(g, [[0.42, 1.6], [0.6, 1.4], [0.66, 1.48]], '#23212e', INK, 0.02); g.restore();
}

// ---------------------------------------------------------------- the push-up (side view, feet at (r, aw), the head to the left when dir = -1): drawn piece by piece, so the hands stay on the floor
function pushFig(x, m, style, r, aw, u, o = {}) {
  const st = STYLES[style], dir = o.dir === undefined ? -1 : o.dir, th = lerp(0.5, 0.15, ease(u)), y0 = o.y || 0, p = rel(m, r, aw, y0);
  if (!o.noShadow) blob(x, m, r + dir * 0.7, aw, y0, 0.95, 0.32);
  billboard(x, m.c, p, g => {
    g.scale(dir === -1 ? -1 : 1, 1);
    const d = [Math.cos(th), Math.sin(th)], n = [-Math.sin(th), Math.cos(th)], P = (a, b) => [d[0] * a + n[0] * b, 0.06 + d[1] * a + n[1] * b];
    const S = P(1.08, 0), hc = P(1.52, 0.2), Hd = [S[0] + 0.12, 0.06];
    const arm = (dx, col) => { const s = [S[0] + dx, S[1] - 0.02], h = [Hd[0] + dx, 0.07], e = [(s[0] + h[0]) / 2 - 0.2 - 0.18 * u, (s[1] + h[1]) / 2 + 0.03]; line(g, [s, e, h], INK, 0.078); ell(g, h[0], h[1], 0.082, 0.082, '#fff', INK, 0.034); };
    arm(-0.09);
    [0, 1].forEach(i => { const o2 = i * 0.07; line(g, [P(0.62, -o2), P(0.3, -o2), P(0.03, -o2)], INK, 0.085); });
    ell(g, P(0.02, -0.0)[0] + 0.05, 0.09, 0.14, 0.075, INK, null, 0, th);
    line(g, [P(0.6, 0), P(1.12, 0.02)], INK, 0.4); line(g, [P(0.6, 0), P(1.12, 0.02)], st.shirt, 0.33); line(g, [P(0.62, -0.1), P(1.1, -0.08)], st.shade, 0.1);
    if (st.print) [[0.75, 0.04], [0.95, -0.02], [0.85, 0.08]].forEach((q, i) => { const c = P(q[0], q[1]); for (let k = 0; k < 4; k++) ell(g, c[0] + Math.cos(k * 1.57 + i) * 0.035, c[1] + Math.sin(k * 1.57 + i) * 0.035, 0.042, 0.016, '#fff4d6', null, 0, k * 1.57 + i); });
    g.save(); g.translate(hc[0], hc[1] - 1.56); if (dir === -1) { g.translate(0, 0); }
    ell(g, 0, 1.56, 0.42, 0.405, '#f1edf5', INK, 0.052);
    g.save(); if (dir === -1) { g.translate(0, 0); g.scale(-1, 1); } face(g, { mood: o.mood || 'effort', look: o.look || [dir === -1 ? -0.6 : 0.6, 0.2], talk: o.talk }); hat(g, st); g.restore(); g.restore();
    arm(0.09);
  });
}
const rep = (t, per = 0.9) => 0.5 - 0.5 * Math.cos(t / per * Math.PI * 2);   // 0 = arms straight, 1 = chest down

// ---------------------------------------------------------------- PROPS
const SIGNC = (() => {   // the sign on the garage door: a wooden board, a crossed-out cookie and the curiosity line
  const c = document.createElement('canvas'); c.width = 1100; c.height = 560; const g = c.getContext('2d');
  g.fillStyle = '#6b4020'; g.beginPath(); g.roundRect(0, 0, 1100, 560, 34); g.fill();
  const bg = g.createLinearGradient(0, 0, 0, 560); bg.addColorStop(0, '#dca56a'); bg.addColorStop(1, '#b97a44'); g.fillStyle = bg; g.beginPath(); g.roundRect(18, 18, 1064, 524, 24); g.fill();
  g.strokeStyle = 'rgba(90,50,20,.35)'; g.lineWidth = 5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(22, i * 140); g.lineTo(1078, i * 140); g.stroke(); }
  [[48, 48], [1052, 48], [48, 512], [1052, 512]].forEach(([a, b]) => { g.fillStyle = '#35363f'; g.beginPath(); g.arc(a, b, 12, 0, 7); g.fill(); });
  g.fillStyle = '#c98a45'; g.beginPath(); g.arc(190, 290, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#3b200c'; g.stroke();
  [[-50, -40], [40, -60], [-20, 30], [60, 20], [-70, 60], [10, 85]].forEach(q => { g.fillStyle = '#5a3214'; g.beginPath(); g.arc(190 + q[0], 290 + q[1], 14, 0, 7); g.fill(); });
  g.strokeStyle = '#d42a2a'; g.lineWidth = 26; g.beginPath(); g.arc(190, 290, 150, 0, 7); g.stroke(); g.beginPath(); g.moveTo(84, 184); g.lineTo(296, 396); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '700 92px P'; g.lineWidth = 14; g.strokeStyle = '#fff3d6'; g.strokeText('GRANDMA\u2019S GYM', 700, 100, 700); g.fillStyle = '#4a240c'; g.fillText('GRANDMA\u2019S GYM', 700, 100, 700);
  g.font = '700 140px P'; g.lineWidth = 16; [['\u201CNO COOKIES', 245], ['BEFORE 50\u201D', 385]].forEach(([s, y]) => { g.strokeStyle = '#fff3d6'; g.strokeText(s, 700, y, 700); g.fillStyle = '#c62828'; g.fillText(s, 700, y, 700); });
  g.font = '700 44px P'; g.fillStyle = '#4a240c'; g.fillText('\u2014 MANAGEMENT (SWEET)', 700, 497, 700);
  return c;
})();
const DOOR = { x: 400.85, z: -112.62, y0: 1.2, y1: 2.9, hw: 1.67 };   // the garage door plane of HOME, Maravista world (door at z -112.6)
function doorSign(x, m) {
  const E = (xw, y) => [xw, y, -DOOR.z - 0.04];
  texQuad(x, m.c, SIGNC, [E(DOOR.x - DOOR.hw, DOOR.y1), E(DOOR.x + DOOR.hw, DOOR.y1), E(DOOR.x + DOOR.hw, DOOR.y0), E(DOOR.x - DOOR.hw, DOOR.y0)], 1100, 560, 12, 6);
}
// the boxing ring, axis aligned with the shot; the canvas floor is RH high. pass 'back' = floor, skirt, back and side ropes; 'front' = the near ropes and posts (after the actors)
const RS = 2.15, RH = 0.36, RR = [0.62, 0.95, 1.28];
function ring(x, m, pass) {
  const c = m.c, P = (r, aw, h) => rel(m, r, aw, h), ropeCols = ['#e63b3b', '#fff', '#3b7ae6'];
  if (pass === 'back') {
    poly(x, c, [P(-RS - 0.2, -RS - 0.2, 0), P(RS + 0.2, -RS - 0.2, 0), P(RS + 0.2, -RS - 0.2, RH), P(-RS - 0.2, -RS - 0.2, RH)], '#1f3a7a', INK, 0.03);   // front skirt
    poly(x, c, [P(RS + 0.2, -RS - 0.2, 0), P(RS + 0.2, RS + 0.2, 0), P(RS + 0.2, RS + 0.2, RH), P(RS + 0.2, -RS - 0.2, RH)], '#172c5e', INK, 0.03);
    poly(x, c, [P(-RS - 0.2, -RS - 0.2, 0), P(-RS - 0.2, RS + 0.2, 0), P(-RS - 0.2, RS + 0.2, RH), P(-RS - 0.2, -RS - 0.2, RH)], '#172c5e', INK, 0.03);
    poly(x, c, [P(-RS - 0.2, -RS - 0.2, RH), P(RS + 0.2, -RS - 0.2, RH), P(RS + 0.2, RS + 0.2, RH), P(-RS - 0.2, RS + 0.2, RH)], '#e8e0cc', INK, 0.03);                   // apron
    poly(x, c, [P(-RS, -RS, RH + 0.01), P(RS, -RS, RH + 0.01), P(RS, RS, RH + 0.01), P(-RS, RS, RH + 0.01)], '#7fa8d9', INK, 0.02);                                      // canvas
    const ring_ = []; for (let i = 0; i < 24; i++) { const q = i / 24 * 6.2832; ring_.push(P(Math.cos(q) * 1.0, Math.sin(q) * 1.0, RH + 0.015)); } poly(x, c, ring_, null, 'rgba(255,255,255,.7)', 0.05);
    [[-RS, RS], [RS, RS]].forEach(([r, aw]) => gline(x, c, [P(r, aw, RH), P(r, aw, RH + 1.4)], '#2a2630', 0.13));
    RR.forEach((h, i) => { gline(x, c, [P(-RS, RS, RH + h), P(RS, RS, RH + h)], ropeCols[i], 0.05); gline(x, c, [P(-RS, -RS, RH + h), P(-RS, RS, RH + h)], ropeCols[i], 0.05); gline(x, c, [P(RS, -RS, RH + h), P(RS, RS, RH + h)], ropeCols[i], 0.05); });
    [[-RS, RS, '#e63b3b'], [RS, RS, '#3b7ae6']].forEach(([r, aw, col]) => gline(x, c, [P(r, aw, RH + 1.0), P(r, aw, RH + 1.4)], col, 0.2));
  } else {
    [-RS, RS].forEach((r, i) => { gline(x, c, [P(r, -RS, RH), P(r, -RS, RH + 1.4)], '#2a2630', 0.13); gline(x, c, [P(r, -RS, RH + 1.0), P(r, -RS, RH + 1.4)], i ? '#3b7ae6' : '#e63b3b', 0.2); });
    RR.forEach((h, i) => gline(x, c, [P(-RS, -RS, RH + h), P(RS, -RS, RH + h)], ropeCols[i], 0.05));
  }
}
function bellProp(g, sw) {   // a brass bell with a clapper, rocking
  g.save(); g.translate(0, 0.3); g.rotate(sw); g.translate(0, -0.3);
  path(g, [[-0.19, 0], [0.19, 0], [0.13, 0.22], [0.08, 0.34], [-0.08, 0.34], [-0.13, 0.22]], '#ffd21f', INK, 0.03); ell(g, 0, 0, 0.19, 0.045, '#f0b90b', INK, 0.026); ell(g, 0, -0.07 + Math.sin(sw * 30) * 0.03, 0.045, 0.045, '#b8860b', INK, 0.02);
  ell(g, -0.05, 0.2, 0.025, 0.08, 'rgba(255,255,255,.7)'); g.restore();
}
// the tractor tyre: a real 3D ring that lies flat, stands up and lands flipped (rolls away from the camera). s = 0 flat .. PI flat again. centre at (cr, caw), R outer radius, RI hole
const TR = 0.8, TI = 0.44, TW = 0.5, TAL = 0.7;   // outer radius, hole radius, width; the tyre flips TAL radians to the right of "away"
const TB = [Math.sin(TAL), Math.cos(TAL)], TA = [Math.cos(TAL), -Math.sin(TAL)];   // flip direction and hinge direction in the (right, away) plane
function tireAt(s) { return { aw: TR * (1 - Math.cos(s)), h: TR * Math.sin(s) + TW / 2 * Math.cos(s) * Math.cos(s) }; }
function tireDraw(x, m, cr, caw, s) {
  const c0 = tireAt(s), e2 = [Math.cos(s), -Math.sin(s)], ax = [Math.sin(s), Math.cos(s)], N = 36;
  const Q = (phi, rho, side) => { const a = rho * Math.cos(phi), b = c0.aw + rho * Math.sin(phi) * e2[0] + side * TW / 2 * ax[0], h = c0.h + rho * Math.sin(phi) * e2[1] + side * TW / 2 * ax[1]; return rel(m, cr + TA[0] * a + TB[0] * b, caw + TA[1] * a + TB[1] * b, h); };
  const near = depth(m.c, Q(0, 0, 1)) < depth(m.c, Q(0, 0, -1)) ? 1 : -1;
  const ring = (rho, side) => Array.from({ length: N }, (_, i) => Q(i / N * Math.PI * 2, rho, side));
  const fp = [cr + TB[0] * c0.aw, caw + TB[1] * c0.aw]; blob(x, m, fp[0], fp[1], 0, TR * (0.7 + 0.25 * Math.abs(Math.cos(s))), 0.32);
  poly(x, m.c, ring(TR, -near), '#1b1a21', INK, 0.03);                                     // far face
  const segs = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2; segs.push({ i, q: [Q(a, TR, -near), Q(b, TR, -near), Q(b, TR, near), Q(a, TR, near)], d: depth(m.c, Q((a + b) / 2, TR, 0)) }); }
  segs.sort((p, q) => q.d - p.d).forEach(sg => poly(x, m.c, sg.q, sg.i % 2 ? '#2b2932' : '#1d1c23', INK, 0.02));                                     // the tread band with lugs
  const nearFace = ring(TR, near), hole = ring(TI, near), sp = q3 => { const t3 = toCam(m.c, q3); return t3[2] < 0.3 ? null : scr(m.c, t3); };
  const A = nearFace.map(sp), B = hole.map(sp); if (A.every(Boolean) && B.every(Boolean)) {
    x.beginPath(); A.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); B.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath();
    x.fillStyle = '#34323c'; x.fill('evenodd'); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, p1 = sp(Q(a, TI + 0.08, near)), p2 = sp(Q(a, TR - 0.08, near)); if (p1 && p2) { x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 3; x.stroke(); } }
  }
}
function pizzaDisc(g, rot, r = 0.5) {
  ell(g, 0, 0, r, r, '#e0a047', INK, 0.04); ell(g, 0, 0, r * 0.88, r * 0.88, '#ffd24a', INK, 0.02);
  g.save(); g.rotate(rot); [[0.18, 0.1], [-0.2, 0.15], [0.05, -0.22], [-0.12, -0.12], [0.28, -0.1], [-0.3, -0.05]].forEach(q => ell(g, q[0] * r * 2, q[1] * r * 2, 0.07 * r * 2, 0.07 * r * 2, '#e8433a', INK, 0.014));
  for (let i = 0; i < 4; i++) line(g, [[0, 0], [Math.cos(i * 0.785 + 0.2) * r * 0.88, Math.sin(i * 0.785 + 0.2) * r * 0.88]], 'rgba(150,90,20,.5)', 0.014); line(g, [[-r * 0.88 * Math.cos(0.2), -r * 0.88 * Math.sin(0.2)], [0, 0]], 'rgba(150,90,20,.5)', 0.014);
  g.restore();
}
function sliceShape(g) {   // one slice, tip at (0, 0) pointing down, 0.6 long
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-0.27, 0.52); g.quadraticCurveTo(0, 0.64, 0.27, 0.52); g.closePath(); g.fillStyle = '#ffd24a'; g.fill(); g.lineWidth = 0.035; g.strokeStyle = INK; g.stroke();
  [[-0.08, 0.36], [0.1, 0.27], [0.02, 0.5]].forEach(q => ell(g, q[0], q[1], 0.06, 0.06, '#e8433a', INK, 0.014)); line(g, [[-0.28, 0.54], [0, 0.66], [0.28, 0.54]], '#e0a047', 0.09);
}
function cheeseString(g, x0, y0, x1, y1, t, n = 3) {   // strings of cheese between the slice and the pizza, they sag and thin out as they stretch
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.1, len = Math.hypot(x1 - x0, y1 - y0), sag = 0.16 / (0.5 + len * 2); line(g, [[x0 + o, y0], [(x0 + x1) / 2 + o + Math.sin(t * 9 + i) * 0.02, (y0 + y1) / 2 - sag], [x1 + o * 0.6, y1]], INK, 0.05 / (0.6 + len)); line(g, [[x0 + o, y0], [(x0 + x1) / 2 + o + Math.sin(t * 9 + i) * 0.02, (y0 + y1) / 2 - sag], [x1 + o * 0.6, y1]], '#ffe27a', 0.03 / (0.6 + len)); }
}
function cookiePlate(g, t) {   // a plate of cookies with a paper tag: 50 first
  ell(g, 0, 0, 0.36, 0.07, '#f4f1ea', INK, 0.03);
  [[-0.15, 0.09], [0.08, 0.1], [-0.02, 0.2], [0.2, 0.06]].forEach((q, i) => { ell(g, q[0], q[1], 0.12, 0.11, '#c98a45', INK, 0.025); [[-0.04, 0.02], [0.04, -0.03], [0.01, 0.05]].forEach(c => ell(g, q[0] + c[0], q[1] + c[1], 0.014, 0.014, '#5a3214')); });
  path(g, [[-0.08, -0.04], [0.16, -0.04], [0.16, -0.24], [-0.08, -0.24]], '#fff6b0', INK, 0.02); gt(g, '50', 0.04, -0.14, 0.14, '#c62828');
}
function scroll(x, t, t0, cy = 470) {   // the DOJO banner drops from the top of the frame
  const u = back((t - t0) / 0.45); if (t < t0) return; const y = lerp(-380, cy, u), sw = Math.sin((t - t0) * 7) * 0.03 * Math.exp(-(t - t0) * 1.6);
  x.save(); x.translate(540, y); x.rotate(sw);
  x.fillStyle = '#7a4a1e'; x.fillRect(-470, -60, 16, 0); line(x, [[-360, -y - 40], [-360, -170]], INK, 7); line(x, [[360, -y - 40], [360, -170]], INK, 7);
  x.fillStyle = '#f4ead0'; x.beginPath(); x.roundRect(-420, -160, 840, 330, 16); x.fill(); x.lineWidth = 12; x.strokeStyle = '#b3261e'; x.stroke();
  x.fillStyle = '#6b3b14'; x.beginPath(); x.roundRect(-450, -185, 900, 40, 20); x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke(); x.beginPath(); x.roundRect(-450, 145, 900, 40, 20); x.fill(); x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#b3261e'; x.font = '700 200px P'; x.fillText('DOJO', 0, -10, 700); x.fillStyle = INK; x.font = '700 50px P'; x.fillText('GRANDMA\u2019S \u2022 SINCE 1974', 0, 105, 760); x.restore();
}

// ---------------------------------------------------------------- UI: one tidy card style
const SEC0 = () => WORDS ? 0 : 0;
const secCount = t => t < at(34) ? 0 : t < at(51) ? 1 : t < at(69) ? 2 : 3;
const DP = t => t < at(81) - 0.05 ? 1 + Math.floor(t / 0.9) : 1 + Math.floor((t - at(81)) / 0.42);   // Dave's push-up count: one rep every 0.9 s, restarts for "50 each"
const GP = t => Math.max(0, 1 + Math.floor((t - at(81) - 0.1) / 0.46));
function pill(x, px, py, w, label, val, col, k = 1) {
  x.save(); x.translate(px, py); x.scale(1 + 0.1 * (1 - k), 1 + 0.1 * (1 - k)); x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-w / 2, -44, w, 88, 26); x.fill(); x.lineWidth = 7; x.strokeStyle = col; x.stroke();
  x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#c9c2e8'; x.font = '700 30px P'; x.fillText(label, -w / 2 + 22, -2); x.textAlign = 'right'; x.fillStyle = '#fff'; x.font = '700 58px P'; x.fillText(val, w / 2 - 22, 4); x.restore();
}
function hud(x, t, o) {   // top row: the push-up counter (when Dave is in shot) and the SECRET n/3 marker
  if (window.THUMB_TITLE) return;   // the cover has its own big word where the counters sit
  const sc = secCount(t), ts = [0, at(34), at(51), at(69)][sc];
  if (o.pu) { const n = DP(t), lim = t >= at(81) - 0.05; pill(x, 290, 205, 480, o.pu === 'both' ? 'DAVE' : 'PUSH-UPS', Math.min(50, n) + '/50', C_DAVE, pop(t, lim ? at(81) + Math.floor((t - at(81)) / 0.42) * 0.42 : Math.floor(t / 0.9) * 0.9, 0.2)); if (o.pu === 'both') pill(x, 290, 305, 480, 'GIO', Math.min(50, GP(t)) + '/50', C_GIO); }
  pill(x, 830, 205, 380, 'SECRET', sc + '/3', sc === 3 ? '#ff6b6b' : KEYS, sc ? pop(t, ts, 0.3) : 1);
}
function secretCard(x, n, t, t0, cy = 470) {   // SECRET n/3 slams in with a shake
  const u = t - t0; if (u < 0 || u > 1.2) return; const k = back(u / 0.25), fade = clamp((1.2 - u) / 0.2), big = n === 3;
  x.save(); x.globalAlpha = fade; x.translate(540 + (u < 0.3 ? Math.sin(u * 90) * 14 * (1 - u / 0.3) : 0), cy); x.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); x.rotate(big ? -0.05 : 0.03);
  x.fillStyle = big ? '#b3121e' : 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-430, -130, 860, 260, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = big ? '#ffd21f' : KEYS; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = big ? '#ffe9a8' : '#c9c2e8'; x.font = '700 64px P'; x.fillText('SECRET', 0, -70); x.fillStyle = big ? '#fff' : KEYS; x.font = '700 160px P'; x.fillText(n + '/3', 0, 38); x.restore();
}
function lockCard(x, t, t0, cy = 440) {   // three secrets = three padlocks, the third one rattles
  if (t < t0) return; const k = pop(t, t0, 0.25); x.save(); x.globalAlpha = clamp(k * 1.6); x.translate(540, cy); x.scale(0.85 + 0.15 * easeOut(k), 0.85 + 0.15 * easeOut(k));
  x.fillStyle = 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-410, -140, 820, 280, 44); x.fill(); x.lineWidth = 11; x.strokeStyle = KEYS; x.stroke();
  [0, 1, 2].forEach(i => { const on = t > t0 + 0.35 + i * 0.45, cx = (i - 1) * 260, rat = i === 2 && t > t0 + 1.3 ? Math.sin(t * 40) * 8 : 0, sc = i === 2 && on ? 1.15 : 1; x.save(); x.translate(cx + rat, 15); x.scale(sc, sc);
    x.strokeStyle = on ? '#c9c2e8' : '#5d567a'; x.lineWidth = 15; x.beginPath(); x.arc(0, -42, 44, Math.PI, 0); x.stroke(); x.fillStyle = i === 2 ? '#ff6b6b' : KEYS; x.beginPath(); x.roundRect(-64, -38, 128, 100, 16); x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke();
    x.fillStyle = INK; x.font = '700 70px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i === 2 ? '?!' : String(i + 1), 0, 14); x.restore(); });
  x.restore();
}
function treeCard(x, t, cy = 400) {   // family tree: GRANDMA on top, lines to DAVE and GIO, "SAME GRANDMA!" stamps in
  const a0 = at(71), a1 = at(73), a2 = at(76), k0 = pop(t, a0 - 0.1, 0.25); if (k0 <= 0) return; x.save(); x.globalAlpha = clamp(k0 * 1.6); x.translate(540, cy); x.scale(0.9 + 0.1 * easeOut(k0), 0.9 + 0.1 * easeOut(k0));
  x.fillStyle = 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-450, -230, 900, 460, 44); x.fill(); x.lineWidth = 11; x.strokeStyle = CYAN; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle';
  const box = (px, py, w, s, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(px - w / 2, py - 46, w, 92, 22); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.fillStyle = INK; x.font = '700 54px P'; x.fillText(s, px, py + 3, w - 24); };
  const la = clamp((t - a0) / 0.35), lb = clamp((t - a1) / 0.35), hot = t > a2, lc = hot ? OK : '#fff';
  x.lineWidth = 12; x.lineCap = 'round'; x.strokeStyle = lc; x.beginPath(); x.moveTo(0, -95); x.lineTo(-250 * la, -95 + 200 * la); x.stroke(); x.beginPath(); x.moveTo(0, -95); x.lineTo(250 * lb, -95 + 200 * lb); x.stroke();
  box(0, -135, 420, 'GRANDMA', C_GRAN); if (la > 0.95) box(-250, 150, 250, 'DAVE', C_DAVE); if (lb > 0.95) box(250, 150, 250, 'GIO', C_GIO);
  if (hot) { const u = back((t - a2) / 0.25); x.save(); x.translate(0, 50); x.rotate(-0.08); x.scale(u, u); x.fillStyle = '#b3121e'; x.beginPath(); x.roundRect(-230, -48, 460, 96, 14); x.fill(); x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff'; x.font = '700 62px P'; x.fillText('SAME GRANDMA!', 0, 4, 430); x.restore(); }
  x.restore();
}
function panel(x, w, h, col, k, cx = 495, cy = 400) { const sc = 0.85 + 0.15 * easeOut(k); x.translate(cx, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 1.6); x.fillStyle = 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 46); x.fill(); x.lineWidth = 11; x.strokeStyle = col; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; }
function askCard(x, n, lines, t, t0, cy, col) {
  if (t < t0) return; const e = easeOut((t - t0) / 0.32), h = lines.length > 1 ? 250 : 170; x.save(); x.globalAlpha = clamp((t - t0) / 0.12); panel(x, 860, h, col, 1, 540, cy - (1 - e) * 120); x.globalAlpha = clamp((t - t0) / 0.15);
  ell(x, -345, 0, 62, 62, col, INK, 8); x.fillStyle = INK; x.font = '700 84px P'; x.fillText(String(n), -345, 6); x.fillStyle = '#fff'; x.font = '700 64px P'; lines.forEach((s, i) => x.fillText(s, 60, (i - (lines.length - 1) / 2) * 76 + 4, 650)); x.restore();
}
function dust(x, cx, cy, u, n = 9, w = 420, col = '210,200,225') { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = rnd(i + 2) * 2 - 1, r = 40 + rnd(i) * 46 + u * 70; const px0 = cx + a * w * (0.5 + 0.7 * u), py0 = cy - rnd(i + 7) * 60 - u * 70, R = r * 1.5, al = Math.min(1, u * 6) * (1 - u), g = x.createRadialGradient(px0, py0, 0, px0, py0, R); g.addColorStop(0, `rgba(${col},${0.8 * al})`); g.addColorStop(0.55, `rgba(${col},${0.5 * al})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px0, py0, R, 0, 7); x.fill(); } }
function sweat(x, m, r, aw, h, t) { for (let i = 0; i < 2; i++) { const u = (t * 1.3 + i / 2) % 1, p = pxr(m, r + 0.3 + i * 0.12, aw, h - u * 0.3), S = ppmR(m, r, aw); ell(x, p[0], p[1], 0.03 * S, 0.05 * S, '#8fd8ff', INK, 4); } }
function lines3(x, a, b, r, a0, k) { for (let i = -1; i < 2; i++) { const q = a0 + i * 0.5; line(x, [[a + Math.cos(q) * r, b + Math.sin(q) * r], [a + Math.cos(q) * (r + 46 * k), b + Math.sin(q) * (r + 46 * k)]], '#fff', 11); } }

// ---------------------------------------------------------------- the shot wrapper: plate (never blended) + background extras + fg, shaken together
function titleCard(x, t) {   // the big title lives on frame 0 (the cover) and fades before the end of the stopwatch shot
  if (window.THUMB_TITLE) return;   // the cover draws its own big word (engine headline)
  const a = clamp((2.75 - t) / 0.25); if (a <= 0) return; x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  [['GRANDMA', 385, '#ffe04d'], ['TRAINED ME?', 545, '#fff']].forEach(([s, y, col]) => { x.font = '700 160px P'; const w = x.measureText(s).width; if (w > 940) x.font = `700 ${Math.floor(160 * 940 / w)}px P`; x.lineWidth = 34; x.strokeStyle = '#000'; x.strokeText(s, 540, y); x.fillStyle = col; x.fillText(s, 540, y); });
  x.restore();
}
const SH = (name, from, f, o = {}) => ({ from, name, capY: o.capY || 1340, draw(t, lt, k) {
  const m = snap(name, k), sk = o.shake ? o.shake(t) : [0, 0]; this.capY = name === 'hook' && t < 0.05 ? 9999 : (o.capY || 1340);
  return { c: m.c, bg: x => { window.PLATE_F = 0; x.save(); if (sk[0] || sk[1]) { x.translate(540 + sk[0], 960 + sk[1]); x.scale(1.05, 1.05); x.translate(-540, -960); } mvPlate(x, m); if (o.bgf) o.bgf(x, m, t, lt, k); x.restore(); },
    fg: x => { x.save(); x.translate(sk[0], sk[1]); f(x, m, t, lt, k); x.restore(); if (o.front) { x.save(); x.translate(sk[0], sk[1]); o.front(x, m, t, lt, k); x.restore(); } hud(x, t, { pu: o.pu }); if (o.cards) o.cards(x, t, lt); if (o.title) titleCard(x, t); } };
} });
const shotColors = []; const paint = (a, b, c) => { for (let i = a; i <= b; i++) shotColors.push([i, c]); };
paint(19, 28, C_DAVE); paint(29, 33, C_GRAN); paint(59, 63, C_DAVE); paint(64, 68, C_GRAN); paint(78, 80, C_GIO); paint(81, 83, C_GRAN);
[34, 35, 51, 52, 69, 70].forEach(i => shotColors.push([i, KEYS]));
paint(84, 88, CYAN);

// ---------------------------------------------------------------- shared scenes
const STOPGO = 1.66;
function hookScene(x, m, t, o = {}) {   // the garage door shot: Dave mid push-up, Grandma with the stopwatch (hook, stopwatch close-up, loop, ask C)
  const du = o.du === undefined ? rep(t) : o.du;
  gran(x, m, -0.85, 0.35, { arms: o.flex ? [[-0.5, 0.98, -0.7, 1.32], [0.5, 1.15, 0.6, 1.42]] : [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.15, 0.6, 1.42]], mood: o.mood || 'smug', look: [0.6, -0.7], tilt: calm(t) - 0.03, talk: undefined, belt: o.belt,
    hold: (g, arms) => { stopwatch(g, 0.6, 1.42, t, true); if (o.flex) bicep(g, -0.5, 0.98); } });
  pushFig(x, m, 'dave', 1.5, -0.05, du, { mood: o.dm || 'effort', dir: -1 });
  if (!o.nosweat) sweat(x, m, 0.1, -0.05, 1.0, t);
}
const TIRE0 = [0.5, 0.2], TGP = [TIRE0[0] - TB[0] * (TR + 0.3), TIRE0[1] - TB[1] * (TR + 0.3)];   // where the tyre starts and where Grandma stands (at its near edge)
function tireScene(x, m, t, o = {}) {
  const u = clamp((t - 15.45) / (17.32 - 15.45)), s = Math.PI * ease(u * u * (3 - 2 * u)), c0 = tireAt(s);
  tireDraw(x, m, TIRE0[0], TIRE0[1], s);
  const nb = c0.aw - 0.7 * TR * Math.cos(s), nh = c0.h + 0.7 * TR * Math.sin(s), hand = rel(m, TIRE0[0] + TB[0] * nb, TIRE0[1] + TB[1] * nb, nh + 0.05);
  const hl = proj(m.c, hand), pos = rel(m, TGP[0], TGP[1], 0), v = toCam(m.c, pos), S = m.c.f / v[2], pc = scr(m.c, v);
  const hx = (hl[0] - pc[0]) / S, hy = (pc[1] - hl[1]) / S, fl = t > 15.4 && t < 17.45;
  gran(x, m, TGP[0], TGP[1], { arms: [[-0.7, 1.08, -0.62, 1.06], fl ? [(0.19 + hx) / 2 + 0.08, (1.07 + hy) / 2 - 0.12, hx, hy] : [0.5, 0.95, 0.5, 0.7]], mood: seq(t, [[0, 'smug'], [15.4, 'proud'], [17.3, 'smug']]), look: [0.5, 0.2], tilt: calm(t), crouch: (t > 15.2 && t < 16.2) ? 0.2 * (1 - clamp((t - 15.7) / 0.5)) : 0,
    hold: (g, arms) => { knitting(g, -0.62, 1.06, t, 0.32 + Math.min(0.5, (t - 14.1) * 0.05), true); if (fl) glove(g, hx, hy); if (o.flex) bicep(g, 0.5, 0.95); } });
  return u;
}
function ringScene(x, m, t, o = {}) {
  dave(x, m, -0.6, -0.2, { arms: IDLE, mood: 'effort' }, RH);
}

// ---------------------------------------------------------------- THE EPISODE
episode({
  tail: 0.7,
  title: 'GRANDMA\nTRAINED ME?', titleEnd: 0,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: shotColors,
  shots: [
    // ===== A HOOK (H3 curiosity text): frame 0 already shows Dave mid push-up, Grandma with the stopwatch, the sign on the door =====
    SH('hook', 0, (x, m, t) => hookScene(x, m, t), { pu: 'dave', title: true, bgf: (x, m) => doorSign(x, m) }),
    SH('stop', 5, (x, m, t, lt) => { const c = clamp((t - STOPGO) / 0.15); hookScene(x, m, t, { flex: true, mood: t > STOPGO ? 'proud' : 'smug' }); if (t > STOPGO && t < STOPGO + 0.5) { const q = pxr(m, -0.45, 0.35, 1.95); lines3(x, q[0], q[1], 60, -Math.PI / 2, 1 - (t - STOPGO) / 0.5); } }, { pu: null, title: true, bgf: (x, m) => doorSign(x, m) }),
    SH('dave', 7, (x, m, t) => {
      gran(x, m, 0.3, 1.5, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.15, 0.6, 1.42]], mood: 'smug', look: [-0.3, -0.8], tilt: calm(t), hold: (g) => stopwatch(g, 0.6, 1.42, t, true) });
      pushFig(x, m, 'dave', 1.1, -0.2, rep(t), { mood: seq(t, [[0, 'effort'], [at(9), 'shock']]), dir: -1, look: [0.2, 0.3] }); sweat(x, m, -0.3, -0.2, 0.95, t);
    }, { pu: 'dave' }),
    SH('three', 11, (x, m, t) => {
      gran(x, m, 0.0, 0.0, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.55, 1.3, 0.5, 1.7]], mood: 'smug', look: [0, 0], tilt: calm(t), hold: (g) => { glove(g, 0.5, 1.7); [-0.09, 0, 0.09].forEach((d, i) => line(g, [[0.5 + d, 1.72], [0.5 + d * 1.6, 1.86 + (i === 1 ? 0.05 : 0)]], INK, 0.04)); } });
      pushFig(x, m, 'dave', -1.2, 0.6, rep(t), { mood: 'worried', dir: 1 });
    }, { pu: 'dave', cards: (x, t) => lockCard(x, t, at(11) - 0.05, 470) }),
    SH('insane', 15, (x, m, t, lt) => {
      const pk = lerp(0, 1, ease((t - at(15)) / 0.4)), yc = pxr(m, 0.35, 2.55, 0.95)[1];
      gio(x, m, 0.35, 2.7, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.4, 1.12, 0.3, 1.42]], mood: seq(t, [[0, 'smug'], [at(16), 'happy']]), look: [-0.4, -0.2], tilt: calm(t), hold: (g) => { ell(g, 0.3, 1.42, 0.13, 0.12, '#c98a45', INK, 0.025); [[-0.03, 0.02], [0.04, -0.03]].forEach(c => ell(g, 0.3 + c[0], 1.42 + c[1], 0.014, 0.014, '#5a3214')); } });
      pushFig(x, m, 'dave', 1.25, -0.3, rep(t), { mood: seq(t, [[0, 'worried'], [at(16), 'shock']]), dir: -1, look: [0.5, 0.5] });
    }, { pu: 'dave', cards: (x, t) => { lockCard(x, t, at(15) - 0.3, 470); } }),
    // ===== B "Grandma, why is there a boxing ring in your garage?" the ring, Dave does push-ups on the canvas, the bell =====
    SH('ring', 19, (x, m, t) => {
      gran(x, m, -1.0, 1.3, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.15, 0.6, 1.42]], mood: seq(t, [[0, 'smug'], [at(29), 'proud']]), look: [-0.5, -0.5], tilt: calm(t), hold: (g) => stopwatch(g, 0.6, 1.42, t, true) }, RH);
      pushFig(x, m, 'dave', 1.3, -0.6, rep(t), { mood: 'effort', dir: -1, y: RH, talk: talk(t, 'dave') });
    }, { pu: 'dave', bgf: (x, m, t) => ring(x, m, 'back'), front: (x, m, t) => ring(x, m, 'front'), capY: 1380 }),
    SH('ringb', 24, (x, m, t) => {
      const sw = Math.exp(-(t - 9.5) * 2.2) * Math.sin((t - 9.5) * 26) * 0.5 * (t > 9.5 ? 1 : 0);
      gran(x, m, -0.2, 0.2, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.55, 1.05, 0.85, 1.45]], mood: 'proud', look: [0.8, 0.3], tilt: calm(t), hold: (g) => { glove(g, 0.85, 1.45, '#e63b3b'); } }, RH);
      bbr(x, m, 0.85, 0.2, RH + 1.35, g => { g.scale(1.3, 1.3); bellProp(g, sw); });
      if (t > 9.45 && t < 9.95) { const q = pxr(m, 0.85, 0.2, RH + 1.75); burst(x, q[0] - 60, q[1] - 90, 'DING!', 0.42, (t - 9.45) / 0.5); }
    }, { pu: null, bgf: (x, m) => ring(x, m, 'back') }),
    // ===== C "Fifty push-ups, sweetie." "Then cookies." =====
    SH('fifty', 29, (x, m, t) => {
      const k1 = pop(t, at(29) + 0.15, 0.25);
      pushFig(x, m, 'dave', 1.5, -0.9, rep(t), { mood: 'effort', dir: -1, y: RH });
      gran(x, m, 0.05, 0.3, { arms: [[-0.5, 0.98, -0.7, 1.32], [0.5, 1.0, 0.4, 0.72]], mood: 'happy', look: [0.3, -0.3], tilt: calm(t), talk: talk(t, 'gran'), hold: (g) => { bicep(g, -0.5, 0.98); glove(g, -0.7, 1.32); } }, RH);
      if (k1 > 0) { x.save(); x.translate(800, 470); x.scale(0.6 + 0.4 * back(k1), 0.6 + 0.4 * back(k1)); x.rotate(-0.08); x.fillStyle = '#b3121e'; x.beginPath(); x.roundRect(-180, -90, 360, 180, 30); x.fill(); x.lineWidth = 9; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff'; x.font = '700 130px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('50', 0, 6); x.restore(); }
    }, { pu: 'dave', bgf: (x, m) => ring(x, m, 'back'), capY: 1400 }),
    SH('cook', 32, (x, m, t) => {
      const u = rep(t, 0.9), up = 1 - u;
      pushFig(x, m, 'dave', 0.9, -0.3, u, { mood: seq(t, [[0, 'happy'], [at(33), 'worried']]), dir: -1, look: [0.2, 1] });
      gran(x, m, 0.65, 0.6, { arms: [[-0.6, 1.3 + up * 0.15, -0.95, 1.6 + up * 0.22], [0.36, 0.88, 0.38, 0.62]], mood: 'smug', look: [-0.5, -0.6], tilt: calm(t), hold: (g) => { g.save(); g.translate(-0.95, 1.62 + up * 0.22); cookiePlate(g, t); g.restore(); glove(g, -0.95, 1.6 + up * 0.22); } });
    }, { pu: 'dave' }),
    // ===== D Secret one: the tractor tyre, one hand, while knitting =====
    SH('tire1', 34, (x, m, t) => tireScene(x, m, t), { pu: 'dave', cards: (x, t) => secretCard(x, 1, t, at(34) - 0.05) }),
    SH('tire2', 36, (x, m, t) => tireScene(x, m, t, { flex: true }), { pu: null, capY: 1480 }),
    SH('tire3', 41, (x, m, t) => { tireScene(x, m, t); if (t > 17.28 && t < 17.9) dust(x, ...pxr(m, TIRE0[0] + TB[0] * TR * 2, TIRE0[1] + TB[1] * TR * 2, 0.2).slice(0, 2), (t - 17.28) / 0.6, 10, 500); }, { pu: null, shake: t => shk(t, 17.3, 34, 0.5) }),
    SH('knit1', 44, (x, m, t) => {
      gran(x, m, 0.0, 0.0, { arms: [[-0.7, 1.08, -0.62, 1.1], [0.5, 0.95, 0.5, 0.75]], mood: 'happy', look: [0.5, 0.5], tilt: calm(t) * 2, hold: (g) => knitting(g, -0.62, 1.1, t, 0.55 + (t - 17.8) * 0.14, true) });
    }, { pu: null }),
    SH('knit2', 48, (x, m, t) => {
      gran(x, m, 0.7, 0.9, { arms: [[-0.7, 1.08, -0.62, 1.1], [0.5, 0.95, 0.5, 0.75]], mood: 'smug', look: [-0.3, 0.3], tilt: calm(t), hold: (g) => knitting(g, -0.62, 1.1, t, 0.9 + (t - 19) * 0.2, true) });
      pushFig(x, m, 'dave', -0.4, -1.0, rep(t), { mood: seq(t, [[0, 'effort'], [at(49), 'shock']]), dir: 1, look: [0.7, 0.2] });
    }, { pu: 'dave' }),
    // ===== E Secret two: the blindfolded pizza catch =====
    SH('piz1', 51, (x, m, t) => {
      gran(x, m, 0.3, 0.0, { arms: [[-0.5, 0.95, -0.3, 0.62], [0.5, 0.95, 0.3, 0.62]], mood: 'proud', look: [0, 0], tilt: calm(t), belt: false, hold: (g) => blindfold(g, 0) });
      dave(x, m, -0.95, 0.9, { arms: [[-0.4, 1.0, -0.6, 1.3], [0.4, 1.0, 0.36, 1.35]], mood: 'smug', look: [0.6, 0.2], tilt: 0.05, hold: (g) => { g.save(); g.translate(0.45, 1.42); g.rotate(0.1); ell(g, 0, 0, 0.3, 0.09, '#d9a066', INK, 0.03); g.restore(); } });
    }, { pu: null, cards: (x, t) => secretCard(x, 2, t, at(51) - 0.05) }),
    SH('piz2', 53, (x, m, t) => {
      const tt = 22.2, w = ease((t - 21.9) / 0.3), th = ease((t - tt) / 0.12);
      dave(x, m, -1.6, 0.0, { arms: [[-0.4, 1.0, -0.2, 1.05], [0.3 + 0.5 * th, 1.15 + 0.3 * th, 0.55 + 0.5 * th, 1.35 + 0.2 * th]], mood: seq(t, [[0, 'smug'], [tt, 'laugh']]), look: [0.8, 0.3], tilt: 0.05 - 0.1 * th, lean: 0.05 * th, walk: undefined });
      gran(x, m, 1.4, 0.4, { arms: [[-0.5, 0.95, -0.3, 0.62], [0.5, 0.95, 0.3, 0.62]], mood: 'proud', look: [0, 0], tilt: calm(t), hold: (g) => blindfold(g, 0) });
      if (t < tt) bbr(x, m, -1.15, 0.0, 1.35, g => { g.rotate(0.1); pizzaDisc(g, t * 2, 0.34); });
      else { const u = clamp((t - tt) / (23.4 - tt)); bbr(x, m, lerp(-1.1, 1.6, easeOut(u)), 0.0, lerp(1.4, 1.5, u) + 0.6 * Math.sin(u * Math.PI), g => { g.rotate(t * 14); pizzaDisc(g, t * 14, 0.34); }); }
    }, { pu: null }),
    SH('piz3', 57, (x, m, t) => {
      const u = clamp((t - 22.64) / (23.4 - 22.64)), hp = [0.62, 1.05];
      gran(x, m, 0.0, 0.0, { arms: [[-0.5, 0.95, -0.3, 0.62], [0.42, 0.95, hp[0], hp[1]]], mood: 'proud', look: [0, 0], tilt: 0, hold: (g) => { blindfold(g, 0); glove(g, hp[0], hp[1]); } });
      const q = rel(m, lerp(-3.4, 0.62, easeOut(u)), -0.35 + (1 - u) * 0.3, lerp(1.7, 1.2, u)); billboard(x, m.c, q, g => { g.rotate(t * 16); pizzaDisc(g, t * 16, 0.3); });
      for (let i = 1; i <= 3; i++) { const uu = u - i * 0.07; if (uu > 0) { const q2 = rel(m, lerp(-3.4, 0.62, easeOut(uu)), -0.35 + (1 - uu) * 0.3, lerp(1.7, 1.2, uu)); billboard(x, m.c, q2, g => { g.globalAlpha = 0.35 / i; g.rotate(t * 16); pizzaDisc(g, 0, 0.3); }); } }
    }, { pu: null }),
    SH('piz4', 58, (x, m, t) => {
      const st = clamp((t - 23.7) / 0.7), hp = [0.5, 0.98], sw = Math.sin((t - 23.4) * 9) * Math.exp(-(t - 23.4) * 3) * 0.05;
      gran(x, m, 0.0, 0.0, { arms: [[-0.2, 1.0, -0.45 + 0.7 * st * 0, 0.98 + 0.2 * st], [0.42, 0.95, hp[0], hp[1]]], mood: seq(t, [[0, 'happy'], [23.7, 'proud']]), look: [0.2, -0.4], tilt: 0, hold: (g) => {
        blindfold(g, 0); g.save(); g.translate(hp[0], hp[1] + 0.07); g.rotate(sw); g.scale(1, 0.3); pizzaDisc(g, 0, 0.42); g.restore(); glove(g, hp[0], hp[1]);
        const sx = -0.45, sy = 0.98 + 0.2 * st + 0.25 * st; g.save(); g.translate(sx, sy); g.rotate(-0.1); g.scale(0.55, 0.55); sliceShape(g); g.restore(); cheeseString(g, sx, sy - 0.1, hp[0] - 0.1, hp[1] + 0.09, t, 3); glove(g, -0.45, 0.98 + 0.2 * st + 0.22 * st);
      } });
      if (t > 23.4 && t < 23.9) { const q = pxr(m, 0.5, 0.0, 1.0); burst(x, q[0] + 230, q[1] - 220, 'SPLAT!', 0.42, (t - 23.4) / 0.5); }
    }, { pu: null, shake: t => shk(t, 23.4, 22, 0.35) }),
    // ===== F "Grandma, are you a ninja?" "Sweetie, I was the dojo." =====
    SH('nin1', 59, (x, m, t) => {
      gran(x, m, -0.2, 1.2, { arms: [[-0.5, 0.95, -0.2, 0.7], [0.5, 0.95, 0.2, 0.7]], mood: 'smug', look: [0.4, -0.7], tilt: calm(t), hold: (g) => { glove(g, -0.2, 0.7, '#e8a23b'); glove(g, 0.2, 0.7, '#e8a23b'); g.save(); g.translate(0, 0.68); rbox(g, -0.34, -0.03, 0.68, 0.06, 0.02, '#cfd3dd', INK, 0.02); g.restore(); } });
      pushFig(x, m, 'dave', 1.3, -0.4, rep(t), { mood: 'worried', dir: -1, look: [0.2, 0.6], talk: talk(t, 'dave') });
    }, { pu: 'dave' }),
    SH('nin2', 63, (x, m, t) => {
      pushFig(x, m, 'dave', 1.0, 0.0, rep(t, 1.8) * 0.5, { mood: 'shock', dir: -1, look: [0.0, 0.0], talk: talk(t, 'dave') });
    }, { pu: 'dave' }),
    SH('dojo1', 64, (x, m, t) => {
      gran(x, m, 0.0, 0.0, { arms: [[-0.5, 0.95, -0.3, 0.7], [0.4, 0.95, 0.3, 0.7]], mood: 'happy', look: [0.2, 0.1], tilt: calm(t) * 2, talk: talk(t, 'gran'), hold: (g) => { g.save(); g.translate(0, 0.74); cookiePlate(g, t); g.restore(); glove(g, -0.3, 0.7); glove(g, 0.3, 0.7); } });
    }, { pu: null }),
    SH('dojo2', 67, (x, m, t) => {
      const b = t > at(68) - 0.1, u = pop(t, at(68) - 0.1, 0.3);
      gran(x, m, 0.0, 0.0, { arms: b ? [[-0.5, 1.0, -0.74, 1.3], [0.5, 1.0, 0.74, 1.3]] : [[-0.5, 0.95, -0.3, 0.7], [0.4, 0.95, 0.3, 0.7]], mood: b ? 'proud' : 'happy', look: [0, 0], tilt: calm(t), belt: b, talk: talk(t, 'gran'), hold: (g) => { if (b) { bicep(g, -0.5, 1.0); bicep(g, 0.5, 1.0); glove(g, -0.74, 1.3); glove(g, 0.74, 1.3); } else { glove(g, -0.3, 0.7); glove(g, 0.3, 0.7); } } });
      if (t > at(68) - 0.1 && t < at(68) + 0.4) { const q = pxr(m, 0, 0, 0.82); sparkle(x, q[0], q[1], 40 * (1 - (t - at(68) + 0.1) / 0.5), t); }
    }, { pu: null, cards: (x, t) => scroll(x, t, at(68) - 0.12, 420), shake: t => shk(t, at(68) - 0.1, 18, 0.35) }),
    // ===== G Secret 3: same grandma =====
    SH('sec3', 69, (x, m, t) => {
      gran(x, m, 0.2, 1.4, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.36, 0.88, 0.38, 0.62]], mood: 'smug', look: [0, 0], tilt: calm(t), belt: true });
      pushFig(x, m, 'dave', 0.3, -0.3, rep(t), { mood: 'effort', dir: -1 }); pushFig(x, m, 'buddy', 1.9, 0.4, rep(t + 0.3), { mood: 'effort', dir: -1 });
    }, { pu: 'dave', cards: (x, t) => secretCard(x, 3, t, at(69) - 0.05), shake: t => shk(t, at(69), 30, 0.5) }),
    SH('twin', 71, (x, m, t) => {
      dave(x, m, -0.62, 0.0, { arms: IDLE, mood: seq(t, [[0, 'neutral'], [at(73), 'worried']]), look: [0.3, 0.3], tilt: calm(t) });
      gio(x, m, 0.62, 0.1, { arms: IDLE, mood: seq(t, [[0, 'neutral'], [at(76), 'worried']]), look: [-0.3, 0.3], tilt: calm(t, 2) });
    }, { pu: null, cards: (x, t) => treeCard(x, t, 390) }),
    SH('same', 75, (x, m, t) => {
      gran(x, m, 0.0, 0.6, { arms: [[-0.5, 0.95, -0.85, 0.9], [0.5, 0.95, 0.85, 0.9]], mood: 'happy', look: [0, 0.2], tilt: calm(t), belt: true });
      dave(x, m, -0.85, 0.0, { arms: IDLE, mood: 'shock', look: [0.6, 0.3], tilt: 0.06 });
      gio(x, m, 0.85, 0.0, { arms: IDLE, mood: 'shock', look: [-0.6, 0.3], tilt: -0.06 });
    }, { pu: null, cards: (x, t) => treeCard(x, t, 390) }),
    SH('wait', 78, (x, m, t) => {
      gio(x, m, 0.0, 0.0, { arms: IDLE, mood: seq(t, [[0, 'shock'], [at(79) - 0.1, 'worried']]), look: [Math.sin(t * 3) * 0.5, 0.2], tilt: 0.05 * Math.sin(t * 2.5), talk: talk(t, 'gio') });
    }, { pu: null }),
    SH('cous', 79, (x, m, t) => {
      dave(x, m, -0.52, 0.0, { arms: IDLE, mood: 'shock', look: [0.7, 0.2], tilt: 0.05 });
      gio(x, m, 0.52, 0.0, { arms: [[-0.4, 0.86, -0.34, 0.62], [0.4, 1.3, 0.2, 1.62]], mood: 'worried', look: [-0.7, 0.2], tilt: -0.05, talk: talk(t, 'gio') });
      const k = (t - at(80)) / 1.0; if (k > 0 && k < 1) burst(x, 540, 470, 'COUSINS?!', 1.05, k);
    }, { pu: null }),
    SH('fifty2', 81, (x, m, t) => {
      const d = pop(t, at(82) + 0.15, 0.3);
      gran(x, m, 0.0, 1.7, { arms: [[-0.5, 0.95, -0.3, 0.62], [0.55, 1.05, 0.9, 1.0]], mood: 'happy', look: [0, 0.3], tilt: calm(t), belt: true, talk: talk(t, 'gran'), hold: (g) => { glove(g, 0.9, 1.0); g.save(); g.translate(0.9, 1.02); line(g, [[0, 0], [0.2, -0.3]], INK, 0.05); g.restore(); } });
      dave(x, m, -0.9, -0.2, { arms: armsMix(IDLE, [[-0.4, 0.9, -0.5, 0.5], [0.4, 0.9, 0.5, 0.5]], d), mood: 'worried', look: [0.2, 0.4], crouch: 0.28 * d, tilt: 0.05 });
      gio(x, m, 0.9, -0.2, { arms: armsMix(IDLE, [[-0.4, 0.9, -0.5, 0.5], [0.4, 0.9, 0.5, 0.5]], d), mood: 'worried', look: [-0.2, 0.4], crouch: 0.28 * d, tilt: -0.05 });
    }, { pu: 'both', bgf: null }),
    // ===== H the asks on the push-up floor, then back to the garage sign (the loop) =====
    SH('askA', 84, (x, m, t) => {
      pushFig(x, m, 'dave', 1.2, -0.5, rep(t, 0.42), { mood: 'effort', dir: -1, y: RH }); pushFig(x, m, 'buddy', -0.2, 0.9, rep(t + 0.2, 0.46), { mood: 'effort', dir: -1, y: RH });
      gran(x, m, -1.4, 0.4, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.15, 0.6, 1.42]], mood: 'smug', look: [0.6, -0.5], tilt: calm(t), belt: true, hold: (g) => stopwatch(g, 0.6, 1.42, t, true) }, RH);
    }, { pu: 'both', bgf: (x, m) => ring(x, m, 'back'), front: (x, m) => ring(x, m, 'front'), cards: (x, t) => askCard(x, 1, ['TYPE YOUR GRANDMA\u2019S', 'SECRET POWER'], t, at(84) - 0.05, 520, CYAN), capY: 1400 }),
    SH('askB', 87, (x, m, t) => {
      pushFig(x, m, 'dave', 1.2, 0.0, rep(t, 0.42), { mood: 'effort', dir: -1 }); pushFig(x, m, 'buddy', -0.3, 0.5, rep(t + 0.2, 0.46), { mood: 'effort', dir: -1 });
      gran(x, m, -1.5, 1.2, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.3, 0.55, 1.78]], mood: 'proud', look: [0.5, -0.4], tilt: calm(t), belt: true, hold: (g) => { g.save(); g.translate(0.55, 1.8); cookiePlate(g, t); g.restore(); glove(g, 0.55, 1.78); } });
    }, { pu: 'both', cards: (x, t) => askCard(x, 1, ['TYPE YOUR GRANDMA\u2019S', 'SECRET POWER'], t, at(84) - 0.05, 520, CYAN), capY: 1400 }),
    SH('askC', 89, (x, m, t) => hookScene(x, m, t, { du: rep(t, 0.42), belt: true, mood: 'proud' }), { pu: 'both', bgf: (x, m) => doorSign(x, m), cards: (x, t) => { askCard(x, 1, ['TYPE YOUR GRANDMA\u2019S', 'SECRET POWER'], t, at(84) - 0.05, 520, CYAN); askCard(x, 2, ['SUBSCRIBE'], t, at(89) - 0.02, 720, '#ff6b6b'); askCard(x, 3, ['SEND TO A FRIEND', 'WITH A SCARY GRANDMA'], t, at(91) - 0.02, 920, OK); }, capY: 1400 }),
    SH('loop', 95, (x, m, t) => {
      const e = DUR - 0.55, du = t < e ? rep(t, 0.42) * (1 - ease((t - (DUR - 1.3)) / 0.75)) : 0, gx = lerp(-2.7, -4.6, ease((t - at(95)) / (DUR - at(95))));
      hookScene(x, m, t, { du, belt: false, mood: 'smug', dm: 'effort' });
      if (du > 0.02 || t < DUR - 0.2) pushFig(x, m, 'buddy', gx, -0.1, rep(t + 0.2, 0.46), { mood: 'effort', dir: -1 });
    }, { pu: 'dave', bgf: (x, m) => doorSign(x, m), cards: (x, t) => { x.save(); x.translate(0, -1100 * ease((t - (DUR - 0.62)) / 0.4)); askCard(x, 1, ['TYPE YOUR GRANDMA\u2019S', 'SECRET POWER'], t, 0, 520, CYAN); askCard(x, 2, ['SUBSCRIBE'], t, 0, 720, '#ff6b6b'); askCard(x, 3, ['SEND TO A FRIEND', 'WITH A SCARY GRANDMA'], t, 0, 920, OK); x.restore(); } }),
  ],
  sfx: () => [['click', STOPGO, 0.45], ['thud', 2.78, 0.35], ['ding', at(11) + 0.5, 0.4], ['boom', at(15), 0.4], ['bell', 9.48, 0.55], ['pop', at(29) + 0.15, 0.5], ['click', at(32) + 0.1, 0.4],
    ['boom', at(34) - 0.02, 0.45], ['creak', 15.6, 0.45], ['thud', 17.32, 0.6], ['click', 18.3, 0.35], ['boom', at(51) - 0.02, 0.45], ['whoosh', 22.2, 0.5], ['splat', 23.4, 0.5], ['boing', 23.95, 0.5],
    ['pop', at(63), 0.4], ['whoosh', at(68) - 0.12, 0.5], ['ding', at(68) + 0.05, 0.45], ['boom', at(69) - 0.02, 0.55], ['ooh', at(76) + 0.1, 0.5], ['pop', at(80) + 0.1, 0.5], ['bell', at(81) + 0.02, 0.5], ['pop', at(89), 0.4], ['pop', at(91), 0.4]],
});
})();
