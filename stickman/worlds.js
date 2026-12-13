// Extra 3D worlds, so no two episodes look the same (owner, 13 December 2026: "always different videos, not the same
// city or buildings every time, original, beautiful and cool like the sub war video"). Loaded after engine.js.
// Every world is a background: draw it in a shot's bg, then draw actors in fg. Use a wide lens, cam({ f: 1100, ... }).
// Actors have room at z 3..8, |x| < 3. All art is our own.

const horizonOf = c => ({ hz: c.cy + c.sy + c.f * Math.tan(c.pitch), vx: W / 2 + c.sx - c.f * Math.tan(c.yaw) });
function skyFill(x, hz, cols, rise = 1200) { const g = x.createLinearGradient(0, hz - rise, 0, hz); cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
function stars(x, c, hz, t, n = 110) { for (let i = 0; i < n; i++) { const px = ((rnd(i + 200) * 1500 - c.yaw * 600) % 1300 + 1300) % 1300 - 100, py = rnd(i + 300) * Math.max(0, hz - 420); x.fillStyle = `rgba(255,248,235,${0.25 + 0.65 * Math.abs(Math.sin(t * 1.7 + i * 2.1))})`; x.beginPath(); x.arc(px, py, 1.2 + rnd(i) * 2.4, 0, 7); x.fill(); } }
const quad = (x, c, x0, x1, z0, z1, col, y = 0, ink, lw) => poly(x, c, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, ink, lw);
function ground(x, c, x0, x1, z0, z1, cols, y = 0) {
  if (!trace(x, c, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]])) return;
  const { hz } = horizonOf(c), g = x.createLinearGradient(0, hz, 0, H); cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col)); x.fillStyle = g; x.fill();
}
function box(x, c, x0, x1, y0, y1, z0, z1, front, side, top, ink = INK) {
  if (c.y > y1) poly(x, c, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], top, ink, 0.035);
  if (c.x < x0) poly(x, c, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], side, ink, 0.04);
  if (c.x > x1) poly(x, c, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], side, ink, 0.04);
  if (c.z < z0) poly(x, c, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], front, ink, 0.045);
}
function label(g, text, x0, y0, size, col, stroke) { g.save(); g.translate(x0, y0); g.scale(0.01, -0.01); g.font = `700 ${size}px P`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke) { g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, 0, 0); } g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); }
function bulbs(x, c, a, b, t, sag = 0.6, n = 16) {
  const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag, lerp(a[2], b[2], u)]); }
  gline(x, c, pts, '#1b1224', 0.025);
  pts.forEach((p, i) => { if (i === 0 || i === n) return; const v = toCam(c, p); if (v[2] < 0.6) return; const s = scr(c, v), k = c.f / v[2], col = ['#ffe04d', '#ff5c9d', '#4fe3d8', '#b48cff'][i % 4];
    glow(x, s[0], s[1] + 0.06 * k, Math.min(90, 0.26 * k * (0.85 + 0.15 * Math.sin(t * 4 + i))), col); x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(s[0], s[1] + 0.06 * k, Math.max(2, 0.045 * k), 0, 7); x.fill(); });
}
function fireworks(x, c, t, amt = 1) {
  const { hz } = horizonOf(c);
  for (let i = 0; i < 4; i++) {
    const per = 1.3, u = t + i * 0.47, ph = (u % per) / per, n = Math.floor(u / per);
    const fx = 120 + rnd(n * 7 + i) * 840, fy = hz - 640 - rnd(n * 13 + i) * 330, r = easeOut(ph) * (110 + rnd(n + i * 3) * 120), col = ['#ffe04d', '#4fe3d8', '#ff5c9d', '#b48cff'][(n + i) % 4];
    x.globalAlpha = clamp(1.35 - ph * 1.35) * amt; glow(x, fx, fy, r + 50, col); x.strokeStyle = col; x.lineWidth = 7; x.lineCap = 'round';
    for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2 + n; x.beginPath(); x.moveTo(fx + Math.cos(a) * r * 0.62, fy + Math.sin(a) * r * 0.62 + ph * ph * 40); x.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r + ph * ph * 70); x.stroke(); }
    x.globalAlpha = 1;
  }
}

// ---------- 1. tropical beach, bright day ----------
function beach3d(x, c, t = 0) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#0f55b8', '#2e98e8', '#8fd8f6', '#ffedc8']);
  glow(x, vx - 270, hz - 800, 430, '#fff0a8'); x.fillStyle = '#fffbe0'; x.beginPath(); x.arc(vx - 270, hz - 800, 82, 0, 7); x.fill();
  for (let i = 0; i < 5; i++) { const px = ((rnd(i) * 1700 + t * (9 + rnd(i + 2) * 9) - c.yaw * 700) % 1700 + 1700) % 1700 - 300, py = hz - 330 - rnd(i + 9) * 520; [['#cfeaff', 14], ['#ffffff', 0]].forEach(([col, off]) => { x.fillStyle = col; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(px + k * 52, py + off - Math.sin((k + 0.4) * 0.75) * 34, 34 + rnd(i * 7 + k) * 22, 0, 7); x.fill(); } x.fillRect(px - 10, py + off - 6, 228, 36); }); }
  ground(x, c, -400, 400, 22, 600, ['#1668a8', '#14a3b8', '#48d3c4']);
  billboard(x, c, [-34, 0, 120], g => { ell(g, 0, 0, 15, 4.2, '#2f9b62', INK, 0.25); ell(g, 8, 0, 9, 2.6, '#3fb574'); for (let i = 0; i < 6; i++) { const px = -9 + i * 3.4; line(g, [[px, 3], [px + 0.8, 7 + rnd(i) * 2]], '#4a2c1c', 0.6); for (let k = 0; k < 5; k++) line(g, [[px + 0.8, 7 + rnd(i) * 2], [px + 0.8 + Math.cos(k * 1.3) * 2.6, 7.6 + rnd(i) * 2 + Math.sin(k * 1.3) * 1.3]], '#1f7a4a', 0.55); } });
  [[14, 80, '#ff5c8a'], [-10, 62, '#ffd34d'], [28, 130, '#b48cff']].forEach(([bx, bz, col], i) => billboard(x, c, [bx + Math.sin(t * 0.3 + i) * 1.5, Math.sin(t * 2 + i) * 0.12, bz], g => { path(g, [[-2.2, 0.8], [2.2, 0.8], [1.5, 0], [-1.6, 0]], '#fff7ee', INK, 0.14); line(g, [[0, 0.8], [0, 5.4]], '#3a2a30', 0.14); path(g, [[0.15, 5.2], [2.4, 1.4], [0.15, 1.4]], col, INK, 0.1); path(g, [[-0.15, 4.4], [-1.7, 1.4], [-0.15, 1.4]], '#fff', INK, 0.1); }));
  for (let i = 0; i < 8; i++) { const z = 23 + (((i * 5.5 - t * 2.2) % 44) + 44) % 44; const pts = []; for (let px = -34; px <= 34; px += 2.4) pts.push([px, 0.02, z + Math.sin(px * 0.6 + i * 2 + t * 2) * 0.45]); gline(x, c, pts, `rgba(255,255,255,${0.75 - z / 110})`, 0.16); }
  ground(x, c, -80, 80, -20, 22, ['#f2cd86', '#ffdf9c', '#e8ab5f']);
  quad(x, c, -80, 80, 19.4, 22, '#d9a466', 0.003);
  { const pts = []; for (let px = -34; px <= 34; px += 1.2) pts.push([px, 0.02, 21.8 + Math.sin(px * 0.9 + t * 2.6) * 0.35 + Math.sin(px * 0.33) * 0.5]); gline(x, c, pts, '#ffffff', 0.3); }
  for (let i = 0; i < 90; i++) { const px = -13 + rnd(i + 5) * 26, pz = -2 + rnd(i + 6) * 20; quad(x, c, px, px + 0.09, pz, pz + 0.07, i % 7 ? 'rgba(170,105,50,.45)' : '#fff6ea', 0.006); }
  // umbrellas, towels, lifeguard tower
  [[-3.9, 17, '#4fe3d8'], [6.6, 15, '#ffd34d'], [4.3, 11, '#ff5c8a']].forEach(([px, pz, col], i) => {
    quad(x, c, px - 1.5, px - 0.2, pz - 0.9, pz + 1.1, col, 0.01, INK, 0.03); quad(x, c, px - 1.1, px - 0.85, pz - 0.9, pz + 1.1, '#fff6ea', 0.012);
    billboard(x, c, [px, 0, pz], g => { line(g, [[0, 0], [-0.1, 2.3]], '#8a5a3a', 0.09); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-0.1, 2.75); g.lineTo(-1.45 + k * 0.45, 1.98); g.quadraticCurveTo(-1.22 + k * 0.45, 2.16, -1.0 + k * 0.45, 1.98); g.closePath(); g.fillStyle = k % 2 ? '#fff6ea' : col; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.04; g.stroke(); } });
  });
  { const bx = -5.4, bz = 12.6; [[-0.9, 0], [0.9, 0], [-0.9, 1.4], [0.9, 1.4]].forEach(([dx, dz]) => gline(x, c, [[bx + dx * 1.15, 0, bz + dz], [bx + dx * 0.8, 1.7, bz + dz]], '#8a5a3a', 0.14));
    box(x, c, bx - 1.05, bx + 1.05, 1.7, 1.9, bz - 0.2, bz + 1.6, '#e9b36c', '#c98f4e', '#ffd28e'); box(x, c, bx - 0.85, bx + 0.85, 1.9, 3.2, bz, bz + 1.4, '#ff8fb6', '#d96a94', '#ffc1d6');
    quad(x, c, bx - 0.5, bx + 0.5, bz - 0.01, bz - 0.01, '#fff'); poly(x, c, [[bx - 0.55, 2.3, bz - 0.02], [bx + 0.55, 2.3, bz - 0.02], [bx + 0.55, 2.95, bz - 0.02], [bx - 0.55, 2.95, bz - 0.02]], '#7fe0ff', INK, 0.04);
    poly(x, c, [[bx - 1.15, 3.2, bz - 0.15], [bx + 1.15, 3.2, bz - 0.15], [bx, 3.9, bz + 0.7]], '#4fd8cf', INK, 0.05);
    billboard(x, c, [bx, 3.8, bz + 0.7], g => { line(g, [[0, 0], [0, 0.9]], '#3a2a30', 0.05); path(g, [[0, 0.9], [0.7, 0.72 + Math.sin(t * 6) * 0.08], [0, 0.55]], '#ff3b57', INK, 0.025); }); }
  palm(x, c, -8.2, 8.5, 4.8, 3); palm(x, c, 8.0, 9.5, 5.2, 9); palm(x, c, -10.5, 17, 5.5, 14);
  [[3.5, 8.2, '#ff7a59', 0.14], [4.1, 8.6, '#4fe3d8', -0.1]].forEach(([px, pz, col, a]) => billboard(x, c, [px, 0, pz], g => { g.rotate(a); ell(g, 0, 1.0, 0.27, 1.12, col, INK, 0.05); line(g, [[0, 0.1], [0, 1.95]], '#fff', 0.06); }));
  billboard(x, c, [-2.7, 0.3 + Math.abs(Math.sin(t * 3)) * 0.35, 6.8], g => { ['#ff3b57', '#fff', '#2e98e8', '#fff', '#ffd34d', '#fff'].forEach((col, i) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.3, i * 1.047 + t * 2, (i + 1) * 1.047 + t * 2); g.fillStyle = col; g.fill(); }); ell(g, 0, 0, 0.3, 0.3, null, INK, 0.04); });
  x.strokeStyle = '#25405c'; x.lineWidth = 5; x.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const bx = ((rnd(i + 60) * 700 + t * 50) % 1300) - 100, by = hz - 420 - rnd(i + 61) * 300 + Math.sin(t * 2 + i) * 12, f = Math.sin(t * 8 + i * 2) * 10; x.beginPath(); x.moveTo(bx - 22, by - f); x.quadraticCurveTo(bx - 8, by - 8, bx, by); x.quadraticCurveTo(bx + 8, by - 8, bx + 22, by - f); x.stroke(); }
}

// ---------- 2. rooftop at night, neon and moon ----------
// o: {sign: 'SUB HQ'}
function rooftop3d(x, c, t = 0, o = {}) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#04061c', '#14114a', '#3f1c74', '#c2357f']); stars(x, c, hz, t);
  const mx = vx + 250, my = hz - 850; glow(x, mx, my, 370, '#bcd2ff'); x.fillStyle = '#f4f2ff'; x.beginPath(); x.arc(mx, my, 118, 0, 7); x.fill();
  [[-40, -30, 26], [30, 20, 18], [-5, 48, 14], [45, -38, 11]].forEach(([dx, dy, r]) => { x.fillStyle = 'rgba(150,150,200,.4)'; x.beginPath(); x.arc(mx + dx, my + dy, r, 0, 7); x.fill(); });
  [-1, 1].forEach(s => { x.save(); x.translate(vx + s * 420, hz + 40); x.rotate(s * (0.28 + Math.sin(t * 1.3 + s) * 0.3)); const g = x.createLinearGradient(0, 0, 0, -1200); g.addColorStop(0, 'rgba(150,220,255,.3)'); g.addColorStop(1, 'rgba(150,220,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-8, 0); x.lineTo(8, 0); x.lineTo(140, -1200); x.lineTo(-140, -1200); x.fill(); x.restore(); });
  [[170, '#2a1a5c', 18], [95, '#160f36', 11]].forEach(([dz, col, hmax], L) => { const z = c.z + dz; for (let i = -16; i <= 16; i++) { const bx = i * 8.4 + L * 4, h = -7 + rnd(i * 3 + L * 50 + 40) * hmax; poly(x, c, [[bx, -60, z], [bx + 6.8, -60, z], [bx + 6.8, h, z], [bx, h, z]], col); if (rnd(i + L) > 0.6) gline(x, c, [[bx + 3.4, h, z], [bx + 3.4, h + 4, z]], col, 0.5);
    for (let r = h - 1.6; r > h - 18; r -= 2.1) for (let q = 0.8; q < 6; q += 1.7) if (rnd(i * 31 + r * 7 + q + L) > 0.62) poly(x, c, [[bx + q, r, z - 0.05], [bx + q + 0.8, r, z - 0.05], [bx + q + 0.8, r + 0.9, z - 0.05], [bx + q, r + 0.9, z - 0.05]], rnd(i + r + q) > 0.5 ? '#ffd873' : '#6fe8ff'); } });
  billboard(x, c, [-9 + ((t * 0.6) % 18), 9.5, 40], g => { ell(g, 0, 0, 4.2, 1.6, '#e8486f', INK, 0.14); path(g, [[-3.6, 0.4], [-5.6, 1.6], [-5.2, -1.2], [-3.6, -0.4]], '#b8305a', INK, 0.12); path(g, [[-0.9, -1.5], [0.9, -1.5], [0.6, -2.1], [-0.6, -2.1]], '#ffd34d', INK, 0.1); label(g, 'VICE CITY', 0, 0.05, 90, '#fff'); });
  [[-1, 17], [1, 19], [-1, 29], [1, 31]].sort((a, b) => b[1] - a[1]).forEach(([s, z], i) => { const xi = s * 9.5, xo = s * 17, h = 2 + rnd(i + 8) * 6; box(x, c, Math.min(xi, xo), Math.max(xi, xo), -40, h, z, z + 7, '#2b1f5e', '#1b1340', '#3b2a78'); for (let r = h - 1.4; r > -9; r -= 1.6) for (let q = 0.7; q < 6.8; q += 1.6) poly(x, c, [[Math.min(xi, xo) + q, r, z - 0.03], [Math.min(xi, xo) + q + 0.9, r, z - 0.03], [Math.min(xi, xo) + q + 0.9, r + 0.95, z - 0.03], [Math.min(xi, xo) + q, r + 0.95, z - 0.03]], rnd(i * 9 + r + q) > 0.55 ? '#ffd873' : '#140c30'); });
  ground(x, c, -6.6, 6.6, -14, 13, ['#57497c', '#3c3360', '#1f1a38']);
  for (let px = -6; px <= 6; px += 1.5) quad(x, c, px, px + 0.035, -14, 13, 'rgba(10,6,25,.45)', 0.004);
  for (let pz = -6; pz <= 13; pz += 1.5) quad(x, c, -6.6, 6.6, pz, pz + 0.035, 'rgba(10,6,25,.45)', 0.004);
  { const ring = (r, col, y) => { const pts = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; pts.push([Math.cos(a) * r, y, 7.2 + Math.sin(a) * r]); } poly(x, c, pts, col); }; ring(2.6, '#ffd34d', 0.008); ring(2.35, '#3c3360', 0.01); quad(x, c, -1.0, -0.6, 5.9, 8.5, '#f4f2ff', 0.012); quad(x, c, 0.6, 1.0, 5.9, 8.5, '#f4f2ff', 0.012); quad(x, c, -0.6, 0.6, 7.0, 7.45, '#f4f2ff', 0.012); }
  box(x, c, -6.6, 6.6, 0, 0.8, 13, 13.4, '#6b5796', '#4b3c70', '#9c86cc'); box(x, c, -7, -6.6, 0, 0.8, -4, 13.4, '#6b5796', '#55447f', '#9c86cc'); box(x, c, 6.6, 7, 0, 0.8, -4, 13.4, '#6b5796', '#55447f', '#9c86cc');
  { const px = -4.6, pz = 11.2; [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].forEach(([dx, dz]) => gline(x, c, [[px + dx, 0, pz + dz], [px + dx * 0.8, 2.1, pz + dz]], '#1b1224', 0.14));
    billboard(x, c, [px, 2.1, pz], g => { const gr = g.createLinearGradient(-1.2, 0, 1.2, 0); gr.addColorStop(0, '#7a4a38'); gr.addColorStop(0.55, '#c9845a'); gr.addColorStop(1, '#8a5540'); path(g, [[-1.15, 0], [1.15, 0], [1.1, 1.9], [-1.1, 1.9]], gr, INK, 0.06); [0.35, 1.0, 1.55].forEach(y => line(g, [[-1.14, y], [1.14, y]], '#3a2226', 0.06)); path(g, [[-1.3, 1.9], [1.3, 1.9], [0, 2.8]], '#4b3040', INK, 0.06); }); }
  [[4.5, 10.2, 1.1], [-5.4, 6.4, 0.8], [5.3, 5.6, 0.7]].forEach(([px, pz, w]) => { box(x, c, px - w / 2, px + w / 2, 0, w * 0.85, pz, pz + 0.9, '#8d93ad', '#646a86', '#c3c9dd'); billboard(x, c, [px, w * 0.45, pz - 0.02], g => { ell(g, 0, 0, w * 0.27, w * 0.27, '#2a2c40', INK, 0.04); for (let k = 0; k < 4; k++) line(g, [[0, 0], [Math.cos(t * 9 + k * 1.57) * w * 0.23, Math.sin(t * 9 + k * 1.57) * w * 0.23]], '#aeb4cc', 0.05); }); });
  { const sign = o.sign || 'SUB HQ'; gline(x, c, [[-1.6, 0.8, 13.1], [-1.6, 2.2, 13.1]], '#1b1224', 0.12); gline(x, c, [[1.6, 0.8, 13.1], [1.6, 2.2, 13.1]], '#1b1224', 0.12);
    billboard(x, c, [0, 2.9, 13], g => { g.beginPath(); g.roundRect(-2.3, -0.75, 4.6, 1.5, 0.2); g.fillStyle = '#150b30'; g.fill(); g.strokeStyle = Math.sin(t * 7) > -0.85 ? '#ff4f86' : '#6d2442'; g.lineWidth = 0.1; g.stroke(); label(g, sign, 0, 0, Math.min(84, 520 / sign.length), '#7ff6ff', '#10303c'); });
    const p = proj(c, [0, 2.9, 13]); if (depth(c, [0, 2.9, 13]) > 1) glow(x, p[0], p[1], 260, '#ff4f86'); }
  bulbs(x, c, [-6.8, 3.6, 12.8], [-0.5, 4.3, 9], t); bulbs(x, c, [0.5, 4.3, 9], [6.8, 3.6, 12.8], t + 1);
}

// ---------- 3. swamp at sunset, boardwalk and gators ----------
function bayou3d(x, c, t = 0) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#123f4a', '#2f8270', '#d7ab4e', '#ff8a3d']);
  glow(x, vx - 120, hz - 230, 560, '#ffd27a'); x.fillStyle = '#ffe7a6'; x.beginPath(); x.arc(vx - 120, hz - 230, 165, 0, 7); x.fill();
  const HAZE = '#c99a4c';
  const cypress = (px, pz, h, seed) => { const fog = clamp((pz - c.z - 12) / 80) * 0.75, F = col => mixHex(col, HAZE, fog);
    billboard(x, c, [px, 0, pz], g => { path(g, [[-0.75, 0], [0.75, 0], [0.22, h * 0.34], [0.17, h], [-0.17, h], [-0.22, h * 0.34]], F('#3b2a22'), F('#1d1210'), 0.07);
      line(g, [[0, h * 0.72], [1.2, h * 0.9]], F('#3b2a22'), 0.13); line(g, [[0, h * 0.8], [-1.1, h * 0.98]], F('#3b2a22'), 0.12);
      [[0, h + 0.3, 1.9, 0.75], [1.2, h * 0.92, 1.2, 0.5], [-1.15, h, 1.25, 0.55]].forEach(([ax, ay, rx, ry], j) => { ell(g, ax, ay, rx, ry, F(j ? '#2f6b42' : '#3d8450'), F('#1c3a28'), 0.07); for (let k = 0; k < 6; k++) { const mx = ax - rx * 0.85 + k * rx * 0.34, len = 0.5 + rnd(seed + j * 9 + k) * 1.1; line(g, [[mx, ay - ry * 0.5], [mx + Math.sin(t * 1.4 + k + seed) * 0.13, ay - ry * 0.5 - len * 0.6], [mx + Math.sin(t * 1.4 + k + seed) * 0.2, ay - ry * 0.5 - len]], F('#a9bd8a'), 0.055); } }); }); };
  ground(x, c, -300, 300, -20, 400, ['#e39a45', '#4c7a58', '#1f4a3c', '#0c221f']);
  for (let i = 0; i < 70; i++) { const d = Math.pow(rnd(i + 500), 1.7), y = hz + 6 + d * 820, w = 14 + d * 200 * rnd(i + 501), px = vx - 120 + (rnd(i + 502) - 0.5) * (130 + d * 520) + Math.sin(t * 1.6 + i) * 16; x.fillStyle = `rgba(255,${190 + (rnd(i) * 50 | 0)},110,${(0.3 + 0.6 * Math.max(0, Math.sin(t * 4 + i * 1.7))) * (1 - d * 0.65)})`; x.fillRect(px - w / 2, y, w, 2 + d * 6); }
  for (let i = 0; i < 24; i++) cypress(-46 + i * 4 + rnd(i) * 2.6, 52 + rnd(i + 3) * 26, 5 + rnd(i + 4) * 5, i);
  [[-13, 34, 8], [12, 30, 9], [-8.5, 23, 7], [15, 21, 7.5]].forEach(([px, pz, h], i) => cypress(px, pz, h, i + 40));
  { const px = 7.4, pz = 18; [-1.3, 1.3].forEach(dx => [0, 2].forEach(dz => gline(x, c, [[px + dx, 0, pz + dz], [px + dx, 1.3, pz + dz]], '#2a1a12', 0.16))); box(x, c, px - 1.7, px + 1.7, 1.3, 3.2, pz, pz + 2.2, '#8a5a3c', '#66402a', '#a9744e'); poly(x, c, [[px - 2.1, 3.1, pz - 0.2], [px + 2.1, 3.1, pz - 0.2], [px, 4.5, pz + 1]], '#5a6b4c', INK, 0.06); poly(x, c, [[px - 0.55, 1.9, pz - 0.02], [px + 0.55, 1.9, pz - 0.02], [px + 0.55, 2.7, pz - 0.02], [px - 0.55, 2.7, pz - 0.02]], '#ffe39a', INK, 0.06); const p = proj(c, [px, 2.3, pz]); if (depth(c, [px, 2.3, pz]) > 1) glow(x, p[0], p[1], 160, '#ffcf66'); }
  cypress(-7.2, 13.5, 6.2, 77);
  for (let i = 0; i < 34; i++) { const px = (rnd(i + 20) > 0.5 ? 1 : -1) * (3.0 + rnd(i + 21) * 6), pz = 2 + rnd(i + 22) * 16; const pts = []; for (let k = 0; k < 14; k++) { const a = k / 16 * Math.PI * 2 + i; pts.push([px + Math.cos(a) * 0.38, 0.01, pz + Math.sin(a) * 0.3]); } pts.push([px, 0.01, pz]); poly(x, c, pts, i % 3 ? '#4f9a50' : '#66b45a', '#1f4a30', 0.025); if (i % 7 === 0) billboard(x, c, [px, 0, pz], g => { for (let k = 0; k < 5; k++) ell(g, Math.cos(k * 1.26) * 0.09, 0.12 + Math.sin(k * 1.26) * 0.05, 0.07, 0.04, '#ff8fb6', INK, 0.012, k * 1.26); ell(g, 0, 0.12, 0.04, 0.04, '#ffe04d'); }); }
  [[-3.8, 8.6, 0], [4.6, 11.5, 1.7], [-4.8, 15, 3.1]].forEach(([px, pz, ph]) => billboard(x, c, [px + Math.sin(t * 0.5 + ph) * 0.3, 0, pz], g => { ell(g, 0, 0.06, 0.75, 0.16, '#38592c', INK, 0.035); [-0.24, 0.24].forEach(ex => { ell(g, ex, 0.24, 0.16, 0.15, '#4d7a38', INK, 0.035); if ((t + ph) % 2.6 > 0.16) { ell(g, ex, 0.27, 0.085, 0.09, '#ffd93a', INK, 0.02); ell(g, ex, 0.27, 0.022, 0.07, INK); } else line(g, [[ex - 0.08, 0.27], [ex + 0.08, 0.27]], INK, 0.03); }); line(g, [[-0.9, 0.02], [0.9, 0.02]], 'rgba(255,220,150,.6)', 0.035); }));
  quad(x, c, -2.5, 2.5, -14, 11, '#7a4f33', 0.02);
  for (let pz = 11; pz > -6; pz -= 0.62) { quad(x, c, -2.5, 2.5, pz - 0.57, pz, rnd(pz * 7) > 0.5 ? '#a8744b' : '#946440', 0.024, '#3a2418', 0.022); }
  for (let pz = 11; pz > -2; pz -= 2.6) [-2.55, 2.55].forEach(px => billboard(x, c, [px, 0, pz], g => { line(g, [[0, -0.2], [0, 0.75]], '#4b2f1e', 0.19); ell(g, 0, 0.76, 0.1, 0.06, '#8a5c3c', INK, 0.025); }));
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, px = s * (2.8 + rnd(i) * 3.4), pz = 3 + rnd(i + 9) * 11; billboard(x, c, [px, 0, pz], g => { for (let k = 0; k < 4; k++) line(g, [[0, 0], [(k - 1.5) * 0.09 + Math.sin(t * 2 + i + k) * 0.04, 0.45 + rnd(i + k) * 0.45]], k % 2 ? '#6f9a3c' : '#4f7a30', 0.035); if (i % 5 === 0) ell(g, 0.05, 0.9, 0.05, 0.15, '#6b3f22'); }); }
  for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(255,230,180,.13)'; x.beginPath(); x.ellipse(((i * 370 + t * (14 + i * 5)) % 1500) - 200, hz + 18 + i * 34, 380, 30 + i * 6, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 26; i++) { const px = rnd(i + 70) * 1080 + Math.sin(t * 1.3 + i) * 34, py = hz - 260 + rnd(i + 71) * 700 + Math.cos(t * 1.7 + i * 2) * 22; glow(x, px, py, 18 + 9 * Math.sin(t * 5 + i), '#e9ff6a'); x.fillStyle = '#fbffd0'; x.beginPath(); x.arc(px, py, 2.6, 0, 7); x.fill(); }
}

// ---------- 4. winter village under northern lights ----------
function winter3d(x, c, t = 0) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#050a2a', '#0f2156', '#1f4f82', '#8fc3d8']); stars(x, c, hz, t);
  [['rgba(90,255,170,', 900, 0], ['rgba(90,220,255,', 760, 2], ['rgba(220,120,255,', 640, 4]].forEach(([col, up, ph]) => { for (let px = -40; px < W + 40; px += 22) { const y = hz - up + Math.sin(px * 0.006 + t * 0.9 + ph) * 90 + Math.sin(px * 0.017 - t * 1.4 + ph) * 30, h = 210 + Math.sin(px * 0.021 + t * 2 + ph) * 90; const g = x.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, col + '0)'); g.addColorStop(0.75, col + '.26)'); g.addColorStop(1, col + '0)'); x.fillStyle = g; x.fillRect(px, y - h, 23, h); } });
  [[-150, 70, 300, '#3a5a8c'], [30, 92, 330, '#2f4a7a'], [170, 62, 280, '#3a5a8c'], [-40, 48, 240, '#4a6c9e'], [100, 40, 230, '#4a6c9e']].forEach(([px, h, pz, col]) => { const w = h * 1.35; poly(x, c, [[px - w, 0, pz], [px, h, pz], [px + w, 0, pz]], col); poly(x, c, [[px - w * 0.3, h * 0.7, pz - 1], [px, h, pz - 1], [px + w * 0.3, h * 0.7, pz - 1], [px + w * 0.12, h * 0.76, pz - 1], [px, h * 0.64, pz - 1], [px - w * 0.14, h * 0.77, pz - 1]], '#eef6ff'); });
  ground(x, c, -400, 400, -20, 400, ['#9fbde6', '#e8f3ff', '#b9d0f0']);
  ground(x, c, -1.9, 1.9, -20, 60, ['#8ea8d4', '#c3d6f3', '#93aad6'], 0.003);
  const pine = (px, pz, h) => billboard(x, c, [px, 0, pz], g => { line(g, [[0, 0], [0, h * 0.2]], '#4a2f22', 0.22); for (let k = 0; k < 4; k++) { const y = h * (0.15 + k * 0.2), w = h * (0.31 - k * 0.055); path(g, [[-w, y], [w, y], [0, y + h * 0.3]], '#1f5a4a', '#0e2e28', 0.05); path(g, [[-w * 0.42, y + h * 0.17], [0, y + h * 0.3], [w * 0.42, y + h * 0.17], [w * 0.18, y + h * 0.19], [0, y + h * 0.14], [-w * 0.2, y + h * 0.2]], '#f4faff', null, 0); } });
  for (let i = 40; i >= 0; i--) { const s = i % 2 ? 1 : -1; pine(s * (6 + rnd(i) * 13), 9 + i * 1.5, 2.6 + rnd(i + 5) * 2.4); }
  [[-6.2, 15, '#8a4b36', '#66341f'], [6.6, 20, '#3f6a7a', '#2a4a58'], [-7.4, 27, '#6a4a7a', '#4a3058']].sort((a, b) => b[1] - a[1]).forEach(([px, pz, f, s], i) => { box(x, c, px - 1.8, px + 1.8, 0, 2.2, pz, pz + 2.6, f, s, s); for (let y = 0.4; y < 2.2; y += 0.42) gline(x, c, [[px - 1.8, y, pz - 0.01], [px + 1.8, y, pz - 0.01]], 'rgba(30,12,8,.45)', 0.04);
    poly(x, c, [[px - 2.2, 2.1, pz - 0.2], [px + 2.2, 2.1, pz - 0.2], [px, 3.8, pz + 0.6]], '#f4faff', INK, 0.06); [-0.9, 0.9].forEach(dx => { poly(x, c, [[px + dx - 0.42, 0.85, pz - 0.03], [px + dx + 0.42, 0.85, pz - 0.03], [px + dx + 0.42, 1.65, pz - 0.03], [px + dx - 0.42, 1.65, pz - 0.03]], '#ffd873', '#fff', 0.07); const p = proj(c, [px + dx, 1.25, pz]); if (depth(c, [px + dx, 1.25, pz]) > 1) glow(x, p[0], p[1], 95, '#ffc14d'); });
    box(x, c, px + 0.9, px + 1.35, 2.6, 3.7, pz + 0.3, pz + 0.7, '#7a4a3a', '#5a3428', '#f4faff'); for (let k = 0; k < 5; k++) { const u = (t * 0.35 + k / 5 + i * 0.3) % 1; billboard(x, c, [px + 1.1 + u * 0.9, 3.8 + u * 2.6, pz + 0.5], g => ell(g, 0, 0, 0.18 + u * 0.55, 0.16 + u * 0.45, `rgba(235,240,255,${0.6 * (1 - u)})`)); } });
  { gline(x, c, [[-3.6, 0, 12], [-3.6, 3, 12]], '#3a2a30', 0.1); gline(x, c, [[3.6, 0, 12], [3.6, 3, 12]], '#3a2a30', 0.1); bulbs(x, c, [-3.6, 3, 12], [3.6, 3, 12], t, 0.55, 18); }
  billboard(x, c, [-3.9, 0, 10], g => { g.beginPath(); g.arc(0, 0, 1.25, 0, Math.PI); g.closePath(); g.fillStyle = '#eef6ff'; g.fill(); g.strokeStyle = '#6f8fc0'; g.lineWidth = 0.055; g.stroke(); [0.38, 0.74, 1.05].forEach((y, r) => { const w = Math.sqrt(1.5625 - y * y); line(g, [[-w, y], [w, y]], '#8fabd6', 0.035); for (let k = -w + 0.2 + (r % 2) * 0.2; k < w; k += 0.45) line(g, [[k, y - 0.36], [k, y]], '#8fabd6', 0.035); }); g.beginPath(); g.arc(0.25, 0, 0.45, 0, Math.PI); g.closePath(); g.fillStyle = '#2a3c68'; g.fill(); g.stroke(); });
  billboard(x, c, [3.3, 0, 8.6], g => { [[0.5, 0.52], [1.25, 0.37], [1.83, 0.27]].forEach(([y, r]) => ell(g, 0, y, r, r, '#fbfdff', '#6f8fc0', 0.05)); [-0.09, 0.09].forEach(ex => ell(g, ex, 1.9, 0.033, 0.04, INK)); path(g, [[0, 1.82], [0.36, 1.77], [0, 1.73]], '#ff8c1f', INK, 0.018); line(g, [[-0.27, 1.6], [0, 1.54], [0.27, 1.6]], '#ff3b57', 0.11); path(g, [[-0.22, 2.04], [0.22, 2.04], [0.18, 2.42], [-0.18, 2.42]], '#2c2c36', INK, 0.025); line(g, [[-0.33, 2.05], [0.33, 2.05]], '#2c2c36', 0.07); line(g, [[-0.34, 1.3], [-0.85, 1.65 + Math.sin(t * 3) * 0.08]], '#4a2f22', 0.05); line(g, [[0.34, 1.3], [0.85, 1.55]], '#4a2f22', 0.05); });
  [[60, 1.6, 40], [46, 2.8, 70], [22, 4.6, 120]].forEach(([n, r, v], L) => { x.fillStyle = `rgba(255,255,255,${0.55 + L * 0.2})`; for (let i = 0; i < n; i++) { const px = ((rnd(i + L * 100) * 1200 + Math.sin(t + i) * 24) % 1200) - 60, py = (rnd(i + L * 100 + 7) * H + t * v * (0.7 + rnd(i) * 0.6)) % H; x.beginPath(); x.arc(px, py, r * (0.6 + rnd(i + 3) * 0.7), 0, 7); x.fill(); } });
}

// ---------- 5. amusement park at night ----------
function funfair3d(x, c, t = 0) {
  const { hz } = horizonOf(c);
  skyFill(x, hz, ['#0b0722', '#2a1256', '#722183', '#ff6a8c']); stars(x, c, hz, t, 80); fireworks(x, c, t, 0.9);
  { const pts = []; for (let i = 0; i <= 70; i++) { const u = i / 70, px = -30 + u * 60; pts.push([px, 3.5 + Math.sin(u * 12.5) * 2.2 + Math.sin(u * 5) * 2.4 + 2, 52]); } for (let i = 0; i <= 70; i += 3) gline(x, c, [[pts[i][0], 0, 52], pts[i]], '#3a1c5e', 0.18); gline(x, c, pts, '#ff5c9d', 0.34);
    for (let k = 0; k < 5; k++) { const i = (Math.floor(t * 17) + 70 - k * 3) % 70, p = pts[i], q = pts[i + 1]; billboard(x, c, p, g => { g.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); g.beginPath(); g.roundRect(-0.75, 0.05, 1.5, 0.85, 0.22); g.fillStyle = k ? '#4fe3d8' : '#ffd34d'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.1; g.stroke(); ell(g, 0, 1.15, 0.33, 0.33, '#fff', INK, 0.08); }); } }
  { const cx = -6.5, cy = 9.4, z = 30, R = 8, spin = t * 0.35; [-1, 1].forEach(s => gline(x, c, [[cx + s * 3.4, 0, z + 0.3], [cx, cy, z + 0.3]], '#5b3a8a', 0.42));
    const rim = r => { const pts = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); } return pts; };
    gline(x, c, rim(R), '#8fe3d8', 0.2); gline(x, c, rim(R * 0.82), '#c7a6ff', 0.12);
    for (let i = 0; i < 12; i++) { const a = spin + i / 12 * Math.PI * 2, px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R; gline(x, c, [[cx, cy, z], [px, py, z]], '#b98be0', 0.09); billboard(x, c, [px, py - 0.15, z - 0.1], g => { const col = ['#ff5c8a', '#ffd34d', '#4fe3d8', '#9fd0ff'][i % 4]; line(g, [[0, 0.15], [0, -0.45]], '#2b2338', 0.1); g.beginPath(); g.roundRect(-0.7, -1.35, 1.4, 0.95, 0.35); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.1; g.stroke(); path(g, [[-0.8, -0.45], [0.8, -0.45], [0, -0.1]], '#fff6ea', INK, 0.08); g.fillStyle = '#2a1c48'; g.fillRect(-0.45, -1.0, 0.9, 0.36); }); }
    for (let i = 0; i < 36; i++) { const a = spin + i / 36 * Math.PI * 2, v = toCam(c, [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z - 0.1]); if (v[2] < 1) continue; const p = scr(c, v); glow(x, p[0], p[1], 0.55 * c.f / v[2], ['#ffe04d', '#ff5c9d', '#4fe3d8'][(i + Math.floor(t * 3)) % 3]); }
    billboard(x, c, [cx, cy, z - 0.2], g => { star(g, 0, 0, 1.2, '#ffe04d', INK, 0.12, spin); }); }
  ground(x, c, -200, 200, -20, 200, ['#6a2f78', '#3c2458', '#171030']);
  for (let pz = -4; pz < 44; pz += 1.6) for (let px = -12; px < 12; px += 2.4) quad(x, c, px + (Math.round(pz / 1.6) % 2) * 1.2, px + (Math.round(pz / 1.6) % 2) * 1.2 + 1.15, pz, pz + 1.55, 'rgba(255,170,220,.07)', 0.004);
  [[-9.5, 22, '#ff3b6b'], [9, 17, '#2fb8d8'], [12.5, 26, '#ffb02e'], [-10, 13.5, '#9a5cf0']].sort((a, b) => b[1] - a[1]).forEach(([px, pz, col]) => billboard(x, c, [px, 0, pz], g => { const n = 8; for (let k = 0; k < n; k++) { const a = -2.4 + k * 4.8 / n, b = a + 4.8 / n; path(g, [[a * 0.92, 0], [b * 0.92, 0], [b, 2.4], [a, 2.4]], k % 2 ? '#fff1e2' : col, INK, 0.05); path(g, [[a * 1.12, 2.4], [b * 1.12, 2.4], [0, 4.6]], k % 2 ? col : '#fff1e2', INK, 0.05); } for (let k = 0; k < n; k++) ell(g, -2.4 + (k + 0.5) * 4.8 / n, 2.34, 0.31, 0.2, col, INK, 0.04); line(g, [[0, 4.6], [0, 5.5]], '#2b2338', 0.08); path(g, [[0, 5.5], [0.9, 5.25 + Math.sin(t * 6 + px) * 0.12], [0, 5.0]], '#ffd34d', INK, 0.04); ell(g, 0, 0.75, 0.75, 1.0, '#2a1238', INK, 0.06); }));
  [[-4.3, 10.4, 'POPCORN', '#ff3b57'], [4.5, 11.2, 'PRIZES', '#2e7de8']].forEach(([px, pz, word, col]) => { box(x, c, px - 1.25, px + 1.25, 0, 1.05, pz, pz + 0.9, col, mixHex(col, '#1a0a30', 0.35), '#ffe9c4'); [-1.2, 1.2].forEach(dx => gline(x, c, [[px + dx, 1.05, pz + 0.1], [px + dx, 2.6, pz + 0.1]], '#e8d8f0', 0.09));
    for (let k = 0; k < 6; k++) poly(x, c, [[px - 1.4 + k * 0.467, 2.6, pz - 0.25], [px - 1.4 + (k + 1) * 0.467, 2.6, pz - 0.25], [px - 1.4 + (k + 1) * 0.467, 2.95, pz + 0.3], [px - 1.4 + k * 0.467, 2.95, pz + 0.3]], k % 2 ? '#fff6ea' : col, INK, 0.025);
    billboard(x, c, [px, 3.35, pz], g => { g.beginPath(); g.roundRect(-1.15, -0.36, 2.3, 0.72, 0.18); g.fillStyle = '#1d1038'; g.fill(); g.strokeStyle = '#ffe04d'; g.lineWidth = 0.07; g.stroke(); label(g, word, 0, 0, 40, '#fff6b0'); });
    if (word === 'POPCORN') billboard(x, c, [px, 1.05, pz], g => { for (let i = 0; i < 26; i++) ell(g, -0.65 + rnd(i) * 1.3, 0.12 + rnd(i + 4) * 0.42 * (1 - Math.abs(rnd(i) - 0.5)), 0.11, 0.09, i % 3 ? '#ffe9a0' : '#fff7d0', '#b8862a', 0.015); });
    else billboard(x, c, [px, 1.05, pz], g => { [-0.7, 0, 0.7].forEach((dx, i) => { const col2 = ['#b48cff', '#ffb02e', '#4fe3d8'][i]; ell(g, dx, 0.28, 0.24, 0.27, col2, INK, 0.03); ell(g, dx, 0.66, 0.2, 0.19, col2, INK, 0.03); [-0.15, 0.15].forEach(e => ell(g, dx + e, 0.84, 0.08, 0.08, col2, INK, 0.025)); [-0.07, 0.07].forEach(e => ell(g, dx + e, 0.68, 0.025, 0.03, INK)); }); }); });
  [[-7.4, 8], [7.4, 8]].forEach(([px, pz]) => gline(x, c, [[px, 0, pz], [px, 4.2, pz]], '#2b2338', 0.12));
  bulbs(x, c, [-7.4, 4.2, 8], [0, 5.0, 14], t, 0.8, 20); bulbs(x, c, [0, 5.0, 14], [7.4, 4.2, 8], t + 2, 0.8, 20); bulbs(x, c, [-7.4, 4.2, 8], [7.4, 4.2, 8], t + 1, 1.0, 22);
  [['#ff3b57', -0.3, 0], ['#ffd34d', 0.15, 0.35], ['#4fe3d8', 0.55, -0.05], ['#b48cff', 0.1, -0.2]].forEach(([col, dx, dy], i) => billboard(x, c, [3.4 + dx, 1.9 + dy + Math.sin(t * 2 + i) * 0.08, 8.2 + i * 0.05], g => { line(g, [[0, -0.3], [-dx * 0.5, -1.0], [0.1 - dx, -1.9 - dy]], 'rgba(255,255,255,.7)', 0.015); ell(g, 0, 0, 0.27, 0.33, col, INK, 0.035); ell(g, -0.09, 0.11, 0.06, 0.09, 'rgba(255,255,255,.65)'); }));
}

// ---------- 6. Dave's bedroom studio ----------
// o: {sign: 'DAVE TV', count: 2}  count = the REAL subscriber number of that day, never a guess.
function studio3d(x, c, t = 0, o = {}) {
  x.fillStyle = '#120a26'; x.fillRect(0, 0, W, H);
  const X = 4.2, Z = 8, Y = 7.4;
  poly(x, c, [[-X, 0, Z], [X, 0, Z], [X, Y, Z], [-X, Y, Z]], '#2d5f78');
  for (let px = -X; px < X; px += 0.62) poly(x, c, [[px, 0, Z - 0.005], [px + 0.3, 0, Z - 0.005], [px + 0.3, Y, Z - 0.005], [px, Y, Z - 0.005]], '#33708a');
  [-1, 1].forEach(s => poly(x, c, [[s * X, 0, -6], [s * X, 0, Z], [s * X, Y, Z], [s * X, Y, -6]], s < 0 ? '#3a2a68' : '#432f74', INK, 0.03));
  poly(x, c, [[-X, Y, -6], [X, Y, -6], [X, Y, Z], [-X, Y, Z]], '#241844');
  ground(x, c, -X, X, -8, Z, ['#9a6440', '#b87a4e', '#6a4028']);
  for (let px = -X; px <= X; px += 0.7) quad(x, c, px, px + 0.03, -8, Z, 'rgba(50,22,10,.55)', 0.004);
  { const ring = (r, col, y) => { const pts = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; pts.push([Math.cos(a) * r * 1.25, y, 5 + Math.sin(a) * r]); } poly(x, c, pts, col); }; ring(1.9, '#ff5c8a', 0.008); ring(1.55, '#ffd34d', 0.01); ring(1.15, '#4fe3d8', 0.012); }
  // window with the sunset city
  { const wx = -2.5, wz = Z - 0.02; poly(x, c, [[wx - 1.15, 1.9, wz], [wx + 1.15, 1.9, wz], [wx + 1.15, 3.9, wz], [wx - 1.15, 3.9, wz]], '#ff8a6a', '#fbe3d2', 0.16);
    poly(x, c, [[wx - 1.1, 3.0, wz - 0.01], [wx + 1.1, 3.0, wz - 0.01], [wx + 1.1, 3.86, wz - 0.01], [wx - 1.1, 3.86, wz - 0.01]], '#7a3f9e');
    billboard(x, c, [wx + 0.3, 3.0, wz - 0.02], g => ell(g, 0, 0, 0.34, 0.34, '#ffd98a'));
    [[-1.05, 0.7], [-0.6, 1.15], [-0.1, 0.55], [0.35, 0.95], [0.75, 0.6]].forEach(([dx, h]) => { poly(x, c, [[wx + dx, 1.95, wz - 0.03], [wx + dx + 0.34, 1.95, wz - 0.03], [wx + dx + 0.34, 1.95 + h, wz - 0.03], [wx + dx, 1.95 + h, wz - 0.03]], '#2e1b52'); poly(x, c, [[wx + dx + 0.1, 1.95 + h * 0.5, wz - 0.04], [wx + dx + 0.2, 1.95 + h * 0.5, wz - 0.04], [wx + dx + 0.2, 2.07 + h * 0.5, wz - 0.04], [wx + dx + 0.1, 2.07 + h * 0.5, wz - 0.04]], '#ffd873'); });
    gline(x, c, [[wx, 1.9, wz - 0.05], [wx, 3.9, wz - 0.05]], '#fbe3d2', 0.08); }
  // neon sign, LED strips
  { const sign = o.sign || 'DAVE TV'; const p = proj(c, [0.45, 4.25, Z]); if (depth(c, [0.45, 4.25, Z]) > 1) glow(x, p[0], p[1], 300, '#ff4f86');
    billboard(x, c, [0.45, 4.25, Z - 0.05], g => { g.beginPath(); g.roundRect(-1.35, -0.45, 2.7, 0.9, 0.3); g.strokeStyle = '#ff6a9d'; g.lineWidth = 0.09; g.stroke(); label(g, sign, 0, 0, Math.min(58, 380 / sign.length), '#fff0f6', '#c2235e'); }); }
  neon(x, c, [[-X + 0.02, Y - 0.15, -2], [-X + 0.02, Y - 0.15, Z - 0.05], [X - 0.02, Y - 0.15, Z - 0.05], [X - 0.02, Y - 0.15, -2]], Math.floor(t / 1.2) % 2 ? '#4fe3d8' : '#ff4f86', 8);
  // high on the wall: ON AIR lamp, string lights, pendant lamps, pictures and a plant shelf
  bulbs(x, c, [-X, 6.5, Z - 0.1], [X, 6.5, Z - 0.1], t, 0.55, 24);
  { const on = Math.floor(t * 1.5) % 2 === 0; const p = proj(c, [-0.9, 5.45, Z]); if (on && depth(c, [-0.9, 5.45, Z]) > 1) glow(x, p[0], p[1], 170, '#ff3b30');
    billboard(x, c, [-0.9, 5.45, Z - 0.05], g => { g.beginPath(); g.roundRect(-0.7, -0.28, 1.4, 0.56, 0.12); g.fillStyle = on ? '#e8262f' : '#5a1a22'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.06; g.stroke(); label(g, 'ON AIR', 0, 0, 34, '#fff'); }); }
  [[0.9, 5.35, '#4fe3d8'], [2.05, 5.5, '#ffd34d'], [3.2, 5.3, '#b48cff']].forEach(([px, py, col], i) => billboard(x, c, [px, py, Z - 0.05], g => { g.fillStyle = '#fff6ea'; g.fillRect(-0.42, -0.5, 0.84, 1.0); g.strokeStyle = INK; g.lineWidth = 0.05; g.strokeRect(-0.42, -0.5, 0.84, 1.0); g.fillStyle = col; g.fillRect(-0.32, -0.4, 0.64, 0.8); if (i === 0) { ell(g, 0, 0.12, 0.13, 0.13, '#fff', INK, 0.025); line(g, [[0, 0], [0, -0.22]], INK, 0.03); } else if (i === 1) star(g, 0, 0, 0.24, '#ff5c8a', INK, 0.03, 0); else path(g, [[0.04, 0.3], [-0.16, -0.02], [0, -0.02], [-0.06, -0.3], [0.17, 0.06], [0.01, 0.06]], '#ffe04d', INK, 0.025); }));
  box(x, c, -3.9, -1.9, 4.65, 4.76, Z - 0.35, Z, '#e9b36c', '#c98f4e', '#ffd28e');
  [-3.6, -2.9, -2.2].forEach((px, i) => billboard(x, c, [px, 4.76, Z - 0.3], g => { path(g, [[-0.15, 0], [0.15, 0], [0.19, 0.28], [-0.19, 0.28]], ['#ff8fb6', '#4fe3d8', '#ffd58a'][i], INK, 0.025); for (let k = 0; k < 6; k++) ell(g, Math.cos(k * 0.62 + 0.1) * 0.19, 0.36 + Math.sin(k * 0.62 + 0.1) * 0.25, 0.13, 0.055, k % 2 ? '#2a9a68' : '#1f7a5a', INK, 0.015, k * 0.62); }));
  [[-2.6, 4.2], [2.6, 3.2]].forEach(([px, pz]) => { gline(x, c, [[px, Y, pz], [px, 5.0, pz]], '#0c0818', 0.03); const lp = [px, 4.8, pz], p = proj(c, lp); if (depth(c, lp) > 1) glow(x, p[0], p[1] + 30, 190, '#ffd27a'); billboard(x, c, lp, g => { path(g, [[-0.34, -0.1], [0.34, -0.1], [0.14, 0.24], [-0.14, 0.24]], '#ffb02e', INK, 0.03); ell(g, 0, -0.12, 0.13, 0.08, '#fff6c8'); }); });
  // sub counter on the wall, star posters, shelf with trophies
  if (o.count !== undefined) billboard(x, c, [2.35, 2.95, Z - 0.06], g => { g.beginPath(); g.roundRect(-1.2, -0.75, 2.4, 1.5, 0.18); g.fillStyle = '#110b22'; g.fill(); g.strokeStyle = '#ffd34d'; g.lineWidth = 0.09; g.stroke(); label(g, 'SUBSCRIBERS', 0, 0.45, 27, '#c9c2e8'); label(g, String(o.count), 0, -0.16, 78, '#7dff9a', '#0d3a1c'); });
  else billboard(x, c, [2.35, 2.95, Z - 0.06], g => { g.fillStyle = '#ffd34d'; g.fillRect(-0.7, -0.9, 1.4, 1.8); g.strokeStyle = INK; g.lineWidth = 0.07; g.strokeRect(-0.7, -0.9, 1.4, 1.8); star(g, 0, 0.15, 0.48, '#ff5c8a', INK, 0.06, 0); label(g, 'BE THE BOSS', 0, -0.62, 17, INK); });
  box(x, c, -X, -X + 0.55, 2.5, 2.62, 4.4, 7.2, '#e9b36c', '#c98f4e', '#ffd28e');
  [4.9, 5.8, 6.7].forEach((pz, i) => billboard(x, c, [-X + 0.35, 2.62, pz], g => { const col = ['#ffd34d', '#dfe3ee', '#d99a5a'][i]; line(g, [[0, 0.05], [0, 0.22]], col, 0.08); g.beginPath(); g.moveTo(-0.22, 0.62); g.quadraticCurveTo(-0.2, 0.18, 0, 0.18); g.quadraticCurveTo(0.2, 0.18, 0.22, 0.62); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.03; g.stroke(); line(g, [[-0.16, 0.03], [0.16, 0.03]], col, 0.09); }));
  // cardboard boxes, desk with monitor, ring light
  [[-3.5, 6.7, 0, 0.9], [-2.75, 7.0, 0, 0.7], [-3.4, 6.8, 0.9, 0.55]].forEach(([px, pz, y, s]) => { box(x, c, px, px + s, y, y + s, pz, pz + s * 0.8, '#c99a62', '#a57a48', '#e0b47c'); gline(x, c, [[px + s / 2, y + s * 0.62, pz - 0.01], [px + s / 2, y + s, pz - 0.01]], '#e8d29a', 0.11); });
  box(x, c, 1.5, 3.7, 0.95, 1.1, 6.2, 7.3, '#8a5a3c', '#66402a', '#a9744e'); [1.6, 3.6].forEach(px => gline(x, c, [[px, 0, 6.35], [px, 0.95, 6.35]], '#4a2f22', 0.12));
  billboard(x, c, [2.75, 1.1, 6.8], g => { line(g, [[0, 0], [0, 0.28]], '#2c2c36', 0.12); g.beginPath(); g.roundRect(-0.72, 0.26, 1.44, 0.9, 0.08); g.fillStyle = '#1b1b26'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.05; g.stroke(); g.fillStyle = '#16304a'; g.fillRect(-0.64, 0.34, 1.28, 0.74); const k = (t * 0.35) % 1; line(g, [[-0.55, 0.45], [-0.25, 0.55], [0, 0.5], [0.25, 0.68], [0.25 + 0.3 * k, 0.68 + 0.3 * k]], '#7dff9a', 0.045); });
  billboard(x, c, [1.85, 1.1, 6.45], g => { line(g, [[0, 0], [0.05, 0.4], [-0.22, 0.62]], '#2c2c36', 0.045); ell(g, -0.27, 0.66, 0.09, 0.15, '#3b3b48', INK, 0.025, 0.7); });
  { const lp = [-1.75, 2.0, 6.3]; const p = proj(c, lp); if (depth(c, lp) > 1) glow(x, p[0], p[1], 330, '#fff0c4'); gline(x, c, [[-1.75, 0, 6.3], [-1.75, 1.55, 6.3]], '#2c2c36', 0.07); [-0.35, 0.35].forEach(dx => gline(x, c, [[-1.75, 0.5, 6.3], [-1.75 + dx, 0, 6.3]], '#2c2c36', 0.05)); billboard(x, c, lp, g => { ell(g, 0, 0, 0.46, 0.46, null, '#fffbe8', 0.14); ell(g, 0, 0, 0.53, 0.53, null, INK, 0.025); }); }
}

// ---------- on screen: the subscriber number of today ----------
// Use in every SUB WAR episode. n = the real count read right before making the video. k = seconds since it appears.
function subCounter(x, k, n, py = 700, who = 'DAVE') {
  if (k < 0) return;
  const s = back(k / 0.25); x.save(); x.translate(540, py); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.beginPath(); x.roundRect(-330, -130, 660, 260, 46); x.fillStyle = '#14101f'; x.fill(); x.lineWidth = 12; x.strokeStyle = '#ffd34d'; x.stroke();
  x.fillStyle = '#c9c2e8'; x.font = '700 46px P'; x.fillText(`${who}: SUBSCRIBERS NOW`, 0, -66);
  x.fillStyle = '#7dff9a'; x.font = '700 140px P'; x.fillText(String(n), 0, 44); x.restore(); x.textBaseline = 'alphabetic';
}

// ---------- the commenters as a named army ----------
// names: up to 20 REAL display names of one team (never invented). Fills x0..x1, z0..z1 in rows, far rows first.
function crowd(x, c, t, names, style, x0, x1, z0, z1, cols = 2) {
  const rows = Math.ceil(names.length / cols);
  for (let r = rows - 1; r >= 0; r--) for (let q = 0; q < cols; q++) {
    const i = r * cols + q; if (i >= names.length) continue;
    const px = lerp(x0, x1, cols === 1 ? 0.5 : q / (cols - 1)) + (r % 2) * 0.22, pz = lerp(z0, z1, rows === 1 ? 0 : r / (rows - 1));
    actor(x, c, px, pz, { style, pose: i % 3 ? 'wave' : 'panic', mood: i % 2 ? 'happy' : 'effort', bob: Math.abs(Math.sin(t * 7 + i)) * 0.07 });
    billboard(x, c, [px, 2.2 + (q % 2) * 0.36, pz], g => { const name = String(names[i]).slice(0, 14), w = 0.2 + name.length * 0.115; g.beginPath(); g.roundRect(-w / 2, -0.17, w, 0.34, 0.12); g.fillStyle = 'rgba(20,16,31,.88)'; g.fill(); label(g, name, 0, 0, 20, '#fff'); });
  }
}

// ---------- all names on one readable card: Team Dave left, Team Gio right ----------
// Up to 20 REAL display names per team. Names pop in one by one; k = seconds since the card appears.
function roster(x, k, dave, gio, top = 330) {
  if (k < 0) return;
  x.save(); x.textBaseline = 'middle'; x.textAlign = 'center';
  [[dave, 70, '#ff7a59', 'TEAM DAVE'], [gio, 550, '#7b5cf0', 'TEAM GIO']].forEach(([names, px, col, head]) => {
    const list = names.slice(0, 20), h = 110 + Math.max(1, list.length) * 46;
    x.beginPath(); x.roundRect(px, top, 460, h, 34); x.fillStyle = 'rgba(20,16,31,.9)'; x.fill(); x.lineWidth = 9; x.strokeStyle = col; x.stroke();
    x.fillStyle = col; x.font = '700 48px P'; x.fillText(head, px + 230, top + 52);
    list.forEach((n, i) => { const a = back(clamp((k - 0.2 - i * 0.07) / 0.22)); if (a <= 0) return; x.save(); x.translate(px + 230, top + 116 + i * 46); x.scale(a, a); x.fillStyle = '#fff'; let size = 34; x.font = `700 ${size}px P`; const w = x.measureText(n).width; if (w > 410) x.font = `700 ${Math.floor(size * 410 / w)}px P`; x.fillText(n, 0, 0); x.restore(); });
  });
  x.restore();
}
