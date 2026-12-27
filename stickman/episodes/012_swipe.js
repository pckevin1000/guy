// EPISODE 012: 2 SECONDS TO LIVE (27 Dec 2026). Series "Dave wordt YouTuber" part 3: why a Short dies in 2 seconds.
// Real numbers (owner's YouTube Studio, 28 days to 12 Dec 2026): 55.8% swiped away, 44.2% stayed. Nothing else is claimed.
// Hook H1 STRESS: a GIANT thumb (drawn by us, 2D, same thick-outline style) hangs over Dave from frame 0, a red 2 counts down. The last picture is the first picture (loop).
// Four Maravista places: PIER (hook, the 55.8% viewers, payoff, asks, loop; four different camera sides), CAFE (death 1), GAS (death 2), SHOW (death 3).
// Gags (every shot has one): the thumb taps Dave's cap, Gio swipes Dave's Short away on his phone, 9 tiny viewers are flicked off one by one (5 of 9 = 55.6%),
// three deaths with a 2 second ring that runs out and a flick that throws Dave off the screen (whoosh), coffee cup + tripod wobble, tumbleweed, spider on a thread,
// Gio with a stopwatch, a coiled fuse that burns round and round, the rocket that flies through the empty stage, Dave's cap that lands late, the 👍 (giant thumbs-up)
// that answers "Like a giant thumb?", a live seconds counter ("still here"), three ask cards that the thumb flicks in one by one, and the loop.
// Voices: narrator George, Dave Liam, Gio (one dialogue track). Comment trigger: type how many seconds you give a Short.

STYLES.v1 = { shirt: '#35c27a', shade: '#259a5f', hat: 'helmet', hatCol: '#16b8b0' };   // a viewer who stays
STYLES.v2 = { shirt: '#ff5a5a', shade: '#cc3a3a', hat: 'helmet', hatCol: '#ffd34d' };   // a viewer who swipes away
STYLES.v3 = { shirt: '#4aa3ff', shade: '#2f7fd8', hat: 'helmet', hatCol: '#16b8b0' };

const TEXT = "Dave's Short had two seconds to live. Gio, why is there a giant thumb above me? That's the feed. Over half of Dave's viewers swipe away. Death one: the slow hello. Hi guys, welcome back to my- Death two: nothing happens. Dave? Anything? I'm building suspense. Death three: the good part comes late. And now, a rocket! Too late. Best part first. Like a giant thumb? And you're still watching! Type how many seconds you give a Short. Subscribe. Send this to a friend.";
// word numbers (0-based) used as shot starts and gag times
const W_ = { hook: 0, low: 4, ask: 7, thumbq: 12, feed: 16, half: 19, swipe: 24, d1a: 26, d1b: 28, d1c: 31, d1d: 33, d2a: 37, d2b: 39, d2c: 41, d2d: 43, d3a: 46, d3b: 48, d3c: 53, d3d: 56, d3e: 57,
  best: 59, like: 62, watch: 66, asks1: 70, asks2: 78, loop: 83 };

// ---------------------------------------------------------------- small helpers
const pop = (t, t0, d = 0.18) => clamp((t - t0) / d);
const seq = (t, L) => { let r = L[0][1]; for (const q of L) if (t >= q[0]) r = q[1]; return r; };
const hop = (t, i, a = 0.05) => Math.abs(Math.sin(t * 7 + i * 1.3)) * a;
function txt(x, s, px, py, size, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > 900) x.scale(900 / w, 900 / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); x.textBaseline = 'alphabetic';
}
const gio = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'buddy' }, o), dx, dz);
const dave = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'dave' }, o), dx, dz);
// pixels per metre at a mark (vertical)
const ppm = (m, mark) => { const p = mvAt(m, mark); return Math.abs(proj(m.c, [p.x, p.y + 2, p.z])[1] - proj(m.c, [p.x, p.y + 1, p.z])[1]); };
// unit vectors on the floor: away from the camera, and to the right of the screen
function axes(m, mark) { const p = mvAt(m, mark), dx = p.x - m.c.x, dz = p.z - m.c.z, n = Math.hypot(dx, dz) || 1, a = [dx / n, dz / n]; return { a, r: [a[1], -a[0]] }; }
// world point on the floor: r metres right of the mark, a metres away from the camera, h up
function flo(m, mark, r, a, h = 0) { const p = mvAt(m, mark), A = axes(m, mark); return [p.x + A.r[0] * r + A.a[0] * a, p.y + h, p.z + A.r[1] * r + A.a[1] * a]; }
const headAt = (m, mark, dy = 2.0) => mvScreen(m, mark, dy);
function sweat(x, px, py, t, n = 3, col = '#8fd8ff', sp = 90) { for (let i = 0; i < n; i++) { const u = (t * 2 + i / n) % 1; ell(x, px + (i - (n - 1) / 2) * sp + Math.sin(i * 3) * 20, py - 40 + u * 120, 11, 18, col, INK, 3); } }
const SKIN = '#f6c196', SKIN_D = '#d98d62', SKIN_L = '#ffdcbc';

// ---------------------------------------------------------------- THE GIANT THUMB (2D, same thick outline style)
// tip at (px, py), pointing down, width = s pixels, rot > 0 leans the shaft to the upper right (the thumb is moving left), press 0..1 squashes the tip
function thumb(x, px, py, s, rot = 0, press = 0) {
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s * (1 + press * 0.07), s * (1 - press * 0.06));
  const body = () => { x.beginPath(); x.moveTo(-0.5, -18); x.lineTo(-0.5, -3.3); x.bezierCurveTo(-0.63, -2.9, -0.63, -2.2, -0.54, -1.9); x.lineTo(-0.5, -0.6); x.bezierCurveTo(-0.5, -0.1, -0.3, 0, 0, 0); x.bezierCurveTo(0.3, 0, 0.5, -0.1, 0.5, -0.6); x.lineTo(0.54, -1.9); x.bezierCurveTo(0.63, -2.2, 0.63, -2.9, 0.5, -3.3); x.lineTo(0.5, -18); x.closePath(); };
  const g = x.createLinearGradient(-0.55, 0, 0.55, 0); g.addColorStop(0, SKIN_L); g.addColorStop(0.4, SKIN); g.addColorStop(1, SKIN_D);
  body(); x.fillStyle = g; x.fill();
  x.save(); body(); x.clip(); ell(x, 0.5, -3, 0.2, 4, 'rgba(120,50,30,.18)'); ell(x, 0.5, -0.2, 0.25, 0.5, 'rgba(120,50,30,.2)'); x.restore();
  body(); x.lineWidth = 0.055; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
  // nail
  x.beginPath(); x.roundRect(-0.3, -1.0, 0.6, 0.86, [0.14, 0.14, 0.24, 0.24]); const ng = x.createLinearGradient(0, -1, 0, -0.14); ng.addColorStop(0, '#fff3ec'); ng.addColorStop(0.55, '#ffd9cf'); ng.addColorStop(1, '#ffb5a6'); x.fillStyle = ng; x.fill(); x.lineWidth = 0.04; x.stroke();
  ell(x, 0, -0.93, 0.2, 0.06, '#ffffff'); line(x, [[-0.16, -0.78], [-0.17, -0.45]], 'rgba(255,255,255,.85)', 0.05);
  // knuckle wrinkles and a shine
  [-2.5, -2.28, -2.06].forEach((y, i) => { x.beginPath(); x.moveTo(-0.38 + i * 0.03, y); x.quadraticCurveTo(0, y + 0.16, 0.38 - i * 0.03, y); x.strokeStyle = '#a8603a'; x.lineWidth = 0.03; x.lineCap = 'round'; x.stroke(); });
  ell(x, -0.34, -6.4, 0.05, 1.8, 'rgba(255,255,255,.35)');
  x.restore();
}
// the shadow of the thumb on the person under it
function thumbShade(x, px, py, s, a) { if (a <= 0) return; a = Math.min(a, 0.2); x.save(); x.translate(px, py); x.scale(1, 0.7); const g = x.createRadialGradient(0, 0, 0, 0, 0, s * 0.95); g.addColorStop(0, `rgba(25,5,45,${a})`); g.addColorStop(0.6, `rgba(25,5,45,${a * 0.8})`); g.addColorStop(1, 'rgba(25,5,45,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, s * 0.95, 0, 7); x.fill(); x.restore(); }
// where the hanging thumb is: right above the cap of a mark (gap in thumb widths, 0 = touching)
function hoverAt(m, mark, t, o = {}) {
  const p = mvAt(m, mark), top = proj(m.c, [p.x, p.y + 2.05 - (o.crouch || 0), p.z]), s = (o.size || 1.05) * ppm(m, mark);
  return { s, x: top[0] + Math.sin(t * 1.7) * 0.05 * s + (o.dx || 0) * s, y: top[1] - (o.gap === undefined ? 0.15 : o.gap) * s + (o.dy || 0) * s, top };
}
// draws Dave's cap pressed by the thumb: shade first (after the actor), then the thumb
function hang(x, m, mark, t, o = {}) {
  const h = hoverAt(m, mark, t, o), gap = o.gap === undefined ? 0.15 : o.gap;
  thumbShade(x, h.top[0], h.top[1] + 0.35 * h.s, h.s * 1.15, 0.12 + 0.4 * clamp(1 - gap / 0.6) + (o.dark || 0));
  thumb(x, h.x, h.y, h.s, o.rot === undefined ? Math.sin(t * 1.3) * 0.02 : o.rot, o.press || 0);
  return h;
}
// the flick: the thumb winds up (hover -> right edge), sweeps from right to left in FLK s. Returns {x, y, rot, s, ph}: ph 0 hover, 1 wind-up, 2 sweep, 3 gone
const FLK = 0.3;
function flickPos(t, T0, hv, ty, s) {
  if (t < T0 - 0.38) return { x: hv.x, y: hv.y, rot: 0, s, ph: 0 };
  if (t < T0) { const u = ease((t - T0 + 0.38) / 0.38); return { x: lerp(hv.x, 1260, u), y: lerp(hv.y, ty - 0.55 * s, u), rot: lerp(0, 0.35, u), s, ph: 1 }; }
  if (t < T0 + FLK) { const u = (t - T0) / FLK; return { x: lerp(1260, -560, u), y: lerp(ty - 0.55 * s, ty, clamp(u * 4)), rot: 0.55, s, ph: 2 }; }
  return { x: -9999, y: ty, rot: 0.55, s, ph: 3 };
}
function drawFlick(x, f, t, T0, dark) {
  if (f.ph === 3) return;
  if (f.ph === 2) { // motion trail: ghosts and white streaks
    const u = (t - T0) / FLK;
    x.save(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const yy = f.y - 0.1 * f.s - i * 0.16 * f.s + rnd(i + 4) * 30, len = 300 + rnd(i) * 500; x.lineWidth = 5 + rnd(i + 2) * 8; x.beginPath(); x.moveTo(f.x + 120 + i * 20, yy); x.lineTo(f.x + 120 + len, yy); x.stroke(); }
    x.restore();
    [3, 2, 1].forEach(i => { x.globalAlpha = 0.14 * (4 - i); thumb(x, f.x + i * 110, f.y, f.s, f.rot - 0.05 * i); }); x.globalAlpha = 1;
  }
  thumb(x, f.x, f.y, f.s, f.rot, 0);
}
// a standing person that the flick carries off: drawn normally until the thumb reaches him, then pushed along, spinning. Returns true when he is gone.
function carried(x, m, mark, t, T0, f, o) {
  const p = mvAt(m, mark), sc = proj(m.c, [p.x, p.y + 1.0, p.z]), P = ppm(m, mark), off = 0.4 * f.s + 0.34 * P;
  if (f.ph === 3) return true;
  if (f.ph < 2 || f.x - off >= sc[0]) { actor(x, m.c, p.x, p.z, o, p.y); return false; }
  const uc = clamp((1260 - (sc[0] + off)) / 1820), since = Math.max(0, t - (T0 + FLK * uc)), dpx = (f.x - off - sc[0]) - since * 240, A = axes(m, mark), dm = dpx / P;
  actor(x, m.c, p.x + A.r[0] * dm, p.z + A.r[1] * dm, Object.assign({}, o, { pose: 'fly', arms: undefined, mood: 'shock', rot: since * 15, sit: false, bob: 0, crouch: 0, hold: undefined, noShadow: since > 0.04 }), p.y + since * 2.2 - since * since * 3);
  return true;
}

// ---------------------------------------------------------------- UI pieces
const KEYS = '#ffd21f';
// the big marker card: DEATH 1/3 + name
function marker(x, n, l2, k) {
  if (k <= 0) return; const sc = back(k); x.save(); x.translate(495, 430); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.94)'; x.beginPath(); x.roundRect(-430, -165, 860, 330, 50); x.fill(); x.lineWidth = 13; x.strokeStyle = KEYS; x.stroke();
  ell(x, -290, 0, 100, 100, KEYS, INK, 12); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = '700 130px P'; x.fillText(String(n), -290, 8);
  x.fillStyle = '#fff'; x.font = '700 84px P'; x.fillText('DEATH ' + n + '/3', 105, -52, 560); x.fillStyle = '#4ff0e0'; x.font = '700 70px P'; x.fillText(l2, 105, 56, 560);
  x.restore(); x.textBaseline = 'alphabetic';
}
function chip(x, n, k) {
  if (k <= 0) return; const sc = back(k); x.save(); x.translate(250, 262); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.9)'; x.beginPath(); x.roundRect(-190, -52, 380, 104, 32); x.fill(); x.lineWidth = 8; x.strokeStyle = KEYS; x.stroke();
  ell(x, -128, 0, 36, 36, KEYS, INK, 6); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = '700 46px P'; x.fillText(String(n), -128, 3);
  x.fillStyle = '#fff'; x.font = '700 50px P'; x.fillText('DEATH ' + n + '/3', 38, 3, 240); x.restore(); x.textBaseline = 'alphabetic';
}
// the 2 second ring: runs out exactly when the flick starts
function ring(x, left, k, px = 800, py = 262, r = 92) {
  if (k <= 0) return; const sc = back(k); x.save(); x.translate(px, py); x.scale(sc, sc);
  const pulse = left < 0.7 ? 1 + 0.06 * Math.sin(left * 50) : 1;
  x.scale(pulse, pulse); ell(x, 0, 0, r, r, 'rgba(16,12,28,.9)', INK, 8); x.lineWidth = 17; x.lineCap = 'round'; x.strokeStyle = left < 0.7 ? '#ff3b3b' : '#ffb13b';
  x.beginPath(); x.arc(0, 0, r - 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(left / 2)); x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 66px P'; x.fillText(Math.max(0, left).toFixed(1), 0, 5); x.restore(); x.textBaseline = 'alphabetic';
}
// one death's UI: card (big for 1.1 s), then the chip; the ring in the last 2 s before the flick
function deathUI(x, t, n, t0, l2, Tf, tEnd) {
  const big = t0 + 1.12;
  if (t < big) marker(x, n, l2, pop(t, t0) * (t > big - 0.14 ? 1 - ease((t - big + 0.14) / 0.14) : 1)); else if (t < tEnd) chip(x, n, pop(t, big, 0.2));
  if (t >= Tf - 2 && t < Tf + 0.3) ring(x, Tf - t, pop(t, Tf - 2, 0.2) * (t > Tf + 0.12 ? 1 - ease((t - Tf - 0.12) / 0.18) : 1));
}
// a big number or a short bold word with a heavy outline
const bar = (x, y, w, h, col, k) => { if (k <= 0) return; x.fillStyle = col; x.beginPath(); x.roundRect(0, y, w * k, h, h * 0.35); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); };
function stats(x, t, t0) {
  const k = pop(t, t0 - 0.05, 0.25); if (k <= 0) return; const sc = back(k); const u = ease((t - t0 - 0.05) / 0.7);
  x.save(); x.translate(495, 440); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.94)'; x.beginPath(); x.roundRect(-430, -230, 860, 460, 46); x.fill(); x.lineWidth = 12; x.strokeStyle = KEYS; x.stroke();
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = '700 40px P'; x.fillStyle = '#c9c2e8'; x.fillText('OUR CHANNEL, 28 DAYS TO 12 DEC', -385, 190, 770);
  x.fillStyle = '#ff8a8a'; x.font = '700 50px P'; x.fillText('SWIPED AWAY', -385, -160);
  x.translate(-385, 0); const mw = 770;
  x.save(); x.translate(0, -125); bar(x, 0, mw * 0.558, 96, '#ff4d4d', u); x.restore();
  x.fillStyle = '#fff'; x.font = '700 82px P'; x.save(); x.translate(0, -77); x.textBaseline = 'middle'; x.fillText((55.8 * u).toFixed(1) + '%', 18, 2); x.restore();
  x.fillStyle = '#7dffa0'; x.font = '700 50px P'; x.fillText('STAYED', 0, 15);
  x.save(); x.translate(0, 50); bar(x, 0, mw * 0.442, 96, '#35c27a', u); x.restore();
  x.fillStyle = '#fff'; x.font = '700 82px P'; x.save(); x.translate(0, 98); x.textBaseline = 'middle'; x.fillText((44.2 * u).toFixed(1) + '%', 18, 2); x.restore();
  x.restore(); x.textBaseline = 'alphabetic';
}
// ask cards: the thumb flicks each card in from the right
function askCard(x, n, s, t, t0, py, col = KEYS) {
  const u = clamp((t - t0) / 0.3); if (t < t0) return; const e = 1 - Math.pow(1 - u, 3), ox = (1 - e) * 1300, pulse = t < t0 + 0.45 ? 1 + 0.04 * Math.sin((t - t0) * 30) : 1;
  x.save(); x.translate(495 + ox, py); x.scale(pulse, pulse);
  x.fillStyle = 'rgba(16,12,28,.94)'; x.beginPath(); x.roundRect(-440, -84, 880, 168, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = col; x.stroke();
  ell(x, -350, 0, 58, 58, col, INK, 8); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.font = '700 74px P'; x.fillText(String(n), -350, 5);
  x.fillStyle = '#fff'; x.font = '700 58px P'; x.fillText(s, 70, 4, 650); x.restore(); x.textBaseline = 'alphabetic';
  if (u < 1 || t < t0 + 0.55) { // the thumb that pushed it, then lifts away
    const tipX = 495 + ox + 440 + 40, lift = clamp((t - t0 - 0.3) / 0.25); thumb(x, tipX + lift * 60, py + 70 - ease(lift) * 900, 250, 0.5 - lift * 0.3, 0);
  }
}
function typedBox(x, typed, k, t, py) {
  if (k <= 0) return; const sc = back(k); x.save(); x.translate(495, py); x.scale(sc, sc);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-410, -90, 820, 180, 40); x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke();
  ell(x, -310, 0, 52, 52, '#7b5cf0', INK, 7); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 52px P'; x.fillText('?', -310, 3);
  x.textAlign = 'left'; x.fillStyle = typed ? INK : '#9a96a8'; x.font = '700 66px P'; x.fillText(typed || 'Add a comment...', -230, 4, 600);
  if (Math.sin(t * 9) > 0) { const w = Math.min(600, x.measureText(typed).width); x.fillStyle = '#2f6fe0'; x.fillRect(-222 + w, -38, 7, 76); }
  x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}

// ---------------------------------------------------------------- props
function stopwatch(g, ox, oy, r, t) {
  ell(g, ox, oy, r, r, '#e9edf5', INK, r * 0.2); ell(g, ox, oy, r * 0.78, r * 0.78, '#fff', INK, r * 0.06);
  rbox(g, ox - r * 0.14, oy + r * 0.95, r * 0.28, r * 0.3, r * 0.06, '#9aa3b5', INK, r * 0.07);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(g, [[ox + Math.sin(a) * r * 0.6, oy + Math.cos(a) * r * 0.6], [ox + Math.sin(a) * r * 0.72, oy + Math.cos(a) * r * 0.72]], INK, r * 0.07); }
  const a = -t * 9; line(g, [[ox, oy], [ox + Math.sin(a) * r * 0.62, oy + Math.cos(a) * r * 0.62]], '#ff3b3b', r * 0.08); ell(g, ox, oy, r * 0.09, r * 0.09, INK);
}
function cup(g, ox, oy, rot = 0) {
  g.save(); g.translate(ox, oy); g.rotate(rot); ell(g, 0, 0.0, 0.2, 0.05, '#fff', INK, 0.03); path(g, [[-0.12, 0.02], [-0.14, 0.2], [0.14, 0.2], [0.12, 0.02]], '#fff', INK, 0.035);
  ell(g, 0, 0.2, 0.14, 0.04, '#7a4a24', INK, 0.025); ell(g, 0.17, 0.11, 0.06, 0.06, null, INK, 0.035); g.restore();
}
function spider(g, ox, oy, t, s = 1) { // body at (ox, oy)
  g.save(); g.translate(ox, oy); g.scale(s, s);
  for (let i = 0; i < 4; i++) [-1, 1].forEach(sd => { const a = 0.35 + i * 0.32, w = Math.sin(t * 8 + i) * 0.03; line(g, [[sd * 0.04, 0], [sd * (0.12 + i * 0.01), 0.07 + (1.5 - i) * 0.02 + w], [sd * (0.2 + i * 0.01), -0.06 - i * 0.025]], '#111', 0.018); });
  ell(g, 0, 0, 0.07, 0.065, '#1b1520', INK, 0.012); ell(g, 0, 0.08, 0.04, 0.04, '#1b1520', INK, 0.01); ell(g, -0.015, 0.09, 0.01, 0.012, '#ff3b3b'); ell(g, 0.015, 0.09, 0.01, 0.012, '#ff3b3b');
  g.restore();
}
function tumbleweed(g, rot) {
  g.save(); g.rotate(rot); ell(g, 0, 0, 0.36, 0.36, 'rgba(176,130,70,.25)');
  for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.28, b = rnd(i + 20) * 6.28, r1 = 0.36 * (0.7 + rnd(i + 3) * 0.3), r2 = 0.36 * (0.7 + rnd(i + 8) * 0.3); g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.quadraticCurveTo(Math.cos((a + b) / 2) * 0.05, Math.sin((a + b) / 2) * 0.05, Math.cos(b) * r2, Math.sin(b) * r2); g.strokeStyle = i % 3 ? '#8a5f2c' : '#b98a4a'; g.lineWidth = 0.028; g.lineCap = 'round'; g.stroke(); }
  g.beginPath(); g.arc(0, 0, 0.36, 0, 7); g.strokeStyle = '#6f4a22'; g.lineWidth = 0.03; g.stroke(); g.restore();
}
function rocket(g, flame, t) { // base of the body at (0, 0), 1.7 high
  if (flame > 0) { const f = flame * (0.9 + 0.2 * Math.sin(t * 60)); path(g, [[-0.16, 0.0], [0, -0.95 * f], [0.16, 0.0]], '#ff8c1f', INK, 0.03); path(g, [[-0.09, 0.0], [0, -0.6 * f], [0.09, 0.0]], '#ffe14d', null, 0); }
  path(g, [[-0.22, 0.45], [-0.5, 0.0], [-0.5, 0.35], [-0.22, 0.8]], '#e8324a', INK, 0.035); path(g, [[0.22, 0.45], [0.5, 0.0], [0.5, 0.35], [0.22, 0.8]], '#e8324a', INK, 0.035);
  g.beginPath(); g.moveTo(-0.24, 0.0); g.quadraticCurveTo(-0.3, 0.8, -0.2, 1.15); g.quadraticCurveTo(0, 1.55, 0.2, 1.15); g.quadraticCurveTo(0.3, 0.8, 0.24, 0.0); g.closePath();
  const gr = g.createLinearGradient(-0.3, 0, 0.3, 0); gr.addColorStop(0, '#dfe6f2'); gr.addColorStop(0.4, '#fff'); gr.addColorStop(1, '#bcc7da'); g.fillStyle = gr; g.fill(); g.lineWidth = 0.04; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(-0.205, 1.1); g.quadraticCurveTo(0, 1.38, 0.205, 1.1); g.quadraticCurveTo(0.1, 1.7, 0, 1.78); g.quadraticCurveTo(-0.1, 1.7, -0.205, 1.1); g.closePath(); g.fillStyle = '#e8324a'; g.fill(); g.lineWidth = 0.035; g.stroke();
  rbox(g, -0.245, 0.12, 0.49, 0.12, 0.02, '#e8324a', null, 0); ell(g, 0, 0.78, 0.115, 0.115, '#7fd4ff', INK, 0.035); ell(g, -0.035, 0.82, 0.03, 0.03, 'rgba(255,255,255,.9)');
  path(g, [[-0.07, 0.0], [0.07, 0.0], [0.06, -0.06], [-0.06, -0.06]], '#6b6f80', INK, 0.025);
}
function phoneFeed(g, cx, cy, w, h, scroll, t) { // a phone seen from the front; the feed scrolls up by `scroll` cards
  rbox(g, cx - w / 2, cy - h / 2, w, h, 0.07, '#1d1a28', INK, 0.035); g.save(); g.beginPath(); g.roundRect(cx - w / 2 + 0.035, cy - h / 2 + 0.05, w - 0.07, h - 0.1, 0.04); g.clip();
  const ch = h - 0.1;
  for (let i = -1; i < 3; i++) {
    const idx = i + Math.floor(scroll), fr = scroll - Math.floor(scroll), oy = cy - ch * (i - fr) * 0.0 - (i - fr) * ch * -1;
    const y0 = cy + h / 2 - 0.05 - ch * (i + 1 - fr), k = ((idx % 4) + 4) % 4;
    const cols = [['#ffd34d', '#ff8a3d'], ['#7fd4ff', '#4a7bff'], ['#ff9ec4', '#c05cff'], ['#8fe3a8', '#2fa08a']][k];
    const gg = g.createLinearGradient(0, y0, 0, y0 + ch); gg.addColorStop(0, cols[0]); gg.addColorStop(1, cols[1]); g.fillStyle = gg; g.fillRect(cx - w / 2, y0, w, ch);
    const mx = cx, my = y0 + ch * 0.52;
    if (idx === 0) { ell(g, mx, my, 0.17, 0.165, '#fff', INK, 0.02); path(g, [[mx - 0.17, my + 0.05], [mx - 0.1, my + 0.2], [mx + 0.1, my + 0.2], [mx + 0.17, my + 0.05]], '#16b8b0', INK, 0.02); [-1, 1].forEach(s => { ell(g, mx + s * 0.06, my - 0.01, 0.04, 0.045, '#fff', INK, 0.012); ell(g, mx + s * 0.06, my - 0.012, 0.012, 0.012, INK); }); ell(g, mx, my - 0.1, 0.03, 0.04, '#4a0f1c', INK, 0.01); }
    else if (k === 1) { ell(g, mx, my, 0.17, 0.15, '#ffb457', INK, 0.02); path(g, [[mx - 0.16, my + 0.07], [mx - 0.14, my + 0.22], [mx - 0.04, my + 0.13]], '#ffb457', INK, 0.02); path(g, [[mx + 0.16, my + 0.07], [mx + 0.14, my + 0.22], [mx + 0.04, my + 0.13]], '#ffb457', INK, 0.02); [-1, 1].forEach(s => ell(g, mx + s * 0.07, my, 0.025, 0.035, INK)); }
    else if (k === 2) { path(g, [[mx - 0.18, my + 0.14], [mx + 0.18, my + 0.14], [mx, my - 0.2]], '#ffd34d', INK, 0.02); [[-0.04, 0.04], [0.05, 0.0], [0, 0.1]].forEach(p => ell(g, mx + p[0], my + p[1], 0.03, 0.03, '#e8324a', INK, 0.008)); }
    else { rbox(g, mx - 0.2, my - 0.04, 0.4, 0.13, 0.04, '#e8324a', INK, 0.02); rbox(g, mx - 0.1, my + 0.05, 0.2, 0.1, 0.03, '#ff8a8a', INK, 0.015); ell(g, mx - 0.12, my - 0.05, 0.05, 0.05, INK); ell(g, mx + 0.12, my - 0.05, 0.05, 0.05, INK); }
    path(g, [[mx - 0.04, y0 + ch - 0.12], [mx - 0.04, y0 + ch - 0.2], [mx + 0.04, y0 + ch - 0.16]], 'rgba(255,255,255,.9)', null, 0);
  }
  g.restore();
}
function cap(g, rot = 0) { g.save(); g.translate(0, 0.25); g.rotate(rot); g.translate(0, -0.25 - 1.56); hat(g, STYLES.dave); g.restore(); }
function confetti(x, t0, t, n = 40) { const u = t - t0; if (u < 0 || u > 2) return; for (let i = 0; i < n; i++) { const px = 100 + rnd(i) * 880 + Math.sin(u * 4 + i) * 40, py = 250 + u * (700 + rnd(i + 3) * 500) - rnd(i + 5) * 500 - 100; x.save(); x.translate(px, py); x.rotate(u * 7 + i); x.fillStyle = ['#ff5a5a', '#ffd34d', '#4ff0e0', '#b49cff', '#7dffa0'][i % 5]; x.fillRect(-12, -7, 24, 14); x.restore(); } }
function thumbsUp(x, px, py, s, rot) { // a fist with the thumb up, the arm comes from the top right
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s);
  const sk = x.createLinearGradient(-1, 0, 1, 0); sk.addColorStop(0, SKIN_L); sk.addColorStop(0.5, SKIN); sk.addColorStop(1, SKIN_D);
  rbox(x, 0.3, -0.5, 14, 1.3, 0.3, sk, INK, 0.06);                                    // the forearm comes in from the right edge
  rbox(x, -0.95, -0.6, 1.9, 1.5, 0.45, sk, INK, 0.065);                              // fist
  for (let i = 0; i < 4; i++) { const y = -0.52 + i * 0.36; x.beginPath(); x.roundRect(-0.9, y, 1.2, 0.32, 0.16); x.fillStyle = i % 2 ? SKIN : SKIN_L; x.fill(); x.lineWidth = 0.05; x.strokeStyle = INK; x.stroke(); }
  x.beginPath(); x.moveTo(-0.55, -0.55); x.lineTo(-0.58, -1.7); x.bezierCurveTo(-0.58, -2.15, 0.12, -2.15, 0.12, -1.7); x.lineTo(0.15, -0.55); x.closePath(); x.fillStyle = sk; x.fill(); x.lineWidth = 0.065; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.roundRect(-0.46, -2.0, 0.46, 0.5, [0.2, 0.2, 0.08, 0.08]); x.fillStyle = '#ffe3d8'; x.fill(); x.lineWidth = 0.04; x.stroke(); line(x, [[-0.1, -1.5], [-0.12, -0.9]], 'rgba(255,255,255,.5)', 0.05);
  x.restore();
}

// ---------------------------------------------------------------- shots
const SH = (name, from, f, o = {}) => ({ from, name, blur: o.blur, capY: o.capY || 1280, draw(t, lt, k) {
  const m = mv(o.plate || name, k);
  return { c: m.c, bg: x => mvPlate(x, m), fg: x => f(x, m, t, lt, k) };
} });
const T = i => at(i);
const F1 = () => at(36) - 0.1, F2 = () => at(46) - 0.43, F3 = () => at(56) - 0.32;   // when each flick starts (0.3 s long)
const dim = (x, a) => { x.fillStyle = `rgba(14,4,34,${a})`; x.fillRect(0, 0, W, H); };
// Dave at the hook: used by hook, low, loop
function hookArt(x, m, t, o) {
  const cr = o.crouch || 0;
  dave(x, m, 'dave', { pose: 'idle', mood: o.mood, look: [0, 1.0], tilt: Math.sin(t * 38) * 0.02, bob: Math.sin(t * 31) * 0.01, crouch: cr });
  const h = hang(x, m, 'dave', t, { gap: o.gap, press: o.press || 0, crouch: cr, dark: o.dark || 0 });
  const q = headAt(m, 'dave', 2.0 - cr); sweat(x, q[0] + 130, q[1] - 70, t, 3, '#8fd8ff', 80);
  return h;
}
const badge = (x, n, t0, t, py = 900) => { // the red countdown number on the left
  const k = pop(t, t0, 0.14); if (k <= 0) return; const sc = back(k) * (1 + 0.05 * Math.sin(t * 20));
  x.save(); x.translate(170, py); x.scale(sc, sc); ell(x, 0, 0, 125, 125, 'rgba(16,12,28,.88)', INK, 10); x.lineWidth = 16; x.strokeStyle = '#ff3b3b'; x.beginPath(); x.arc(0, 0, 108, -Math.PI / 2, Math.PI * 2 * (n === '2' ? 0.99 : 0.5) - Math.PI / 2); x.stroke();
  x.fillStyle = '#ff3b3b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#fff'; x.font = '700 190px P'; x.strokeText(n, 0, 12); x.fillText(n, 0, 12); x.restore(); x.textBaseline = 'alphabetic';
};
const flinch = (t, t0, d = 0.22) => { const u = (t - t0) / d; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };

episode({
  title: '2 SECONDS\nTO LIVE',
  titleEnd: 3,
  tail: 0.6,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: [
    ['Gio why is there a giant thumb above me', '#ff9d73'], ['That\'s the feed Over half of Dave\'s viewers swipe away', '#b49cff'], ['Hi guys welcome back to my', '#ff9d73'], ['Dave Anything', '#b49cff'], ['I\'m building suspense', '#ff9d73'],
    ['And now a rocket', '#ff9d73'], ['Too late Best part first', '#b49cff'], ['Like a giant thumb', '#ff9d73'], ['And you\'re still watching Type how many seconds you give a Short Subscribe Send this to a friend', '#b49cff'],
    ['Death one', '#ffe04d'], ['Death two', '#ffe04d'], ['Death three', '#ffe04d'], ['two seconds', '#ffe04d'], [13, '#ffe04d'], ['swipe away', '#ff6b6b'], ['rocket', '#ff6b6b'],
  ],
  shots: [
    // ===== HOOK (H1 stress): the giant thumb hangs over Dave from frame 0 =====
    SH('hook', W_.hook, (x, m, t) => {
      const cr = 0.0; hookArt(x, m, t, { mood: t < 0.65 ? 'shock' : 'worried', gap: 0.14 - 0.03 * t, press: 0 });
      badge(x, t < 1.0 ? '2' : '1', t < 1.0 ? -1 : 1.0, t);
    }),
    SH('low', W_.low, (x, m, t, lt) => {
      const g = 0.11 - 0.1 * ease(lt / 0.75), touch = t > at(6) - 0.02, cr = touch ? 0.18 * clamp((t - at(6) + 0.02) / 0.15) : 0;
      hookArt(x, m, t, { mood: seq(t, [[0, 'shock'], [at(6), 'worried']]), gap: Math.max(0, g), press: touch ? 0.9 : 0, crouch: cr, dark: touch ? 0.15 : 0 });
      const kk = t < 2.0 ? 1 : 1 - clamp((t - 2.0) / 0.2); if (kk > 0) badge(x, '1', 1.0, t, 900 - (1 - kk) * 80);
      if (touch) burst(x, 830, 900, 'TAP', 0.5, clamp((t - at(6)) / 0.45));
    }),
    // ===== Dave asks Gio =====
    SH('ask', W_.ask, (x, m, t, lt) => {
      const tap = flinch(t, at(8), 0.25) + flinch(t, at(9), 0.25);
      gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [-0.7, 0.1], bob: hop(t, 1, 0.02), tilt: Math.sin(t * 5) * 0.03 });
      dave(x, m, 'dave', { arms: [[-0.34, 0.84, -0.36, 0.6], [0.5, 1.25, 0.42, 1.8]], mood: seq(t, [[0, 'worried'], [at(7) + 0.5, 'shock']]), look: [0.8, 0.5], crouch: 0.1 * tap, tilt: Math.sin(t * 25) * 0.02 });
      const h = hang(x, m, 'dave', t, { gap: 0.06 - 0.05 * tap, press: tap, crouch: 0.1 * tap });
      if (tap > 0.2) burst(x, h.x, h.y + 120, 'POKE', 0.4, 0.6);
    }),
    SH('thumbq', W_.thumbq, (x, m, t, lt) => {
      const taps = [4, 5, 6, 7].map(i => flinch(t, at(12 + i - 4) + 0.03, 0.2)).concat([flinch(t, at(14), 0.2), flinch(t, at(15), 0.2)]), tap = Math.max(...taps);
      dave(x, m, 'dave', { arms: [[-0.34, 0.84, -0.36, 0.6], [0.5, 1.25, 0.42, 1.8]], mood: seq(t, [[0, 'shock'], [at(14), 'worried']]), look: [0.0, 1.0], crouch: 0.22 * tap, walk: tap > 0.05 ? t * 40 : undefined, tilt: Math.sin(t * 18) * 0.03 });
      const h = hang(x, m, 'dave', t, { gap: 0.05 - 0.04 * tap, press: tap, crouch: 0.22 * tap });
      if (tap > 0.3) { const q = headAt(m, 'dave', 2.15 - 0.22 * tap); for (let i = 0; i < 5; i++) { const a = -2.9 + i * 0.6; line(x, [[q[0] + Math.cos(a) * 140, q[1] + Math.sin(a) * 90 - 20], [q[0] + Math.cos(a) * 200, q[1] + Math.sin(a) * 130 - 20]], '#fff', 9); } }
    }),
    // ===== THE FEED: Gio swipes Dave's Short away on his phone =====
    SH('feed', W_.feed, (x, m, t, lt) => {
      const sc = (Math.max(0, ease((t - at(18) + 0.05) / 0.22)) + ease((t - 6.62) / 0.22) + ease((t - 6.92) / 0.22));
      gio(x, m, 'gio', { arms: [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.0, 0.82, 1.2]], mood: sc > 0.5 ? 'smug' : 'neutral', look: [0.9, 0.2], bob: hop(t, 1, 0.01),
        hold: g => { phoneFeed(g, 0.84, 1.68, 0.62, 1.1, sc, t); const fl = flinch(t, at(18) + 0.0, 0.2) + flinch(t, 6.62, 0.2) + flinch(t, 6.92, 0.2); ell(g, 0.84 + fl * 0.0, 1.28 + fl * 0.3, 0.08, 0.1, SKIN, INK, 0.02); } });
    }),
    // ===== 55.8% =====
    SH('half', W_.half, (x, m, t, lt) => {
      for (let i = 1; i <= 9; i++) mvActor(x, m, 'v' + i, { style: i % 2 ? 'v2' : 'v1', mood: 'stare', bob: hop(t, i, 0.02) });
      gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [0.8, 0.2], bob: hop(t, 1, 0.01) });
      stats(x, t, at(19));
      const g = clamp((t - 8.0) / 0.4); if (g > 0) { const q = mvScreen(m, 'v9', 2.2); thumb(x, lerp(q[0] + 300, q[0] + 60, ease(g)), lerp(-300, q[1] - 90, ease(g)) , 400, 0.3, 0); }
    }),
    SH('swipe', W_.swipe, (x, m, t, lt) => {
      const order = [9, 7, 5, 3, 1], t0 = at(24) + 0.02, step = 0.19; let tip = null;
      for (let i = 1; i <= 9; i++) {
        const j = order.indexOf(i), p = mvAt(m, 'v' + i), P = ppm(m, 'v' + i);
        if (j < 0) { mvActor(x, m, 'v' + i, { style: 'v1', mood: t > t0 + 1.0 ? 'happy' : 'stare', pose: t > t0 + 1.0 ? 'wave' : 'idle', bob: hop(t, i, 0.03) }); continue; }
        const tc = t0 + j * step, u = t - tc;
        if (u < 0) { mvActor(x, m, 'v' + i, { style: 'v2', mood: 'stare' }); continue; }
        if (u > 0.9) continue;
        const A = axes(m, 'v' + i), dm = -u * 7.5, lift = u * 6.0 - u * u * 6;
        actor(x, m.c, p.x + A.r[0] * dm, p.z + A.r[1] * dm, { style: 'v2', pose: 'fly', mood: 'shock', rot: u * 12, noShadow: u > 0.02 }, p.y + Math.max(0, lift));
      }
      const jj = clamp(Math.floor((t - t0) / step + 0.6), 0, 4), tcj = t0 + jj * step, pv = mvAt(m, 'v' + order[jj]), qv = proj(m.c, [pv.x, pv.y + 1.2, pv.z]), Pv = ppm(m, 'v' + order[jj]);
      const press = clamp(1 - Math.abs(t - tcj - 0.05) / 0.09), done = t > t0 + 4 * step + 0.35;
      const tx = lerp(qv[0] + 150, qv[0] + 40, 0.0), ty = qv[1] - 160 + press * 170 - (done ? ease((t - t0 - 4 * step - 0.35) / 0.25) * 1400 : 0);
      if (t < t0 + 4 * step + 0.9) thumb(x, tx, ty, 460, 0.3 + press * 0.15, press);
      gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [0.8, 0.2], bob: hop(t, 1, 0.01) });
      stats(x, t, at(19));
    }),
    // ===== DEATH 1: the slow hello (cafe) =====
    SH('d1a', W_.d1a, (x, m, t, lt) => cafe(x, m, t, 'a')),
    SH('d1b', W_.d1b, (x, m, t, lt) => cafe(x, m, t, 'b')),
    SH('d1c', W_.d1c, (x, m, t, lt) => cafe(x, m, t, 'c')),
    SH('d1d', W_.d1d, (x, m, t, lt) => cafe(x, m, t, 'd')),
    // ===== DEATH 2: nothing happens (gas station) =====
    SH('d2a', W_.d2a, (x, m, t, lt) => gas(x, m, t, 'a')),
    SH('d2b', W_.d2b, (x, m, t, lt) => gas(x, m, t, 'b')),
    SH('d2c', W_.d2c, (x, m, t, lt) => gas(x, m, t, 'c')),
    SH('d2d', W_.d2d, (x, m, t, lt) => gas(x, m, t, 'd')),
    // ===== DEATH 3: the good part comes late (stage) =====
    SH('d3a', W_.d3a, (x, m, t, lt) => show(x, m, t, 'a')),
    SH('d3b', W_.d3b, (x, m, t, lt) => show(x, m, t, 'b')),
    SH('d3c', W_.d3c, (x, m, t, lt) => show(x, m, t, 'c')),
    SH('d3d', W_.d3d, (x, m, t, lt) => show(x, m, t, 'd')),
    SH('d3e', W_.d3e, (x, m, t, lt) => show(x, m, t, 'e')),
    // ===== PAYOFF =====
    SH('best', W_.best, (x, m, t, lt) => {
      gio(x, m, 'gio', { pose: t < at(60) ? 'hips' : 'point', mood: 'smug', look: [-0.3, 0.1], bob: hop(t, 1, 0.01), tilt: Math.sin(t * 4) * 0.03 });
      dave(x, m, 'dave', { pose: 'idle', mood: 'dizzy', tilt: Math.sin(t * 9) * 0.08, lean: Math.sin(t * 6) * 0.06 });
      const q = headAt(m, 'dave', 2.35); dizzyStars(x, q[0], q[1], 110, t);
      const s = 380; thumb(x, 930 + Math.sin(t * 1.5) * 12, 330 + Math.sin(t * 2) * 10, s, 0.12, 0);   // the giant thumb waits in the corner
    }),
    SH('like', W_.like, (x, m, t, lt) => {
      const u = ease((t - at(63) + 0.05) / 0.3), bounce = t > at(63) + 0.3 ? Math.sin((t - at(63) - 0.3) * 14) * 0.05 * Math.exp(-(t - at(63) - 0.3) * 3) : 0;
      dave(x, m, 'dave', { pose: 'idle', mood: t < at(65) - 0.2 ? 'dizzy' : 'happy', tilt: t < at(65) ? Math.sin(t * 9) * 0.08 : 0, look: [0.5, 0.6], lean: t < at(65) ? Math.sin(t * 6) * 0.05 : 0 });
      if (t < at(65)) { const q = headAt(m, 'dave', 2.35); dizzyStars(x, q[0], q[1], 100, t); }
      thumbsUp(x, lerp(1500, 740, u), 700 + (1 - u) * -80, 240 * (1 + bounce), -0.12 + bounce);
      if (u > 0.95) { const k = clamp((t - at(63) - 0.3) / 0.5); for (let i = 0; i < 6; i++) { const a = -Math.PI + i * 0.5; line(x, [[610 + Math.cos(a) * 330, 560 + Math.sin(a) * 330], [610 + Math.cos(a) * (390 + 40 * k), 560 + Math.sin(a) * (390 + 40 * k)]], '#fff6b0', 10); } }
    }),
    SH('watch', W_.watch, (x, m, t, lt) => {
      gio(x, m, 'gio', { pose: t > at(69) - 0.1 ? 'thumb' : 'point', flip: false, mood: 'happy', look: [0, 0], bob: hop(t, 1, 0.03) });
      dave(x, m, 'dave', { pose: 'wave', mood: 'happy', bob: hop(t, 2, 0.04) });
      confetti(x, at(69), t);
      const k = pop(t, 28.3, 0.2) * (t > 30.3 ? 1 - clamp((t - 30.3) / 0.12) : 1);
      if (k > 0) { x.save(); x.translate(495, 420); x.scale(back(k), back(k)); x.fillStyle = 'rgba(16,12,28,.94)'; x.beginPath(); x.roundRect(-380, -160, 760, 320, 50); x.fill(); x.lineWidth = 12; x.strokeStyle = '#7dffa0'; x.stroke();
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#c9c2e8'; x.font = '700 52px P'; x.fillText('YOU ARE STILL HERE', 0, -95, 700); x.fillStyle = '#7dffa0'; x.font = '700 150px P'; x.fillText(t.toFixed(1), -30, 20); x.font = '700 70px P'; x.fillText('s', 260, 44); x.restore(); x.textBaseline = 'alphabetic'; }
    }),
    SH('asks1', W_.asks1, (x, m, t, lt) => {
      gio(x, m, 'gio', { pose: 'point', mood: 'happy', look: [-0.6, 0], bob: hop(t, 1, 0.02) }); dave(x, m, 'dave', { pose: 'thumb', mood: 'happy', look: [0.6, 0], bob: hop(t, 2, 0.02) });
      const w = at(70); askCard(x, 1, 'TYPE HOW MANY SECONDS', t, w, 330);
      const full = '3 seconds', n = clamp((t - w - 0.9) / 0.7); typedBox(x, full.slice(0, Math.floor(n * full.length)), pop(t, w + 0.5, 0.25), t, 560);
    }),
    SH('asks2', W_.asks2, (x, m, t, lt) => {
      gio(x, m, 'gio', { pose: 'wave', mood: 'laugh', bob: hop(t, 1, 0.03) }); dave(x, m, 'dave', { pose: 'point', mood: 'happy', bob: hop(t, 2, 0.03) });
      askCard(x, 1, 'TYPE HOW MANY SECONDS', t, 0, 330);
      const w2 = at(78), w3 = 33.45; askCard(x, 2, 'SUBSCRIBE', t, w2, 520, '#ff5a5a'); askCard(x, 3, 'SEND TO A FRIEND', t, w3, 710, '#4ff0e0');
      if (t > w2 + 0.3 && t < w2 + 0.9) { const k = (t - w2 - 0.3) / 0.6; x.save(); x.translate(760, 590 - k * 20); path(x, [[0, 0], [0, 70], [20, 54], [34, 84], [50, 76], [36, 48], [62, 46]], '#fff', INK, 6); x.restore(); }
    }),
    { from: W_.loop, name: 'loop', capY: 1280, draw(t, lt, k) {
      const m = mv('loop', 0);
      return { c: m.c, bg: x => mvPlate(x, m), fg: x => {
        const Tw = 34.5, back1 = 34.8, hv = hoverAt(m, 'dave', t, { gap: 0.14 }), ty = 760;
        const ret = ease((t - back1) / 0.24), gapR = lerp(4.5, 0.14, ret);
        const hv2 = hoverAt(m, 'dave', t, { gap: gapR });
        const fl = flickPos(t, Tw, { x: 560, y: 300 }, ty, 520), calm = t < back1 + 0.05;
        dave(x, m, 'dave', calm ? { pose: 'idle', mood: t < Tw ? 'happy' : 'worried', look: [0, 0.4] } : { pose: 'idle', mood: 'shock', look: [0, 1.0], tilt: Math.sin(t * 38) * 0.02, bob: Math.sin(t * 31) * 0.01 });
        const off = t >= Tw ? clamp((fl.x - 300 - 935) , -1500, 0) : 0;
        const cx = i => { const yy = [330, 520, 710][i], lean = 0.6 * (ty - yy); return t >= Tw ? Math.min(0, fl.x + lean - 270 - 935) : 0; };
        [['TYPE HOW MANY SECONDS', KEYS, 330], ['SUBSCRIBE', '#ff5a5a', 520], ['SEND TO A FRIEND', '#4ff0e0', 710]].forEach(([s1, col, yy], i) => { x.save(); x.translate(cx(i), 0); askCard(x, i + 1, s1, t, -9, yy, col); x.restore(); });
        if (t >= back1 - 0.02) { thumbShade(x, hv2.top[0], hv2.top[1] + 0.35 * hv2.s, hv2.s * 1.15, 0.12 + 0.4 * clamp(1 - gapR / 0.6)); thumb(x, hv2.x, hv2.y, hv2.s, Math.sin(t * 1.3) * 0.02, 0); sweat(x, headAt(m, 'dave', 2.0)[0] + 130, headAt(m, 'dave', 2.0)[1] - 70, t, 3, '#8fd8ff', 80); }
        else if (fl.ph < 3) drawFlick(x, fl, t, Tw);
        if (t > 34.95) badge(x, '2', 34.95, t);
      } };
    } },
  ],
  sfx: () => [
    ['ding', at(19) + 0.14], ['whoosh', at(24) + 0.02], ['whoosh', F1() + 0.03], ['whoosh', F2() + 0.03], ['whoosh', F3() + 0.03], ['whoosh', at(56) + 0.1], ['pop', at(63) + 0.02], ['click', at(78) + 0.22],
  ],
});


// ================================================================ the places
const SIT = 0.3;   // how far a seated Dave is lower than a standing one
function table(g, o) {
  [-1, 1].forEach(s => { line(g, [[s * 0.5, 0.68], [s * 0.56, 0.0]], INK, 0.11); line(g, [[s * 0.5, 0.68], [s * 0.56, 0.0]], '#7a5232', 0.06); });
  rbox(g, -0.78, 0.6, 1.56, 0.17, 0.05, '#c9a876', INK, 0.045); rbox(g, -0.82, 0.74, 1.64, 0.1, 0.045, '#f4e8cf', INK, 0.045);
}
function tripod(g, ox, oy, t, rec, rot = 0) {
  g.save(); g.translate(ox, oy); g.rotate(rot);
  [-1, 0, 1].forEach(s => line(g, [[0, 0.24], [s * 0.15, 0]], INK, 0.04));
  rbox(g, -0.1, 0.2, 0.2, 0.36, 0.035, '#2b2f3d', INK, 0.03); ell(g, -0.035, 0.49, 0.04, 0.04, '#0b0d14', '#9aa3b5', 0.014); ell(g, -0.035, 0.49, 0.015, 0.015, '#5a7bff');
  ell(g, 0.05, 0.5, 0.018, 0.018, rec && Math.sin(t * 8) > -0.2 ? '#ff2b2b' : '#5a2020');
  g.restore();
}
function chair(g) { // a cafe chair seen from the front: the back rest is what shows behind the sitter
  line(g, [[-0.28, 0.5], [-0.3, 0.0]], INK, 0.07); line(g, [[0.28, 0.5], [0.3, 0.0]], INK, 0.07);
  rbox(g, -0.34, 0.42, 0.68, 0.1, 0.04, '#d6382a', INK, 0.04); rbox(g, -0.34, 0.5, 0.68, 0.75, 0.1, '#d6382a', INK, 0.045); rbox(g, -0.26, 0.6, 0.52, 0.5, 0.06, '#ee5646', null, 0);
}
const viewfinder = (x, t, a = 1) => { x.save(); x.globalAlpha = a; x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 7; x.lineCap = 'round';
  [[70, 200, 1, 1], [1010, 200, -1, 1], [70, 1380, 1, -1], [1010, 1380, -1, -1]].forEach(([px, py, sx, sy]) => { x.beginPath(); x.moveTo(px, py + sy * 70); x.lineTo(px, py); x.lineTo(px + sx * 70, py); x.stroke(); });
  if (Math.sin(t * 6) > -0.2) ell(x, 108, 366, 15, 15, '#ff2b2b'); x.fillStyle = '#fff'; x.font = '700 40px P'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeText('REC', 140, 368); x.fillText('REC', 140, 368); x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; };

function cafe(x, m, t, v) {
  const T0 = at(26), Tf = F1(), A = axes(m, 'dave');
  const hv0 = hoverAt(m, 'dave', t, { gap: 0.5 + 4.2 * (1 - ease((t - (Tf - 1.05)) / 0.55)), size: 1.4, crouch: SIT });
  const ty = mvScreen(m, 'dave', 1.0)[1], fl = flickPos(t, Tf, hv0, ty, hv0.s), gone = fl.ph === 3 || (fl.ph === 2 && false);
  const after = t - Tf - 0.1;                                                    // time since Dave left
  const posChair = flo(m, 'dave', 0, 0.35), posTable = flo(m, 'dave', 0, -0.55);
  billboard(x, m.c, posChair, g => chair(g));
  // Dave: setting up, slow sip, fixing the cap, hello, then swiped
  const sip = t > at(28) - 0.05 && t < at(28) + 0.45, fix = t >= at(28) + 0.45 && t < at(28) + 0.95, wave = t > at(31) - 0.05;
  const po = { sit: true, bob: -SIT, style: 'dave', look: [0, 0.1] };
  if (!sip && !fix && !wave) Object.assign(po, { pose: t < at(28) ? 'push' : 'idle', mood: t < at(26) + 0.5 ? 'neutral' : 'smug', look: [0, -0.3] });
  if (sip) Object.assign(po, { arms: [[-0.34, 0.84, -0.36, 0.6], [0.42, 0.98, 0.2, 1.3]], mood: 'proud', hold: g => cup(g, 0.2, 1.22, 0.3) });
  if (fix) Object.assign(po, { arms: [[-0.34, 0.84, -0.36, 0.6], [0.5, 1.2, 0.3, 1.88]], mood: 'smug', look: [0, 1] });
  if (wave) Object.assign(po, { arms: [[-0.34, 0.84, -0.36, 0.6], [0.56 + Math.sin(t * 14) * 0.06, 1.15, 0.6 + Math.sin(t * 14) * 0.14, 1.55]], mood: t < at(33) ? 'happy' : 'laugh', look: [0, 0], tilt: Math.sin(t * 7) * 0.04 });
  const away = carried(x, m, 'dave', t, Tf, fl, po);
  if (away && after > 0 && false) {}
  // table with cup and the phone on its tripod; everything wobbles when the thumb has gone by
  const w = after > 0 ? Math.exp(-after * 3.2) : 0, wob = Math.sin(after * 30) * w;
  billboard(x, m.c, posTable, g => {
    table(g);
    const cupGone = sip && !away;
    if (!sip) cup(g, -0.4 + (after > 0 ? Math.sin(after * 20) * 0.03 * w : 0), 0.84, wob * 0.35);
    tripod(g, 0.42, 0.84, t, t > at(26) + 0.6 && !(away && after > 0.5 && false), wob * 0.18);
    if (after > 0 && after < 0.9) { const u = after / 0.9; g.save(); g.translate(0.6 - u * 3.2, 0.9 + Math.sin(u * 3.14) * 0.5); g.rotate(u * 9); path(g, [[-0.1, -0.07], [0.1, -0.07], [0.1, 0.07], [-0.1, 0.07]], '#fff', INK, 0.02); g.restore(); }   // the napkin that flies away
    if (!away || after < 0.3) for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; ell(g, -0.4 + Math.sin(u * 6 + i) * 0.04, 1.08 + u * 0.3, 0.03 + u * 0.03, 0.04 + u * 0.03, `rgba(255,255,255,${0.7 * (1 - u)})`); }   // steam
  });
  // the shadow that creeps over Dave, then the thumb
  if (!away) thumbShade(x, hv0.top[0], hv0.top[1] + 0.5 * hv0.s, hv0.s * 1.2, 0.5 * clamp(1 - (fl.ph === 0 ? (hv0.y + 0.0 - (hv0.top[1] - 4 * hv0.s)) / (4 * hv0.s) * 0 : 0)) * clamp((t - (Tf - 1.3)) / 0.9));
  drawFlick(x, fl, t, Tf);
  if (fl.ph === 2 && t - Tf > 0.06 || (t > Tf + 0.06 && t < Tf + 0.65)) burst(x, 520, 640, 'SWIPE!', 0.85, clamp((t - Tf - 0.06) / 0.55));
  if (v === 'b' || v === 'c') viewfinder(x, t, v === 'b' ? pop(t, at(28) + 0.5, 0.2) : 1);
  if (v === 'b' && t > at(28) + 0.85 && t < at(28) + 1.5) txt(x, 'ahem...', 640, 640, 74, '#fff', pop(t, at(28) + 0.85), 0.08);
  deathUI(x, t, 1, T0, 'SLOW HELLO', Tf, Tf + 0.5);
}

function gas(x, m, t, v) {
  const T0 = at(37), Tf = F2(), P = mvAt(m, 'dave'), A = axes(m, 'dave');
  const arr = clamp((t - at(37) - 0.0) / 0.85), walking = arr < 1 && t < 15.35;
  const hv0 = hoverAt(m, 'dave', t, { gap: 0.5 + 4.2 * (1 - ease((t - (Tf - 1.1)) / 0.6)), size: 1.4 });
  const ty = mvScreen(m, 'dave', 1.35)[1], fl = flickPos(t, Tf, hv0, ty, hv0.s), after = t - Tf - 0.1;
  const spiderU = clamp((t - at(41)) / 1.9), spY = v === 'd' ? lerp(2.15, 1.5, ease(clamp((t - at(43)) / 1.2))) : lerp(3.6, 2.2, ease(spiderU));
  const pose = Object.assign({}, v === 'c' || v === 'd' ? { pose: 'hips', mood: 'smug', look: [0, 0.3] } : { pose: 'hips', mood: 'smug', look: [0, 0.3] });
  if (v === 'd') Object.assign(pose, { mood: 'proud', look: [0, 0], tilt: Math.sin(t * 2) * 0.012 });
  if (v === 'a') {                                                                // strides in from the right, then freezes
    const r = lerp(3.0, 0, ease(arr)); const o2 = walking ? { pose: 'hips', mood: 'smug', walk: t * 12, flip: true, look: [-0.4, 0.2], bob: hop(t, 0, 0.03) } : pose;
    const P2 = ppm(m, 'dave'); const dm = r; const q = mvAt(m, 'dave'); actor(x, m.c, q.x + A.r[0] * dm, q.z + A.r[1] * dm, Object.assign({ style: 'dave' }, o2), q.y);
    if (!walking && t > 15.35) sparkle(x, mvScreen(m, 'dave', 1.6)[0] + 150, mvScreen(m, 'dave', 1.6)[1] - 60, 24, t);
  } else if (v === 'b') {
    const tw = clamp((t - at(39) + 0.15) / 1.45), rr = lerp(4.5, -4.5, tw), hopy = Math.abs(Math.sin(tw * 17)) * 0.35;
    const q = mvScreen(m, 'dave', 1.6), lk = flo(m, 'dave', rr, -2.4, 0), tws = proj(m.c, lk);
    dave(x, m, 'dave', Object.assign({}, pose, { look: [clamp((tws[0] - 540) / 300, -1, 1), 0.2] }));
    // dust and the tumbleweed in front of Dave, rolling right to left
    for (let i = 0; i < 6; i++) { const u = tw - i * 0.03; if (u > 0 && u < 1) billboard(x, m.c, flo(m, 'dave', lerp(4.5, -4.5, u) + 0.3 + i * 0.07, -2.4, 0.1 + i * 0.03), g => ell(g, 0, 0, 0.1 + i * 0.05, 0.08 + i * 0.04, `rgba(215,190,150,${0.5 - i * 0.07})`)); }
    if (tw > 0 && tw < 1) billboard(x, m.c, flo(m, 'dave', rr, -2.4, 0.55 + hopy), g => { g.scale(1.55, 1.55); tumbleweed(g, tw * 22); });
  } else if (v === 'c') {
    const sw = Math.sin(t * 9) * (t > at(42) ? 0.25 : 0);
    gio(x, m, 'gio', { arms: [[-0.45, 1.0, -0.66 + sw * 0.1, 1.28 + sw * 0.08], [0.36, 0.88, 0.38, 0.62]], mood: seq(t, [[0, 'neutral'], [at(41) + 0.1, 'angry'], [at(42), 'worried']]), look: [seq(t, [[0, 0.9], [at(41) + 0.05, 0.9], [at(42), -0.9]]), t > at(42) ? -0.5 : 0.1], bob: hop(t, 2, 0.012), tilt: t > at(42) ? 0.06 : 0,
      hold: g => stopwatch(g, -0.72, 1.46, 0.2, t) });
    actor(x, m.c, P.x, P.z, Object.assign({ style: 'dave' }, pose), P.y);
  } else {                                                                         // d: close-up, eyes shut, spider, flick
    const gone = carried(x, m, 'dave', t, Tf, fl, Object.assign({ style: 'dave' }, pose));
  }
  if (v === 'b' || v === 'c') { /* nothing else */ }
  // the spider hangs on its thread from above the picture (in front of Dave's cap, then his face)
  if (v === 'c' || v === 'd') {
    const sp = proj(m.c, [P.x + 0.0, P.y + spY, P.z - 0.25]), s2 = ppm(m, 'dave'), swing = Math.sin(t * 2.6) * 0.1 * (v === 'd' ? 1 + (after > 0 ? 1.5 : 0) : 0.4) * s2 * 0.5;
    if (!(v === 'c' && false)) { const sx = sp[0] + swing; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 4; x.beginPath(); x.moveTo(sx, -40); x.lineTo(sx, sp[1] - 0.06 * s2); x.stroke();
      billboard(x, m.c, [P.x + swing / s2 * 0 + (swing / ppm(m, 'dave')), P.y + spY, P.z - 0.25], g => spider(g, 0, 0, t, 1.0)); }
  }
  if (v === 'd' && fl.ph < 3) { if (fl.ph < 2) thumbShade(x, hv0.top[0], hv0.top[1] + 0.5 * hv0.s, hv0.s * 1.2, 0.5 * clamp((t - (Tf - 1.3)) / 0.9)); drawFlick(x, fl, t, Tf); }
  if (v === 'd' && t > Tf + 0.06 && t < Tf + 0.65) burst(x, 520, 640, 'NEXT!', 0.85, clamp((t - Tf - 0.06) / 0.55));
  deathUI(x, t, 2, T0, 'NOTHING HAPPENS', Tf, Tf + 0.5);
}

function show(x, m, t, v) {
  const T0 = at(46), Tf = F3(), Ls = at(48) + 0.45, Lo = at(56) + 0.04, P = mvAt(m, 'dave'), R = mvAt(m, 'rocket');
  const A = axes(m, 'rocket'), cen = [R.x, R.y, R.z];
  const sp = (rr, aa, h = 0) => [cen[0] + A.r[0] * rr + A.a[0] * aa, cen[1] + h, cen[2] + A.r[1] * rr + A.a[1] * aa];
  const ROPE = 1.0, TURNS = 2.6, N = 90, rp = u => sp(Math.cos(Math.PI + u * TURNS * 6.2832) * ROPE * (1 - u * 0.9), Math.sin(Math.PI + u * TURNS * 6.2832) * ROPE * (1 - u * 0.9));
  const uSpark = clamp((t - Ls) / (Lo - 0.02 - Ls)), lit = t > Ls;
  // the spotlight on the empty or full spot, the beam and the pool of light
  const c0 = flo(m, 'dave', 0, 0), ring2 = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; ring2.push([c0[0] + Math.cos(a) * 1.25, c0[1], c0[2] + Math.sin(a) * 1.25]); }
  poly(x, m.c, [[c0[0] - 0.35, 9, c0[2]], [c0[0] + 0.35, 9, c0[2]], [c0[0] + 1.2, 0, c0[2]], [c0[0] - 1.2, 0, c0[2]]], 'rgba(255,240,170,.10)', null, 0);
  poly(x, m.c, ring2, 'rgba(255,240,170,.20)', null, 0);
  // Gio watches from the left, arms folded
  const rkt = Math.sin(t * 7) * 0.012;
  if (v !== 'e' && v !== 'c') gio(x, m, 'gio', { pose: 'hips', mood: t > Lo ? 'shock' : 'smug', look: [0.9, t > Lo ? 0.9 : 0], bob: hop(t, 1, 0.008), tilt: t > Lo ? 0.04 : 0 });
  // the coiled fuse: burnt part grey, rest tan, the spark runs round and round
  const pts = []; for (let i = 0; i <= N; i++) pts.push(rp(i / N));
  gline(x, m.c, pts, INK, 0.09);
  for (let i = 0; i < N; i++) { const u = i / N; gline(x, m.c, [pts[i], pts[i + 1]], lit && u < uSpark ? '#3a3a42' : '#d8b878', lit && u < uSpark ? 0.05 : 0.055); }
  if (lit && t < Lo + 0.05) { const q = proj(m.c, rp(uSpark)), sz = 1 + 0.25 * Math.sin(t * 50); glow(x, q[0], q[1], 70 * sz, '#ffb13b'); star(x, q[0], q[1], 22 * sz, '#fff3a0', '#ff8c1f', 4, t * 9, 6); }
  // the rocket: waits, shakes, lifts off on a path, flame and smoke
  const tau = Math.max(0, t - Lo), ry = tau > 0 ? 13 * tau * tau : 0, shake = t > Lo - 0.25 && t < Lo + 0.12 ? Math.sin(t * 90) * 0.02 : 0;
  for (let i = 0; i < 16; i++) { const ts = Lo + i * 0.04, age = t - ts; if (age <= 0 || age > 1.0) continue; const yy = 13 * (ts - Lo) * (ts - Lo); billboard(x, m.c, sp(Math.sin(i * 2.3) * 0.12, 0.0, yy + 0.1), g => ell(g, 0, 0, 0.14 + age * 0.75, 0.13 + age * 0.65, `rgba(240,235,245,${0.8 * (1 - age)})`, null, 0)); }
  billboard(x, m.c, sp(shake * 4, 0, ry), g => { g.rotate(shake * 6); g.scale(1.25, 1.25); rocket(g, tau > 0 ? 1 : (t > Lo - 0.2 ? 0.3 : 0), t); });
  if (tau > 0 && tau < 0.7) { const q = proj(m.c, sp(0, 0, ry)); glow(x, q[0], q[1], 260, '#ff8c1f'); }
  if (t > Lo - 0.06 && t < Lo + 0.4) { const q = proj(m.c, sp(0, 0, 0.1)); star(x, q[0], q[1], 60 * (1 - clamp((t - Lo) / 0.4)), '#fff7c0', '#ff8c1f', 5, t * 10, 8); }
  // Dave
  const hv0 = hoverAt(m, 'dave', t, { gap: 0.5 + 4.2 * (1 - ease((t - (Tf - 1.1)) / 0.6)), size: 1.4 });
  const ty = mvScreen(m, 'dave', 1.35)[1], fl = flickPos(t, Tf, hv0, ty, hv0.s);
  let away = false;
  if (v === 'a') {
    dave(x, m, 'dave', t < at(47) + 0.6 ? { pose: 'present', mood: 'smug', look: [0.8, 0.1], bob: hop(t, 0, 0.012) } : { pose: 'present', mood: 'proud', walk: t * 11, look: [0.8, 0.1] });
  } else if (v === 'b') {
    const kneel = t > at(48) + 0.1 && t < Ls + 0.3, walkBack = t >= Ls + 0.3 && t < Ls + 1.1, back0 = clamp((t - Ls - 0.3) / 0.8), q = mvAt(m, 'dave'), r = walkBack ? lerp(0.6, 0, ease(back0)) : (t < Ls + 0.3 ? 0.6 : 0);
    const dm = r, A2 = axes(m, 'dave');
    const o = kneel ? { pose: 'push', crouch: 0.38, mood: 'neutral', look: [0.4, -0.8], hold: g => { line(g, [[0.5, 0.18], [0.64, 0.12]], '#c9a876', 0.03); const k = Math.sin(t * 30); ell(g, 0.66, 0.16, 0.045, 0.07 + 0.01 * k, '#ffb13b', INK, 0.012); } } :
      (walkBack ? { pose: 'hips', mood: 'smug', walk: t * 12, look: [-0.5, 0.1], flip: false, bob: hop(t, 0, 0.02) } : (t < at(48) + 0.1 ? { pose: 'present', mood: 'smug', walk: t * 11 } : { arms: [[-0.52, 0.9, -0.24, 0.7], [0.52, 0.9, 0.24, 0.7]], pose: undefined, mood: t > Ls + 1.5 ? 'smug' : 'neutral', look: [0.8, 0.2], tilt: t > Ls + 1.1 ? Math.sin(t * 5) * 0.03 : 0 }));
    actor(x, m.c, q.x + A2.r[0] * dm, q.z + A2.r[1] * dm, Object.assign({ style: 'dave' }, o), q.y);
  } else if (v === 'c') {
    const up = clamp((t - at(53)) / 0.2), o = { arms: [[-0.62, 1.3 + 0.0, -0.56, 1.72], [0.6, 1.3, 0.56, 1.72]], mood: t < at(54) ? 'neutral' : 'happy', look: [0, 0.4], bob: hop(t, 0, 0.05) * up, tilt: Math.sin(t * 8) * 0.03 };
    if (t < at(53)) { o.arms = [[-0.52, 0.9, -0.24, 0.7], [0.52, 0.9, 0.24, 0.7]]; }
    away = carried(x, m, 'dave', t, Tf, fl, Object.assign({ style: 'dave' }, o));
  }
  if (v === 'c' && fl.ph < 3) { if (fl.ph < 2) thumbShade(x, hv0.top[0], hv0.top[1] + 0.5 * hv0.s, hv0.s * 1.2, 0.5 * clamp((t - (Tf - 1.3)) / 0.9)); drawFlick(x, fl, t, Tf); }
  if (v === 'c' && t > Tf + 0.06 && t < Tf + 0.65) burst(x, 520, 640, 'GONE!', 0.85, clamp((t - Tf - 0.06) / 0.55));
  if (v === 'd' || v === 'c' || v === 'b') { /* the thumb of the flick is only in c */ }
  if (v === 'e') {   // Dave's cap, flicked away with him, lands on Gio's head; Gio does not react
    const tf = at(57) + 0.0, fall = clamp((t - tf) / 0.45), land = t - tf - 0.45, bnc = land > 0 ? Math.abs(Math.sin(land * 12)) * 0.16 * Math.exp(-land * 5) : 0, gq = mvAt(m, 'gio');
    gio(x, m, 'gio', { pose: t < tf + 0.6 ? 'hips' : 'present', mood: t < tf + 0.5 ? 'neutral' : 'smug', look: [0, t < tf + 0.5 ? 1.0 : 0.1], tilt: t > tf + 0.5 ? 0.05 : 0, bob: land > 0 && land < 0.3 ? -0.06 * Math.exp(-land * 8) : 0 });
    billboard(x, m.c, [gq.x, gq.y + 1.78 + (fall < 1 ? 7 * (1 - fall * fall) : bnc), gq.z - 0.05], g => { g.scale(0.85, 0.85); cap(g, fall < 1 ? fall * 7 : 0.18); });
    if (land > 0 && land < 0.3) { const q = headAt(m, 'gio', 2.2); burst(x, q[0] - 60, q[1] - 220, 'PLOP', 0.5, clamp(land / 0.3)); }
  }
  deathUI(x, t, 3, T0, 'COMES LATE', Tf, Tf + 0.5);
}
