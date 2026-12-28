// EPISODE 013: BOUGHT 1,000 SUBS (28 Dec 2026). Series "Dave wordt YouTuber" part 4. Hook H9 CONTRARIAN: "Everyone says don't. Everyone is wrong!"
// Four Maravista places: SHOP (the SUB SHOP kiosk), CITY (the crowd slides in at golden hour, the giant broom in the morning), MARKET (night, nobody watches),
// PIER (sunset: 51 real ones, asks). Our own Dave and Gio, our own cardboard cutouts; no logos, no brands, no game footage.
// Gags: the fat red button that spins the counter 51 -> 1,051; the DON'T paddle that Dave snaps; identical grey 'subscribers' that GLIDE in (the clue);
// the ban notice folded into a paper hat; a pigeon that sits on a subscriber's head; Gio knocks on one, it swivels round: cardboard; a giant broom sweeps
// a thousand friends out of the picture; Dave holds on to the last one; exactly 51 real, moving, coloured fans.
// Voices: narrator George, Dave Liam, Gio (one track, 39.0 s). Comment trigger: type your number (how many of the 1,000 watch).
// Plates run at 15 fps and are never blended: snap() puts the camera on exactly the plate frame that is on screen.

(() => {   // own scope: the engine files already use short global names
STYLES.card = { shirt: '#a3a9b8', shade: '#848b9c' };                       // the printed 'subscriber'
const FAN = ['#35c27a', '#4aa3ff', '#ff5a8a', '#ffc62b', '#ff8a3d', '#b06cff', '#22b8c8'];
FAN.forEach((c, i) => { STYLES['f' + i] = { shirt: c, shade: mixHex(c, '#201030', 0.25), hat: ['helmet', 'straw', 'curls', undefined, 'helmet', 'curls', undefined][i], hatCol: ['#ffd34d', '#f1d08a', '#2b1c16', '', '#ff5a5a', '#c8862f', ''][i], stripes: i === 3 || i === 6 }; });

const TEXT = "Dave bought 1,000 subscribers. Everyone says don't. Everyone is wrong! Mistake one. 51 becomes 1,051. YouTube bans fake subscribers, Dave. Genius. Mistake two. Nobody watches. Guess how many watch. Type your number! Hello? Anyone? Like? Zero likes. Zero comments. Cardboard. Mistake three. Fake numbers do not count. Poof! My thousand friends! 51 real ones. Everyone was right, Dave. Subscribe. Type your number. Send this to a friend who would buy them.";
// word numbers (0-based)
const W_ = { dont: 4, wrong: 7, m1a: 10, m1b: 12, gio: 15, dave1: 19, genius: 20, m2a: 21, m2b: 23, guess: 25, type: 29, hello: 32, anyone: 33, like: 34, zeroL: 35, zeroC: 37, card: 39, m3a: 40, sweep: 42, poof: 47, cling: 48, real: 51, right: 54, sub: 58, type2: 59, send: 62, loop: 68 };
const C_DAVE = '#ff9d73', C_GIO = '#b49cff', KEYS = '#ffd21f';

// ---------------------------------------------------------------- helpers
const pop = (t, t0, d = 0.22) => clamp((t - t0) / d);
const seq = (t, L) => { let r = L[0][1]; for (const q of L) if (t >= q[0]) r = q[1]; return r; };
const armsMix = (a, b, u) => mix(typeof a === 'string' ? POSES[a] : a, typeof b === 'string' ? POSES[b] : b, ease(u));
const fmt = n => Math.round(n).toLocaleString('en-US');
// the shot's camera on exactly the plate frame that is shown (render.js shows frame floor(k * (n - 1)))
function snap(name, k) {
  const i = SHOTS.findIndex(s => s.name === name), len = (SHOTS[i + 1] ? shotStart(i + 1) : DUR) - shotStart(i), sh = window.MVPLAN.shots.find(s => s.name === name);
  const n1 = Math.max(1, Math.ceil(len * sh.fps)); return mv(name, sh.cam.length === 1 ? 0 : Math.floor(k * n1) / n1);
}
// a point of the scene: d metres ahead of the anchor, s to the right, h up  ->  engine position
function pos(m, d, s, h = 0) { const a = window.MVPLAN.scenes[m.shot.scene].anchor, y = a.yaw; return [a.p[0] - Math.sin(y) * d + Math.cos(y) * s, h, -(a.p[2] - Math.cos(y) * d - Math.sin(y) * s)]; }
const px = (m, d, s, h = 0) => proj(m.c, pos(m, d, s, h));
const ppmAt = (m, d, s) => m.c.f / toCam(m.c, pos(m, d, s, 1))[2];
const who = style => (x, m, d, s, o) => { const p = pos(m, d, s); actor(x, m.c, p[0], p[2], Object.assign({ style }, o), 0); };
const dave = who('dave'), gio = who('buddy');
const bb = (x, m, d, s, h, fn) => billboard(x, m.c, pos(m, d, s, h), fn);
// text in a billboard (y up), h = letter size in metres
function gt(g, s, px0, py0, h, col, max) { g.save(); g.translate(px0, py0); g.scale(h / 100, -h / 100); g.font = '700 100px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 6, max ? max / h * 100 : undefined); g.restore(); }

// ---------------------------------------------------------------- THE CARDBOARD SUBSCRIBER (sprite: front, back, edge)
const KRAFT = '#d3a567', KRAFT_D = '#a87a42', KRAFT_L = '#e6bf87';
function cutSprite(ppu, kind) {
  const w = Math.ceil(1.5 * ppu), h = Math.ceil(2.35 * ppu), mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); return [c, g]; };
  const setup = g => { g.setTransform(ppu, 0, 0, -ppu, w / 2, h - 0.15 * ppu); };
  const rim0 = RIM; RIM = null;
  const [A, ga] = mk(); setup(ga); guy(ga, { style: 'card', mood: 'stare', pose: 'idle' });
  const [S, gs] = mk(); setup(gs); guy(gs, { style: 'card', mood: 'stare', pose: 'idle' }); rbox(gs, -0.4, 0.02, 0.8, 0.95, 0.06, '#000');       // the panel between arms and legs is card too
  RIM = rim0;
  const tint = col => { const [c, g] = mk(); g.drawImage(S, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, h); return c; };
  const ink = tint(INK), kr = tint(kind === 'edge' ? KRAFT_D : KRAFT_L);
  const [O, g] = mk();
  const ring = (im, r) => { for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; g.drawImage(im, Math.cos(a) * r * ppu, Math.sin(a) * r * ppu); } g.drawImage(im, 0, 0); };
  if (kind !== 'edge') ring(ink, 0.095); ring(kr, 0.066);
  if (kind === 'front') g.drawImage(A, 0, 0);
  if (kind === 'back') {
    g.globalCompositeOperation = 'source-atop'; setup(g);
    for (let i = -14; i < 15; i++) line(g, [[i * 0.055, 0], [i * 0.055, 2.2]], 'rgba(120,80,35,.16)', 0.016);          // the ribs of the cardboard
    g.globalCompositeOperation = 'source-over';
    path(g, [[-0.1, 1.05], [0.1, 1.05], [0.2, -0.05], [-0.2, -0.05]], KRAFT, INK, 0.035); line(g, [[0, 1.0], [0, 0]], 'rgba(110,70,30,.5)', 0.02);   // the easel strut
    rbox(g, -0.19, 1.0, 0.38, 0.12, 0.02, '#f3e7c8', INK, 0.022);                                                                                  // tape
    gt(g, 'SUB', 0, 1.7, 0.24, '#5a3a18'); gt(g, 'No. 0512', 0, 1.47, 0.13, '#5a3a18');
  }
  // the stand foot
  setup(g); if (kind !== 'edge') { path(g, [[-0.42, -0.07], [0.42, -0.07], [0.34, 0.06], [-0.34, 0.06]], KRAFT, INK, 0.032); line(g, [[-0.33, -0.005], [0.33, -0.005]], 'rgba(255,240,210,.6)', 0.018); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  return { c: O, ppu, ox: w / 2, oy: h - 0.15 * ppu };
}
const CUT = { far: cutSprite(130, 'front'), front: cutSprite(460, 'front'), back: cutSprite(460, 'back'), edge: cutSprite(460, 'edge') };
function stampX(x, spr, sx, sy, s, rot = 0, wx = 1) { const k = s / spr.ppu; x.save(); x.translate(sx, sy); if (rot) x.rotate(rot); x.scale(wx * k, k); x.drawImage(spr.c, -spr.ox, -spr.oy); x.restore(); }
// one cutout close by; yaw turns it on its foot (PI = we look at the back), rot leans it over
function cutout(x, m, d, s, o = {}) {
  const p = pos(m, d, s), v = toCam(m.c, p); if (v[2] < 0.5) return; const q = scr(m.c, v), S = m.c.f / v[2], yaw = o.yaw || 0, c = Math.cos(yaw), sn = Math.sin(yaw), w = Math.abs(c) < 0.04 ? 0.04 : c;
  if (!o.noShadow) shadow(x, m.c, p[0], p[2], 0.42);
  const T = 0.1, n = 9, dir = sn * T * S;                                                                                   // thickness: the brown edge, stamped behind the face
  for (let i = n; i >= 1; i--) stampX(x, i === n ? CUT.back : CUT.edge, q[0] - dir * i / n + (o.dx || 0), q[1] - (o.h || 0) * S, S, o.rot || 0, Math.abs(w));
  stampX(x, w > 0 ? CUT.front : CUT.back, q[0] + (o.dx || 0), q[1] - (o.h || 0) * S, S, o.rot || 0, Math.abs(w));
}
// the crowd: list of {d, s}, far ones first. f(i, item) may return {dx, dy, rot} in pixels, or null to hide it
function crowdOf(x, m, list, f) {
  list.map((q, i) => { const o = f ? f(q, i) : {}; if (!o) return null; const v = toCam(m.c, pos(m, o.d === undefined ? q.d : o.d, o.s === undefined ? q.s : o.s)); return v[2] < 1 ? null : { v, o }; }).filter(Boolean).sort((a, b) => b.v[2] - a.v[2]).forEach(({ v, o }) => {
    const p = scr(m.c, v), S = m.c.f / v[2]; if (p[0] + (o.dx || 0) < -S || p[0] + (o.dx || 0) > W + S) return;
    x.fillStyle = 'rgba(20,6,34,.28)'; if (!o.rot) { x.beginPath(); x.ellipse(p[0] - 0.12 * S, p[1], 0.55 * S, 0.12 * S, 0, 0, 7); x.fill(); }
    stampX(x, S > 190 ? CUT.front : CUT.far, p[0] + (o.dx || 0), p[1] + (o.dy || 0), S, o.rot || 0);
  });
}
function rows(d0, d1, step, sMax, ds, skip) { const L = []; let r = 0; for (let d = d0; d < d1; d += step * (1 + (d - d0) * 0.02), r++) for (let s = -sMax + (r % 2) * ds / 2; s <= sMax; s += ds) { const q = { d: d + (rnd(r * 31 + s * 7) - 0.5) * 0.15, s: s + (rnd(r * 17 + s * 3) - 0.5) * 0.12 }; if (!skip || !skip(q)) L.push(q); } return L; }

// ---------------------------------------------------------------- THE GIANT BROOM (2D, thick outline like the thumb in 012). (bx, by) = middle of the bristle tips, s = width, lag = tips trail behind
function broom(x, bx, by, s, rot = 0, lag = 0) {
  x.save(); x.translate(bx, by); x.scale(s, s); x.rotate(rot);
  const hg = x.createLinearGradient(-0.06, 0, 0.06, 0); hg.addColorStop(0, '#e8b577'); hg.addColorStop(0.45, '#c98a4a'); hg.addColorStop(1, '#8f5a2a');
  x.beginPath(); x.roundRect(-0.062, -6, 0.124, 5.1, 0.03); x.fillStyle = hg; x.fill(); x.lineWidth = 0.022; x.strokeStyle = INK; x.stroke();
  const at0 = (u, v) => { const half = 0.17 + 0.33 * Math.pow(v, 0.8); return [u * half + lag * v * v, -0.92 + 0.92 * v - (1 - u * u) * 0 + 0.03 * Math.sin(u * 40) * v]; };   // u -1..1 across, v 0 (top) .. 1 (tips)
  const N = 26, L = [], R = []; for (let i = 0; i <= 12; i++) { L.push(at0(-1, i / 12)); R.push(at0(1, i / 12)); }
  const tips = []; for (let i = 0; i <= N; i++) { const p = at0(-1 + 2 * i / N, 1); tips.push([p[0], p[1] + (i % 2 ? -0.045 : 0.015)]); }
  const shape = () => { x.beginPath(); L.concat(tips, R.reverse()).forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); R.reverse(); };
  const sg = x.createLinearGradient(-0.5, 0, 0.5, 0); sg.addColorStop(0, '#ffe08a'); sg.addColorStop(0.5, '#efbb4e'); sg.addColorStop(1, '#c4852c');
  shape(); x.fillStyle = sg; x.fill();
  x.save(); shape(); x.clip(); for (let i = 1; i < N; i++) { const u = -1 + 2 * i / N; x.beginPath(); for (let j = 0; j <= 10; j++) { const p = at0(u + Math.sin(i * 5) * 0.02 * j / 10, j / 10); j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.strokeStyle = i % 3 ? 'rgba(130,78,20,.5)' : 'rgba(255,246,205,.75)'; x.lineWidth = 0.008; x.stroke(); } x.restore();
  shape(); x.lineWidth = 0.024; x.lineJoin = 'round'; x.strokeStyle = INK; x.stroke();
  [0.13, 0.27].forEach(v => { const a = at0(-1, v), b = at0(1, v), y = a[1]; x.beginPath(); x.roundRect(a[0] - 0.012, y - 0.03, b[0] - a[0] + 0.024, 0.055, 0.02); x.fillStyle = '#e8324a'; x.fill(); x.lineWidth = 0.014; x.stroke(); });
  x.beginPath(); x.roundRect(-0.185, -1.03, 0.37, 0.15, 0.05); x.fillStyle = '#16b8b0'; x.fill(); x.lineWidth = 0.024; x.stroke(); x.beginPath(); x.roundRect(-0.15, -1.005, 0.2, 0.03, 0.015); x.fillStyle = 'rgba(255,255,255,.55)'; x.fill();
  x.restore();
}
function dust(x, cx, cy, u, n = 9, w = 420, col = '238,226,206') { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = rnd(i + 2) * 2 - 1, r = 40 + rnd(i) * 46 + u * 70; const px0 = cx + a * w * (0.5 + 0.7 * u), py0 = cy - rnd(i + 7) * 70 - u * 90, R = r * 1.5, al = Math.min(1, u * 6) * (1 - u), g = x.createRadialGradient(px0, py0, 0, px0, py0, R); g.addColorStop(0, `rgba(${col},${0.8 * al})`); g.addColorStop(0.55, `rgba(${col},${0.5 * al})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px0, py0, R, 0, 7); x.fill(); } }

// ---------------------------------------------------------------- UI: one tidy card style, x 60..930, above the faces
function panel(x, w, h, col, k, cx = 495, cy = 400) { const sc = 0.85 + 0.15 * easeOut(k); x.translate(cx, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 1.6); x.fillStyle = 'rgba(16,12,28,.95)'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 46); x.fill(); x.lineWidth = 11; x.strokeStyle = col; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; }
function marker(x, n, sub, k) {
  if (k <= 0) return; x.save(); panel(x, 850, 270, KEYS, k);
  ell(x, -300, 0, 88, 88, KEYS, INK, 10); x.fillStyle = INK; x.font = '700 120px P'; x.fillText(String(n), -300, 8);
  x.fillStyle = '#fff'; x.font = '700 78px P'; x.fillText('MISTAKE ' + n + '/3', 95, -42, 560); x.fillStyle = '#4ff0e0'; x.font = '700 56px P'; x.fillText(sub, 95, 52, 560); x.restore();
}
function counter(x, n, k, col = '#7dff9a', head = 'DAVE\'S SUBSCRIBERS', cy = 380) {
  if (k <= 0) return; x.save(); panel(x, 720, 270, KEYS, k, 495, cy);
  x.fillStyle = '#c9c2e8'; x.font = '700 48px P'; x.fillText(head, 0, -78, 640); x.fillStyle = col; x.font = '700 158px P'; x.fillText(fmt(n), 0, 40); x.restore();
}
const eyeIcon = (x, a, b, r) => { x.beginPath(); x.moveTo(a - r, b); x.quadraticCurveTo(a, b - r * 1.15, a + r, b); x.quadraticCurveTo(a, b + r * 1.15, a - r, b); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); ell(x, a, b, r * 0.38, r * 0.38, INK); ell(x, a - r * 0.12, b - r * 0.12, r * 0.1, r * 0.1, '#fff'); };
const thumbIcon = (x, a, b, s, col) => { x.save(); x.translate(a, b); x.scale(s, s); x.lineJoin = 'round'; x.beginPath(); x.moveTo(-0.45, -0.1); x.lineTo(-0.12, -0.2); x.lineTo(0.02, -0.85); x.quadraticCurveTo(0.35, -0.95, 0.34, -0.55); x.lineTo(0.28, -0.2); x.lineTo(0.72, -0.2); x.quadraticCurveTo(0.95, -0.12, 0.85, 0.1); x.lineTo(0.7, 0.6); x.quadraticCurveTo(0.62, 0.75, 0.45, 0.75); x.lineTo(-0.45, 0.65); x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = 0.12; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.roundRect(-0.85, -0.18, 0.36, 0.92, 0.1); x.fillStyle = '#8f8aa8'; x.fill(); x.stroke(); x.restore(); };
function zeroCard(x, icon, word, k, col = '#ff6b6b') { if (k <= 0) return; x.save(); panel(x, 740, 210, KEYS, k, 495, 330); if (icon === 'eye') eyeIcon(x, -230, 0, 82); else thumbIcon(x, -230, 5, 78, '#ffd9a8'); x.fillStyle = col; x.font = '700 170px P'; x.fillText('0', -65, 14); x.fillStyle = '#fff'; x.font = '700 64px P'; x.fillText(word, 168, 6, 320); x.restore(); }
function typedBox(x, typed, k, t, cy) {
  if (k <= 0) return; x.save(); const sc = 0.85 + 0.15 * easeOut(k); x.translate(495, cy); x.scale(sc, sc); x.globalAlpha = clamp(k * 1.6);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-420, -120, 840, 240, 44); x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; ell(x, -320, 0, 62, 62, '#7b5cf0', INK, 8); x.fillStyle = '#fff'; x.font = '700 66px P'; x.fillText('?', -320, 5);
  x.textAlign = 'left'; x.fillStyle = '#7a7590'; x.font = '700 46px P'; x.fillText('HOW MANY OF 1,000 WATCH?', -230, -52, 610); x.fillStyle = typed ? INK : '#aaa6b8'; x.font = '700 78px P'; const s = typed || 'your number'; x.fillText(s, -230, 40, 600);
  const w = typed ? x.measureText(typed).width : 0; if (Math.sin(t * 8) > -0.2) { x.fillStyle = '#2f6fe0'; x.fillRect(-224 + w, 0, 8, 80); } x.restore();
}
function askCard(x, n, s, t, t0, cy, col) {
  if (t < t0) return; const e = easeOut((t - t0) / 0.38); x.save(); x.globalAlpha = clamp((t - t0) / 0.12); panel(x, 860, 160, col, 1, 495 + (1 - e) * 260, cy); x.globalAlpha = clamp((t - t0) / 0.15);
  ell(x, -345, 0, 56, 56, col, INK, 8); x.fillStyle = INK; x.font = '700 72px P'; x.fillText(String(n), -345, 5); x.fillStyle = '#fff'; x.font = '700 62px P'; x.fillText(s, 60, 5, 640); x.restore();
}
function confetti(x, u, n = 46) { if (u < 0) return; const cols = ['#ff5a5a', '#ffd34d', '#4ff0e0', '#b49cff', '#7dffa0']; for (let i = 0; i < n; i++) { const v = u + rnd(i + 11) * 0.9, a = 60 + rnd(i) * 860 + Math.sin(v * 2.4 + i) * 40, b = -260 + v * (330 + rnd(i + 3) * 190) + rnd(i + 5) * 900; if (b > 1800 || (a > 470 && b > 640 && b < 1060)) continue; x.save(); x.translate(a, b); x.rotate(v * 2.5 + i); x.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(v * 4 + i))); x.fillStyle = cols[i % 5]; x.beginPath(); x.roundRect(-15, -9, 30, 18, 4); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(23,18,25,.55)'; x.stroke(); x.restore(); } }

// ---------------------------------------------------------------- props in metres (y up)
// the SUB SHOP kiosk: 1.16 wide, 2.1 high; button on the ledge at (KB[0], KB[1])
const KB = [-0.24, 1.13];
function kiosk(g, o) {
  const w = 0.58, grad = (a, b) => { const q = g.createLinearGradient(-w, 0, w, 0); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  rbox(g, -w - 0.04, 0, 2 * w + 0.08, 0.1, 0.03, '#26304d', INK, 0.035);
  rbox(g, -w, 0.08, 2 * w, 0.94, 0.05, grad('#4f7bff', '#2f52c8'), INK, 0.042);                                             // lower cabinet
  rbox(g, -w + 0.09, 0.17, 2 * w - 0.18, 0.53, 0.05, '#fff6e4', INK, 0.028); gt(g, 'SUBS', 0, 0.575, 0.17, INK); gt(g, '1,000', 0, 0.35, 0.28, '#e8324a');
  rbox(g, -w + 0.05, 1.0, 2 * w - 0.1, 0.85, 0.02, grad('#24386f', '#1a2850'), INK, 0.035);                                 // back wall
  rbox(g, -w + 0.1, 1.33, 2 * w - 0.2, 0.44, 0.05, '#0f1420', INK, 0.03); gt(g, 'SUBSCRIBERS', 0, 1.655, 0.085, '#c9c2e8'); gt(g, fmt(o.n), 0, 1.48, 0.27, o.n > 51 ? '#7dff9a' : '#ffd34d');
  rbox(g, -w - 0.06, 0.95, 2 * w + 0.12, 0.1, 0.035, '#ffd34d', INK, 0.035);                                                // ledge
  const p = o.press || 0; path(g, [[KB[0] - 0.27, 1.04], [KB[0] + 0.27, 1.04], [KB[0] + 0.23, 1.1], [KB[0] - 0.23, 1.1]], '#e9edf5', INK, 0.028);
  const top = 1.1 + 0.15 * (1 - 0.6 * p); g.beginPath(); g.moveTo(KB[0] - 0.2, 1.09); g.lineTo(KB[0] - 0.2, top - 0.04); g.bezierCurveTo(KB[0] - 0.18, top + 0.055, KB[0] + 0.18, top + 0.055, KB[0] + 0.2, top - 0.04); g.lineTo(KB[0] + 0.2, 1.09); g.closePath(); g.fillStyle = '#ff3547'; g.fill(); g.lineWidth = 0.03; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); ell(g, KB[0] - 0.04, top + 0.0, 0.055, 0.013, 'rgba(255,255,255,.75)');
  gt(g, 'BUY', 0.29, 1.18, 0.16, '#ffd34d');
  // awning and sign
  const n = 7, sw = (2 * w + 0.16) / n; for (let i = 0; i < n; i++) { const a = -w - 0.08 + i * sw; g.beginPath(); g.moveTo(a + 0.02, 1.93); g.lineTo(a + sw - 0.0, 1.93); g.lineTo(a + sw, 1.82); g.arc(a + sw / 2, 1.82, sw / 2, 0, Math.PI, true); g.closePath(); g.fillStyle = i % 2 ? '#fff6e4' : '#ff7a59'; g.fill(); g.lineWidth = 0.024; g.strokeStyle = INK; g.stroke(); }
  rbox(g, -w - 0.03, 1.9, 2 * w + 0.06, 0.27, 0.06, '#ffd34d', INK, 0.04); gt(g, 'SUB SHOP', 0, 2.035, 0.2, INK);
}
function kioskAt(x, m, d, s, o) { const p = pos(m, d, s); shadow(x, m.c, p[0], p[2], 0.75); bb(x, m, d, s, 0, g => kiosk(g, o)); }
// a white glove on a black arm in screen pixels: from (x0, y0) outside the frame to the hand; finger = angle of the pointing finger
function glove(x, x0, y0, a, b, s, finger) { line(x, [[x0, y0], [a, b]], INK, s * 0.62); if (finger !== undefined) { const f = [a + Math.cos(finger) * s * 1.5, b + Math.sin(finger) * s * 1.5]; line(x, [[a, b], f], INK, s * 0.72); line(x, [[a, b], f], '#fff', s * 0.42); } ell(x, a, b, s * 0.72, s * 0.68, '#fff', INK, s * 0.16); }
function paddle(g, half = 0) { // the DON'T paddle: grip at (0, 0). half: 0 whole, -1 left piece, 1 right piece
  if (half <= 0 || half === 0) line(g, [[0, -0.12], [0, 0.42]], INK, 0.085), line(g, [[0, -0.12], [0, 0.42]], '#c98a4a', 0.045);
  g.save(); if (half) { const z = [[0, 0.3], [0.05, 0.42], [-0.04, 0.54], [0.05, 0.68], [0, 0.95]]; g.beginPath(); g.moveTo(half * 1, 0.2); z.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(half * 1, 1.0); g.closePath(); g.clip(); }
  rbox(g, -0.46, 0.38, 0.92, 0.46, 0.09, '#ff3547', INK, 0.045); rbox(g, -0.4, 0.44, 0.8, 0.34, 0.05, null, '#fff', 0.018); gt(g, 'DON\'T', 0, 0.61, 0.25, '#fff'); g.restore();
  if (half) { const z = [[0, 0.38], [0.05, 0.46], [-0.04, 0.56], [0.05, 0.69], [0, 0.84]]; g.beginPath(); z.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = INK; g.lineWidth = 0.035; g.stroke(); }
}
function notice(g, w = 0.74, h = 0.6) { rbox(g, -w / 2, -h / 2, w, h, 0.03, '#fffaf0', INK, 0.035); rbox(g, -w / 2 + 0.04, h / 2 - 0.17, w - 0.08, 0.13, 0.02, '#ff3547'); gt(g, 'NOTICE', 0, h / 2 - 0.105, 0.1, '#fff'); gt(g, 'FAKE SUBS', 0, 0.02, 0.125, INK, w - 0.1); gt(g, 'BANNED', 0, -0.15, 0.155, '#e8324a', w - 0.1); }
function paperHat(g) { path(g, [[-0.5, 0], [0.5, 0], [0, 0.52]], '#fffaf0', INK, 0.036); path(g, [[-0.56, -0.05], [0.56, -0.05], [0.44, 0.15], [-0.44, 0.15]], '#f0e7d3', INK, 0.034); gt(g, 'BANNED', 0, 0.05, 0.14, '#e8324a'); line(g, [[0, 0.2], [0, 0.46]], 'rgba(90,80,70,.35)', 0.014); }
function pigeon(g, t, wing = 0, peck = 0) { // feet at (0, 0)
  line(g, [[-0.04, 0], [-0.03, 0.09]], '#ff7a59', 0.022); line(g, [[0.05, 0], [0.04, 0.09]], '#ff7a59', 0.022);
  path(g, [[0.16, 0.2], [0.4, 0.23], [0.38, 0.14], [0.14, 0.11]], '#6d7891', INK, 0.02); ell(g, 0.02, 0.18, 0.2, 0.125, '#9aa6bf', INK, 0.026);
  g.save(); g.translate(-0.13, 0.25); g.rotate(peck * 0.9); path(g, [[-0.16, 0.13], [-0.27, 0.09], [-0.15, 0.07]], '#ffb13b', INK, 0.014); ell(g, -0.07, 0.03, 0.075, 0.1, '#4fae96', null); ell(g, -0.07, 0.11, 0.09, 0.085, '#7f8ba6', INK, 0.024); ell(g, -0.1, 0.13, 0.026, 0.026, '#ffd34d', INK, 0.01); ell(g, -0.105, 0.13, 0.01, 0.01, INK); g.restore();
  g.save(); g.translate(0.06, 0.22); g.rotate(-wing * 1.5); path(g, [[-0.08, 0.03], [0.24, 0.05], [0.2, -0.06], [0.0, -0.09]], '#7f8ba6', INK, 0.022); line(g, [[0.05, -0.05], [0.2, -0.01]], '#4d566d', 0.022); g.restore();
}
function mic(g, a, b) { line(g, [[a, b - 0.05], [a + 0.02, b - 0.2]], INK, 0.09); ell(g, a, b + 0.06, 0.1, 0.105, '#8d95a8', INK, 0.034); line(g, [[a - 0.07, b + 0.06], [a + 0.07, b + 0.06]], INK, 0.016); ell(g, a, b - 0.08, 0.08, 0.08, '#fff', INK, 0.034); }
const lines3 = (x, a, b, r, a0, k) => { for (let i = -1; i < 2; i++) { const q = a0 + i * 0.5; line(x, [[a + Math.cos(q) * r, b + Math.sin(q) * r], [a + Math.cos(q) * (r + 46 * k), b + Math.sin(q) * (r + 46 * k)]], '#fff', 11); } };
const tears = (x, m, d, s, t) => [-1, 1].forEach(q => { for (let i = 0; i < 2; i++) { const u = (t * 1.1 + i / 2 + (q > 0 ? 0.25 : 0)) % 1, S = ppmAt(m, d, s), p = px(m, d, s, 1.5 - u * 0.5); ell(x, p[0] + q * (0.2 + 0.14 * u) * S, p[1], 0.032 * S, 0.05 * S, '#8fd8ff', INK, 4); } });

// ---------------------------------------------------------------- crowds
const AVE = rows(9.5, 62, 1.25, 7.2, 0.98), GIOBACK = rows(9, 40, 1.3, 7, 1.0), MKT = rows(9.4, 26, 1.25, 4.4, 0.98), LOW = rows(8.2, 22, 1.2, 6, 0.98), SWP = rows(9.2, 27, 1.15, 7.5, 0.95);
const calm = (t, i = 0) => Math.sin(t * 2.2 + i) * 0.018;   // breathing instead of hopping

const SH = (name, from, f, o = {}) => ({ from, name, capY: o.capY || 1280, draw(t, lt, k) { const m = snap(name, k); return { c: m.c, bg: x => { window.PLATE_F = 0; mvPlate(x, m); }, fg: x => f(x, m, t, lt, k) }; } });
const shotColors = []; const paint = (a, b, c) => { for (let i = a; i <= b; i++) shotColors.push([i, c]); };
paint(4, 9, C_DAVE); paint(15, 19, C_GIO); paint(20, 20, C_DAVE); paint(25, 31, C_GIO); paint(32, 34, C_DAVE); paint(48, 50, C_DAVE); paint(51, 57, C_GIO); paint(58, 70, C_DAVE);
[10, 11, 21, 22, 40, 41].forEach(i => shotColors.push([i, KEYS])); shotColors.push([39, '#ffc98a']);

const SWEEP = [27.36, 29.72];   // the broom crosses the street
const bxAt = t => lerp(1720, -760, clamp((t - SWEEP[0]) / (SWEEP[1] - SWEEP[0])));

episode({
  title: 'BOUGHT\n1,000 SUBS',
  titleEnd: 2.75,
  tail: 0.32,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: shotColors,
  shots: [
    // ===== HOOK: the button is already down, the counter runs 51 -> 1,051 =====
    SH('hook', 0, (x, m, t) => {
      const n = 51 + 1000 * ease((t + 0.12) / 2.1), pr = t < 0.3 ? 1 : 1 - ease((t - 0.3) / 0.25);
      confetti(x, t);                                        // behind Dave, so nothing lands on his face
      kioskAt(x, m, 5.6, 0.5, { n, press: pr });
      const lift = ease((t - 0.35) / 0.4), cheer = ease((t - 1.75) / 0.4), ar = [[-0.52, 0.9, -0.24, 0.7], [0.5, 1.02 + 0.12 * lift, 0.86 - 0.1 * lift, 1.2 + 0.2 * lift]];
      dave(x, m, 5.5, -0.56, { arms: armsMix(ar, [[-0.62, 1.1, -0.66, 1.42], [0.58, 1.1, 0.72, 1.42]], cheer), mood: seq(t, [[0, 'smug'], [1.0, 'happy'], [1.8, 'laugh']]), look: [0.75, 0.1], tilt: 0.05 + calm(t) });
    }),
    // ===== "Everyone says don't." =====
    SH('dont', W_.dont, (x, m, t, lt) => {
      const inn = easeOut(lt / 0.45), S = ppmAt(m, 7, 1.2), sw = Math.sin(lt * 5) * 0.12;
      dave(x, m, 7, 0.97, { pose: 'hips', mood: seq(lt, [[0, 'neutral'], [0.6, 'smug'], [1.25, 'proud']]), look: [lerp(-0.6, 0.9, ease((lt - 0.35) / 0.4)), 0.3], tilt: calm(t) - 0.02 });
      glove(x, -80, 700, lerp(-120, 90, inn), 860, 62, -0.5 + sw); glove(x, -80, 1130, lerp(-120, 120, easeOut((lt - 0.2) / 0.45)), 1060, 62, -0.35 - sw); 
      const a = lerp(1250, 805, inn), b = 1090; line(x, [[1160, 1420], [a, b]], INK, 46); x.save(); x.translate(a, b); x.scale(S * 0.76, -S * 0.76); x.rotate(-sw * 0.5 + 0.06); paddle(x); x.restore(); ell(x, a, b, 50, 48, '#fff', INK, 13);
    }),
    // ===== "Everyone is wrong!" he snaps the paddle in two =====
    SH('wrong', W_.wrong, (x, m, t, lt) => {
      const tb = at(W_.wrong + 2) - 0.02, u = t - tb, br = u > 0, D = 6, S0 = -0.32;
      kioskAt(x, m, 7.6, 0.72, { n: 1051, press: 0 });
      const open = br ? easeOut(u / 0.25) : 0, ha = [[-0.5, 0.98, -0.2 - 0.38 * open, 0.98 + 0.12 * open], [0.5, 0.98, 0.2 + 0.38 * open, 0.98 + 0.12 * open]];
      dave(x, m, D, S0, { arms: ha, mood: br ? 'laugh' : 'smug', look: [0, br ? 0 : -0.5], tilt: calm(t) + (br ? -0.05 * open : 0), hold: g => {
        if (!br) { g.save(); g.translate(0, 0.5 + 0.03 * Math.sin(t * 24) * ease((t - tb + 0.3) / 0.3)); paddle(g); g.restore(); [-1, 1].forEach(s => ell(g, s * 0.3, 1.0, 0.082, 0.082, '#fff', INK, 0.034)); }
      } });
      if (br) [-1, 1].forEach(s => bb(x, m, D - 0.2, S0, 0, g => { const fall = Math.max(0.12, 0.5 + 0.9 * u - 3.4 * u * u), rest = fall <= 0.12; g.translate(s > 0 ? 0.12 + Math.min(u, 0.55) * 0.45 : -0.12 + Math.min(u, 0.55) * 0.45, fall); g.rotate(-s * Math.min(u, 0.55) * 2.7); g.translate(0, -0.12); if (!rest || true) paddle(g, s); }));
      if (br && u < 0.3) { const q = px(m, D, S0, 1.1); lines3(x, q[0], q[1] - 60, 130, -Math.PI / 2, 1 - u / 0.3); }
    }),
    // ===== MISTAKE 1: they come =====
    SH('m1a', W_.m1a, (x, m, t, lt) => {
      crowdOf(x, m, AVE, (q, i) => { const u = ease((lt + 0.2 - rnd(i) * 0.5) / 1.5); return q.d < 24 ? null : { d: q.d + 30 * (1 - u) }; });
      dave(x, m, 6, 0, { arms: armsMix('hips', [[-0.62, 1.05, -0.95, 1.28], [0.62, 1.05, 0.95, 1.28]], (lt - 0.25) / 0.5), mood: seq(lt, [[0, 'happy'], [0.75, 'smug']]), look: [lerp(-0.8, 0.5, ease(lt / 1.2)), 0.1], tilt: calm(t) });
      marker(x, 1, 'BUY FAKE SUBS', pop(lt, 0.02));
    }),
    SH('m1b', W_.m1b, (x, m, t, lt) => {
      const T = 2.35, u0 = clamp(lt / T);
      crowdOf(x, m, AVE, (q, i) => { const start = q.d >= 24 ? -1 : 0.1 + (24 - q.d) / 15 * 1.35 + rnd(i + 5) * 0.3, u = ease((lt - start) / 0.75); if (u <= 0) return null; if (Math.abs(q.s) < 0.75 && q.d < 11) return null; const sd = q.s < 0 ? -1 : 1; return { s: q.s + sd * (1 - u) * 11 }; });
      dave(x, m, 7, 0, { arms: armsMix('hips', [[-0.6, 1.25, -0.72, 1.62], [0.6, 1.25, 0.72, 1.62]], (lt - 1.6) / 0.5), mood: seq(lt, [[0, 'smug'], [1.0, 'happy'], [2.0, 'laugh']]), look: [Math.sin(lt * 2.1) * 0.9, 0], tilt: calm(t) });
      counter(x, 51 + 1000 * ease((lt - 0.55) / (T - 0.55)), pop(lt, 0.02));
    }),
    SH('gio', W_.gio, (x, m, t, lt) => {
      crowdOf(x, m, GIOBACK);
      const up = easeOut((lt - 0.1) / 0.5);
      gio(x, m, 4.8, -0.42, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.46, 0.86 + 0.08 * up, 0.68, 0.7 + 0.42 * up]], mood: seq(lt, [[0, 'neutral'], [1.3, 'smug']]), look: [seq(lt, [[0, 0], [1.3, 0.7]]), 0], tilt: calm(t), hold: g => { g.save(); g.translate(0.7, 1.04 + 0.42 * up); g.rotate(-0.05 + calm(t)); notice(g); g.restore(); ell(g, 0.68, 0.7 + 0.42 * up, 0.08, 0.08, '#fff', INK, 0.034); } });
    }),
    // ===== "Genius." the notice becomes a hat =====
    SH('genius', W_.dave1, (x, m, t, lt) => {
      crowdOf(x, m, GIOBACK);
      const fold = clamp((lt - 0.4) / 0.3), up = ease((lt - 0.62) / 0.32), on = up >= 1, hy = lerp(1.05, 1.98, up);
      const h = lerp(0.76, 1.98, up);
      dave(x, m, 5, 0, { arms: on ? armsMix([[-0.6, 1.4, -0.44, 1.95], [0.6, 1.4, 0.44, 1.95]], 'hips', (lt - 1.0) / 0.35) : [[-0.5 - 0.1 * up, 0.9 + 0.5 * up, -0.32 - 0.12 * up, 0.78 + 1.17 * up], [0.5 + 0.1 * up, 0.9 + 0.5 * up, 0.32 + 0.12 * up, 0.78 + 1.17 * up]], mood: seq(lt, [[0, 'neutral'], [0.45, 'happy'], [0.98, 'proud'], [1.45, 'smug']]), look: [0, on ? 0 : -0.7 + up], tilt: calm(t), hold: g => { g.save(); g.translate(0, h); if (fold < 0.5) { g.scale(1, 1 - fold * 1.2); notice(g, 0.7, 0.56); } else { g.scale(1, 0.4 + (fold - 0.5) * 1.2); paperHat(g); } g.restore(); } });
      if (lt > 1.0) { const q = px(m, 5, 0, 2.35); sparkle(x, q[0] + 210, q[1] + 10, 26 * clamp((lt - 1.0) / 0.2), t * 0.5); }
    }),
    // ===== MISTAKE 2: the show =====
    SH('m2a', W_.m2a, (x, m, t, lt) => {
      crowdOf(x, m, MKT);
      const wk = clamp(lt / 0.8), s = lerp(-1.5, 0, ease(wk)), go = wk < 1;
      dave(x, m, 7, s, { arms: go ? [[-0.4, 0.86, -0.3, 0.62], [0.42, 0.88, 0.24, 1.12]] : armsMix([[-0.4, 0.86, -0.3, 0.62], [0.42, 0.88, 0.24, 1.12]], [[-0.62, 1.1, -0.92, 1.36], [0.42, 0.88, 0.24, 1.12]], (lt - 0.8) / 0.3), walk: go ? lt * 9 : undefined, mood: go ? 'smug' : 'happy', look: [go ? 0.6 : 0, 0.1], tilt: calm(t), hold: g => mic(g, 0.24, 1.18) });
      marker(x, 2, 'NOBODY WATCHES', pop(lt, 0.02));
    }),
    SH('m2b', W_.m2b, (x, m, t, lt) => {
      crowdOf(x, m, MKT.filter(q => q.d > 7.2)); [[7.2, -1.05], [7.2, 1.0], [6, -0.02]].forEach(q => cutout(x, m, q[0], q[1]));
      const u = ease(lt / 0.62), land = lt > 0.62;   // the pigeon lands on his head; he does not blink
      bb(x, m, 5.95, -0.02 + (1 - u) * 1.9, 2.02 + (1 - u) * 0.35, g => { g.scale(1.25, 1.25); pigeon(g, t, land ? 0 : 0.5 + 0.5 * Math.sin(lt * 34), land && ((lt > 0.88 && lt < 1.0) || (lt > 1.12 && lt < 1.24)) ? 1 : 0); });
      zeroCard(x, 'eye', 'WATCHING', pop(lt, 0.02));
    }),
    SH('guess', W_.guess, (x, m, t, lt) => {
      crowdOf(x, m, MKT);
      const ty = at(W_.type) - 0.02, w = t > ty; const full = 'my number: ', a = ease((t - ty) / 0.35);
      gio(x, m, 5.2, 0, { arms: armsMix([[-0.44, 0.94, -0.2, 0.86], [0.5, 1.0, 0.26, 1.24]], [[-0.36, 0.88, -0.38, 0.62], [0.6, 1.2, 0.66, 1.68]], a), mood: seq(lt, [[0, 'neutral'], [0.7, 'smug'], [1.45, 'happy']]), look: [seq(lt, [[0, -0.7], [0.75, 0.7], [1.42, 0]]), w ? 0.8 : 0.3], tilt: calm(t) + (w ? 0 : 0.06) });
      typedBox(x, w ? full.slice(0, Math.floor(clamp((t - ty - 0.1) / 0.5) * full.length)) : '', pop(lt, 0.05), t, 400);
    }),
    // ===== "Hello? Anyone?" =====
    SH('hello', W_.hello, (x, m, t, lt) => {
      crowdOf(x, m, MKT);
      const l2 = t - at(W_.anyone) + 0.02, ear = ease(l2 / 0.3), wv = Math.sin(lt * 8.5);
      cutout(x, m, 4.9, 0.62);
      dave(x, m, 4.6, -0.42, { arms: armsMix([[-0.36, 0.88, -0.38, 0.62], [0.52, 1.2, 0.68 + wv * 0.1, 1.62]], [[-0.36, 0.88, -0.38, 0.62], [0.62, 1.2, 0.5, 1.56]], ear), mood: seq(lt, [[0, 'happy'], [0.55, 'neutral'], [0.98, 'worried']]), look: [0.95, 0.05], tilt: calm(t) - 0.12 * ear, lean: 0.1 * ear });
    }),
    // ===== "Like?" ... zero =====
    SH('like', W_.like, (x, m, t, lt) => {
      crowdOf(x, m, MKT);
      const z = t - at(W_.zeroL), dr = ease((z - 0.1) / 0.45);
      dave(x, m, 4.4, 0, { arms: [[-0.34, 0.84, -0.36, 0.6], [0.56, 0.9 - 0.06 * dr, 0.62 - 0.12 * dr, 1.22 - 0.56 * dr]], mood: seq(z, [[-9, 'happy'], [-0.45, 'laugh'], [0.12, 'shock'], [0.75, 'worried']]), look: [z < 0.6 ? 0 : 0.8, z < 0 ? 0.2 : (z < 0.6 ? 0.9 : -0.4)], tilt: calm(t) + 0.08 * dr, lean: 0, hold: g => { if (dr < 0.6) { const hx = 0.62 - 0.12 * dr, h = 1.22 - 0.56 * dr; line(g, [[hx, h + 0.04], [hx, h + 0.19]], INK, 0.09); line(g, [[hx, h + 0.04], [hx, h + 0.185]], '#fff', 0.045); ell(g, hx, h, 0.082, 0.082, '#fff', INK, 0.03); } } });
      zeroCard(x, 'thumb', 'LIKES', pop(z, -0.12));
    }),
    // ===== the discovery: knock knock, it turns round: cardboard =====
    SH('tap', W_.zeroC, (x, m, t, lt) => {
      crowdOf(x, m, MKT);
      const tc = at(W_.card) - 0.08, kn = [0.32, 0.62, 0.92].reduce((a, q) => { const u = (lt - q) / 0.16; return a + (u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0); }, 0), turn = ease((t - tc) / 0.62), push = clamp((t - tc) / 0.3) * (1 - clamp((t - tc - 0.45) / 0.3));
      cutout(x, m, 5.4, 0.42, { yaw: Math.PI * 1.0 * turn - 0.0, rot: kn * 0.02 });
      gio(x, m, 5.2, -0.62, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.42, 1.12, 0.6 + 0.07 * kn + 0.1 * push, 1.24]], mood: seq(t, [[0, 'neutral'], [tc + 0.55, 'smug']]), look: [t > tc + 0.75 ? 0 : 0.95, 0.1], tilt: calm(t) + (turn > 0 ? 0 : 0.05) });
      if (kn > 0.3) { const q = px(m, 5.2, -0.62, 1.24), S = ppmAt(m, 5.2, -0.62); lines3(x, q[0] + 0.62 * S, q[1], 70, -0.9, kn); }
      if (t > tc + 0.62) { const q = px(m, 5.4, 0.42, 1.9); dust(x, q[0], px(m, 5.4, 0.42, 0)[1], clamp((t - tc - 0.6) / 0.6), 5, 150); }
    }),
    // ===== MISTAKE 3: a shadow =====
    SH('m3a', W_.m3a, (x, m, t, lt) => {
      crowdOf(x, m, LOW);
      const sh = ease((lt - 0.35) / 0.6);
      dave(x, m, 5.5, 0, { arms: armsMix([[-0.62, 1.05, -0.98, 1.2], [0.62, 1.05, 0.98, 1.2]], 'idle', (lt - 0.6) / 0.35), mood: seq(lt, [[0, 'proud'], [0.55, 'neutral'], [0.85, 'shock']]), look: [lt > 0.55 ? 0.6 : 0, lt > 0.55 ? 1 : 0], tilt: calm(t) });
      const g = x.createLinearGradient(1080, 0, lerp(1300, -200, sh), 0); g.addColorStop(0, `rgba(18,6,40,${0.55 * sh})`); g.addColorStop(1, 'rgba(18,6,40,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      marker(x, 3, 'THEY DON\'T COUNT', pop(lt, 0.02));
    }),
    // ===== the giant broom takes all of them, 1,051 -> 51 =====
    SH('sweep', W_.sweep, (x, m, t, lt) => {
      const bx = bxAt(t), w = 980, by = 1330, u = clamp((t - SWEEP[0]) / (SWEEP[1] - SWEEP[0])), rot = -0.2 + 0.1 * u, run = u > 0 && u < 1;
      crowdOf(x, m, SWP, (q, i) => {
        const p = px(m, q.d, q.s), S = ppmAt(m, q.d, q.s), edge = bx - w * (0.17 + 0.33 * clamp((p[1] - by) / (w * 0.92) + 1)) + 30, dx = p[0] - edge;
        if (dx <= 0) return {}; const ov = dx / 260, tum = clamp(ov) * (0.55 + rnd(i) * 0.6), j = 30 + rnd(i + 9) * 230;
        return { dx: -dx - j * clamp(ov), dy: -Math.abs(Math.sin(ov * 1.4 + i)) * 0.5 * S * clamp(ov), rot: -tum - Math.sin(ov * 1.1 + i) * 0.35 * clamp(ov) };
      });
      if (run) for (let i = 0; i < 4; i++) dust(x, bx - 260 + i * 170, by + 20, (t * 1.5 + i / 4) % 1, 4, 120);
      if (u < 1) broom(x, bx, by, w, rot, 0.16 * (run ? 1 : 0));
      if (t > SWEEP[1] - 0.35) dust(x, 420, 1050, clamp((t - SWEEP[1] + 0.35) / 1.1), 10, 420);
      dave(x, m, 6.9, 0.62, { arms: armsMix('idle', [[-0.6, 1.2, -0.92, 1.4], [0.5, 1.2, 0.34, 1.7]], (lt - 0.55) / 0.35), mood: seq(lt, [[0, 'worried'], [0.7, 'shock']]), look: [clamp((bx - 640) / 400, -1, 1), 0.3], tilt: calm(t) });
      counter(x, 1051 - 1000 * ease((u - 0.2) / 0.62), 1, u > 0.2 ? '#ff6b6b' : '#7dff9a');
    }),
    // ===== "My thousand friends!" =====
    SH('cling', W_.cling, (x, m, t, lt) => {
      const pull = ease((lt - 0.75) / 0.9), s = 0.12 - 0.3 * pull, lean = 0.1 * pull + Math.sin(lt * 5) * 0.015, D = 5;
      const q = px(m, D, s); if (pull > 0.05) dust(x, q[0] + 230, q[1] + 10, (lt * 1.6) % 1, 5, 160);
      dave(x, m, D, s - 0.46, { arms: [[-0.3, 0.9, 0.1, 0.8], [0.3, 0.9, 0.3, 0.8]], mood: seq(lt, [[0, 'shock'], [0.5, 'worried'], [1.25, 'effort']]), look: [0.6, 0.2], tilt: 0.16 + calm(t), lean: 0.06 });
      cutout(x, m, D - 0.1, s + 0.3, { rot: lean * 0.8 });
      // his arms go round the cutout
      bb(x, m, D - 0.2, s - 0.46, 0, g => { [[[0.2, 1.07], [0.6, 1.16], [1.06, 1.0]], [[0.12, 0.92], [0.5, 0.74], [1.02, 0.74]]].forEach(a => { line(g, a, INK, 0.085); ell(g, a[2][0], a[2][1], 0.088, 0.088, '#fff', INK, 0.034); }); });
      tears(x, m, D, s - 0.42, t);
      broom(x, lerp(1560, 1210, ease(lt / 0.8)) - 60 * pull, 1540, 860, 0.16, 0.05);
    }),
    // ===== 51 REAL ONES =====
    SH('real', W_.real, (x, m, t, lt) => {
      [11, 11, 10, 10, 9].forEach((n, r) => { const d = 13.6 - r * 1.15; for (let i = 0; i < n; i++) { const j = r * 11 + i, wv = Math.sin(t * 4.2 + j * 1.7) * 0.1, k = j % 3; dummy(x, m, d, (i - (n - 1) / 2) * (0.62 + 0.0 * r) * (d / 11 + 0.05), { style: 'f' + (j * 3 % 7), arms: k === 0 ? [[-0.34, 0.84, -0.36, 0.6], [0.62, 1.2, 0.7 + wv, 1.66]] : (k === 1 ? [[-0.6, 1.25, -0.6 + wv, 1.7], [0.6, 1.25, 0.6 + wv, 1.7]] : [[-0.5, 0.95, -0.1 + wv * 0.4, 1.0], [0.5, 0.95, 0.1 - wv * 0.4, 1.0]]), mood: j % 4 === 1 ? 'laugh' : 'happy', tilt: Math.sin(t * 2.6 + j) * 0.06 }); } });
      gio(x, m, 4.9, -0.78, { arms: armsMix('hips', [[-0.36, 0.88, -0.38, 0.62], [0.55, 1.1, 0.88, 1.32]], (lt - 0.1) / 0.4), mood: seq(lt, [[0, 'neutral'], [0.8, 'happy']]), look: [seq(lt, [[0, 0.8], [1.0, 0]]), 0.1], tilt: calm(t) });
      counter(x, 51, pop(lt, 0.02), '#7dff9a', 'REAL SUBSCRIBERS');
    }),
    // ===== the payoff =====
    SH('right', W_.right, (x, m, t, lt) => {
      const pat = lt > 0.35 ? Math.abs(Math.sin((lt - 0.35) * 5.2)) * 0.07 : 0;
      dave(x, m, 4.8, -0.52, { pose: 'idle', mood: seq(lt, [[0, 'worried'], [0.95, 'neutral']]), look: [lt > 0.95 ? 0.8 : 0, lt > 0.95 ? 0.2 : -0.7], tilt: -0.06 - calm(t) - pat * 0.6 });
      gio(x, m, 4.7, 0.5, { arms: [[-0.5, 1.12, -0.7, 1.1 + pat], [0.36, 0.88, 0.38, 0.62]], mood: seq(lt, [[0, 'proud'], [0.8, 'smug']]), look: [-0.8, 0.0], tilt: calm(t) + 0.03 });
    }),
    // ===== THE ASKS =====
    SH('asks', W_.sub, (x, m, t, lt) => {
      const t1 = at(W_.sub) - 0.02, t2 = at(W_.type2) + 0.3, t3 = at(W_.send), hug = ease((t - t3) / 0.35);
      cutout(x, m, 6.95, 0.62 - 0.12 * hug, { rot: -0.05 * hug });
      dave(x, m, 6.85, -0.45 + 0.1 * hug, { arms: t < t2 ? armsMix('idle', [[-0.34, 0.84, -0.36, 0.6], [0.6, 1.25, 0.6, 1.72]], (t - t1) / 0.3) : armsMix([[-0.34, 0.84, -0.36, 0.6], [0.6, 1.25, 0.6, 1.72]], [[-0.34, 0.84, -0.36, 0.6], [0.55, 1.1, 0.9, 1.06]], (t - t3) / 0.35), mood: seq(t, [[0, 'happy'], [t2 + 0.2, 'smug'], [t3 + 0.1, 'laugh']]), look: [t > t3 ? 0.8 : 0.2, t > t3 ? 0 : 0.9], tilt: calm(t) });
      askCard(x, 1, 'SUBSCRIBE', t, t1, 300, '#ff6b6b'); askCard(x, 2, 'TYPE YOUR NUMBER', t, t2, 490, KEYS); askCard(x, 3, 'SEND IT TO A FRIEND', t, t3, 680, '#4ff0e0');
    }),
    // ===== LOOP: his finger is above the button again, Gio holds his arm; the cut goes to frame 0 (button down) =====
    SH('loop', W_.loop, (x, m, t, lt, k) => {
      const go = ease((lt - 0.35) / 0.45), st = Math.sin(lt * 11) * 0.02 * (1 - go);
      kioskAt(x, m, 5.6, 0.5, { n: 51, press: 0 });
      gio(x, m, 5.75, -1.22 + 0.06 * go, { arms: [[-0.36, 0.88, -0.38, 0.62], [0.34, 1.0, 0.47 + st, 0.98]], mood: 'worried', look: [0.9, 0], tilt: 0.05, lean: -0.05 });
      dave(x, m, 5.5, -0.56, { arms: [[-0.4, 1.06, -0.52 + st, 0.98], [0.5, 1.22 - 0.1 * go, 0.86, 1.52 - 0.24 * go]], mood: 'smug', look: [0.85, 0.0], tilt: 0.05 + st });
      bb(x, m, 5.4, -1.22 + 0.06 * go, 0, g => ell(g, 0.27 + st, 1.0, 0.085, 0.085, '#fff', INK, 0.034));
    }),
  ],
  sfx: () => [
    ['click', 0.08, 0.4], ['whoosh', at(W_.m1b) + 0.35, 0.35], ['pop', at(W_.type), 0.4], ['bonk', at(W_.zeroC) + 0.28, 0.3], ['whoosh', SWEEP[0] + 0.25, 0.45], ['ding', at(W_.sub) + 0.02, 0.35],
  ],
});
function dummy(x, m, d, s, o) { const p = pos(m, d, s); actor(x, m.c, p[0], p[2], o, 0); }
})();
