// Extra 3D worlds, so no two episodes look the same (owner, 13 December 2026: "always different videos, not the same
// city or buildings every time, original, beautiful and cool like the sub war video", later "more beautiful and detailed").
// Loaded after engine.js. Each world has a background (draw in bg) and a ...Front(x, t) layer (draw last in fg) that
// frames the shot. Use cam({ z: 0.3, y: 1.7, pitch: -0.03, f: 1100 }) with actors at z 4.2..5.5, |x| < 1.6.
// All art is our own.

const horizonOf = c => ({ hz: c.cy + c.sy + c.f * Math.tan(c.pitch), vx: W / 2 + c.sx - c.f * Math.tan(c.yaw) });
function skyFill(x, hz, cols, rise = 1200) { const g = x.createLinearGradient(0, hz - rise, 0, hz); cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
function stars(x, c, hz, t, n = 110) { for (let i = 0; i < n; i++) { const px = ((rnd(i + 200) * 1500 - c.yaw * 600) % 1300 + 1300) % 1300 - 100, py = rnd(i + 300) * Math.max(0, hz - 420), r = 1 + Math.pow(rnd(i), 3) * 3.2; x.fillStyle = `rgba(255,248,235,${0.25 + 0.65 * Math.abs(Math.sin(t * 1.7 + i * 2.1))})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); if (r > 3) { x.fillRect(px - r * 3, py - 0.6, r * 6, 1.2); x.fillRect(px - 0.6, py - r * 3, 1.2, r * 6); } } }
const quad = (x, c, x0, x1, z0, z1, col, y = 0, ink, lw) => poly(x, c, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col, ink, lw);
const face3 = (x, c, x0, x1, y0, y1, z, col, ink, lw) => poly(x, c, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col, ink, lw);
function ground(x, c, x0, x1, z0, z1, cols, y = 0) {
  if (!trace(x, c, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]])) return;
  const { hz } = horizonOf(c), g = x.createLinearGradient(0, hz, 0, H); cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col)); x.fillStyle = g; x.fill();
}
function box(x, c, x0, x1, y0, y1, z0, z1, front, side, top, ink = INK) {
  if (c.y > y1) poly(x, c, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], top, ink, 0.03);
  if (c.x < x0) poly(x, c, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], side, ink, 0.035);
  if (c.x > x1) poly(x, c, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], side, ink, 0.035);
  if (c.z < z0) face3(x, c, x0, x1, y0, y1, z0, front, ink, 0.04);
}
const bb = (x, c, px, py, pz, fn) => billboard(x, c, [px, py, pz], fn);
function local(x, px, py, s, fn) { x.save(); x.translate(px, py); x.scale(s, -s); fn(x); x.restore(); } // screen point, y up
function label(g, text, x0, y0, size, col, stroke) { g.save(); g.translate(x0, y0); g.scale(0.01, -0.01); g.font = `700 ${size}px P`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke) { g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, 0, 0); } g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); }
function rbox(g, x0, y0, w, h, r, fill, stroke, lw) { g.beginPath(); g.roundRect(x0, y0, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function lamp(x, c, p, r, col) { const v = toCam(c, p); if (v[2] < 0.6) return; const s = scr(c, v), k = c.f / v[2]; glow(x, s[0], s[1], Math.min(420, r * k), col); }
function bulbs(x, c, a, b, t, sag = 0.6, n = 16) {
  const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag, lerp(a[2], b[2], u)]); }
  gline(x, c, pts, '#1b1224', 0.02);
  pts.forEach((p, i) => { if (i === 0 || i === n) return; const v = toCam(c, p); if (v[2] < 0.6) return; const s = scr(c, v), k = c.f / v[2], col = ['#ffe04d', '#ff5c9d', '#4fe3d8', '#b48cff'][i % 4];
    glow(x, s[0], s[1] + 0.07 * k, Math.min(80, 0.24 * k * (0.85 + 0.15 * Math.sin(t * 4 + i))), col); x.fillStyle = col; x.beginPath(); x.ellipse(s[0], s[1] + 0.07 * k, Math.max(2, 0.04 * k), Math.max(3, 0.058 * k), 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(s[0] - 0.012 * k, s[1] + 0.055 * k, Math.max(1, 0.014 * k), 0, 7); x.fill(); });
}
function cloud(x, px, py, s, top, base, shade) {
  const parts = [[-1.55, 0.12, 0.5], [-0.85, -0.25, 0.78], [0.0, -0.55, 1.0], [0.92, -0.28, 0.8], [1.6, 0.12, 0.5], [-0.25, 0.1, 0.85], [0.6, 0.1, 0.78], [-1.2, 0.2, 0.5]];
  const puff = (col, ox, oy, m) => { x.fillStyle = col; x.beginPath(); parts.forEach(([a, b, r]) => { const cx = px + a * s + ox, cy = py + b * s + oy; x.moveTo(cx + r * s * m, cy); x.arc(cx, cy, r * s * m, 0, 7); }); x.fill(); };
  x.save(); x.beginPath(); x.rect(px - 3 * s, py - 2.2 * s, 6 * s, 2.75 * s); x.clip(); puff(shade, 0, 0.08 * s, 1); puff(base, -0.02 * s, -0.08 * s, 0.93); puff(top, -0.14 * s, -0.24 * s, 0.66); x.restore();
}
function rays(x, px, py, col, t, n = 10, len = 1500, a = '22') {
  x.save(); x.globalCompositeOperation = 'screen';
  const g = x.createRadialGradient(px, py, 60, px, py, len); g.addColorStop(0, col + a); g.addColorStop(1, col + '00'); x.fillStyle = g;
  for (let i = 0; i < n; i++) { const ang = i / n * Math.PI * 2 + Math.sin(t * 0.4 + i) * 0.04 + rnd(i) * 0.35, w = 0.04 + rnd(i + 3) * 0.08; x.beginPath(); x.moveTo(px, py); x.arc(px, py, len, ang - w, ang + w); x.closePath(); x.fill(); }
  x.restore();
}
const GLOWC = document.createElement('canvas'); GLOWC.width = 270; GLOWC.height = 480;
function bloom(x, amt = 0.3) { const g = GLOWC.getContext('2d'); g.clearRect(0, 0, 270, 480); g.filter = 'brightness(0.8) contrast(2.3) blur(5px)'; g.drawImage(x.canvas, 0, 0, 270, 480); g.filter = 'none'; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'screen'; x.globalAlpha = amt; x.drawImage(GLOWC, 0, 0, W, H); x.restore(); }
function motes(x, t, col, n = 30, amt = 1) { for (let i = 0; i < n; i++) { const px = ((rnd(i + 700) * 1180 + Math.sin(t * 0.7 + i) * 40) % 1180) - 50, py = ((rnd(i + 701) * H - t * (12 + rnd(i) * 30)) % H + H) % H, r = 3 + Math.pow(rnd(i + 702), 2) * 17; x.fillStyle = `rgba(${col},${(0.1 + 0.22 * Math.abs(Math.sin(t * 1.3 + i))) * amt})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } }
// a palm frond with separate leaflets (local y-up coordinates)
function frond(g, x0, y0, a, L, col, dark) {
  const ex = x0 + Math.cos(a) * L, ey = y0 + Math.sin(a) * L * 0.55 - L * 0.4, mx = x0 + Math.cos(a) * L * 0.55, my = y0 + Math.sin(a) * L * 0.55 + L * 0.24;
  const B = u => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * ex, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * ey];
  for (let i = 1; i < 15; i++) { const u = i / 15, [px, py] = B(u), [qx, qy] = B(u + 0.05), dx = qx - px, dy = qy - py, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, len = L * 0.27 * Math.sin(u * 2.5 + 0.4);
    [1, -1].forEach(s => path(g, [[px, py], [px - s * uy * len * 0.75 + ux * len * 0.75, py + s * ux * len * 0.75 + uy * len * 0.75 - len * 0.38], [qx, qy]], s > 0 ? col : dark, null, 0)); }
  line(g, [[x0, y0], [mx, my], [ex, ey]], '#b7d86a', L * 0.022);
}
function palmTree(x, c, px, pz, h, seed, t) {
  bb(x, c, px, 0, pz, g => {
    const lean = (rnd(seed) - 0.5) * 1.6, P = u => [lean * u * u, h * u];
    for (let i = 0; i < 16; i++) { const [x0, y0] = P(i / 16), [x1, y1] = P((i + 1) / 16), w = 0.21 - 0.1 * i / 16; path(g, [[x0 - w, y0], [x0 + w, y0], [x1 + w * 0.82, y1], [x1 - w * 0.82, y1]], i % 2 ? '#93603a' : '#7d4f2f', '#3d2415', 0.025); line(g, [[x0 + w * 0.25, y0 + 0.05], [x0 + w * 0.7, y0 + 0.08]], '#c99462', 0.035); }
    const [tx, ty] = P(1);
    [2.95, 2.4, 1.9, 1.35, 0.85, 0.3, -0.2, 3.4, 1.62].forEach((a, i) => frond(g, tx, ty, a + Math.sin(t * 1.4 + i + seed) * 0.05, 1.7 + rnd(seed + i) * 0.8, i % 2 ? '#2a9a66' : '#3cbd78', i % 2 ? '#145c40' : '#1d7a50'));
    [[-0.17, -0.14], [0.16, -0.1], [0.0, -0.25]].forEach(([dx, dy]) => { ell(g, tx + dx, ty + dy, 0.14, 0.155, '#8a5a2c', '#3d2415', 0.028); ell(g, tx + dx - 0.045, ty + dy + 0.045, 0.04, 0.045, '#d09a58'); });
  });
}

// ---------- 1. tropical beach, golden afternoon ----------
function beach3d(x, c, t = 0) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#0b3f9e', '#1d7fe0', '#63c4f2', '#bdeaf0', '#ffd9a0']);
  const sx = vx - 300, sy = hz - 640; rays(x, sx, sy, '#fff2c0', t, 11, 1400, '1c'); glow(x, sx, sy, 300, '#ffe9a0'); x.fillStyle = '#fffbe4'; x.beginPath(); x.arc(sx, sy, 78, 0, 7); x.fill();
  [[860, 800, 96, 0], [150, 470, 70, 1], [600, 300, 54, 2], [990, 230, 40, 3], [330, 170, 30, 4]].forEach(([px, up, s, i]) => cloud(x, ((px + t * (7 + i * 2) + 300) % 1700) - 300, hz - up, s, '#ffffff', '#e8f6ff', '#a9d4f2'));
  for (let i = 0; i < 9; i++) cloud(x, ((i * 190 + t * 3) % 1500) - 200, hz - 60 - rnd(i) * 50, 22 + rnd(i + 2) * 20, '#fff4e4', '#ffe4c8', '#f4bfa8');
  { const px = 1300 - ((t * 70 + 500) % 1900), py = hz - 705; x.strokeStyle = '#3a2a40'; x.lineWidth = 3; x.beginPath(); x.moveTo(px + 34, py); x.lineTo(px + 100, py + 2); x.stroke(); x.fillStyle = '#fff6ea'; x.beginPath(); x.roundRect(px + 100, py - 30, 330, 62, 8); x.fill(); x.strokeStyle = '#ff4f7a'; x.lineWidth = 7; x.stroke(); x.fillStyle = '#d6245a'; x.font = '700 38px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SUB WAR', px + 265, py + 2); x.textBaseline = 'alphabetic'; x.fillStyle = '#ff5c5c'; x.beginPath(); x.ellipse(px, py, 40, 14, 0, 0, 7); x.fill(); x.fillRect(px - 8, py - 32, 14, 62); x.fillRect(px + 24, py - 16, 9, 24); }
  { const px = 930 + Math.sin(t * 0.3) * 30, py = hz - 520 + Math.sin(t) * 8; ['#ff4f6d', '#ffd34d', '#ff4f6d', '#2ec4c4', '#ff4f6d'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.ellipse(px, py, 54 - i * 11, 64, 0, 0, 7); x.fill(); }); x.strokeStyle = '#4a2a30'; x.lineWidth = 2; [-26, 26].forEach(d => { x.beginPath(); x.moveTo(px + d, py + 54); x.lineTo(px + d * 0.3, py + 96); x.stroke(); }); x.fillStyle = '#8a5a2c'; x.fillRect(px - 11, py + 94, 22, 18); }
  // far island with volcano, houses and a lighthouse
  bb(x, c, -24, 0, 120, g => { path(g, [[-20, 0], [-8, 9], [-4, 12.5], [-1.5, 12.5], [3, 8], [9, 4.5], [20, 0]], '#4c8f8a', null, 0); path(g, [[-4, 12.5], [-2.7, 11.4], [-1.5, 12.5]], '#3a6a70', null, 0); for (let i = 0; i < 4; i++) ell(g, -2.6 + i * 1.3 + Math.sin(t * 0.5 + i) * 0.3, 14 + i * 1.7, 1.2 + i * 0.4, 0.8 + i * 0.25, `rgba(255,240,235,${0.5 - i * 0.1})`);
    [[-12, 1.8], [-6, 2.4], [2, 2.1], [8, 1.4], [14, 1]].forEach(([px, r]) => ell(g, px, 0.4, 4, r, '#2f9b62', null, 0));
    [[-9, '#fff1e2'], [-7.4, '#ff9ec4'], [-5.8, '#ffd58a'], [4, '#9fd0ff'], [5.6, '#fff1e2']].forEach(([px, col]) => { g.fillStyle = col; g.fillRect(px, 1.4, 1.2, 1.3); path(g, [[px - 0.15, 2.7], [px + 0.6, 3.5], [px + 1.35, 2.7]], '#d6605a', null, 0); });
    path(g, [[12, 0.8], [13.4, 0.8], [13.1, 6], [12.3, 6]], '#fff6ea', '#7a4a50', 0.12); [2, 3.8].forEach(y => { g.fillStyle = '#e8486f'; g.fillRect(12.15, y, 1.1, 0.7); }); ell(g, 12.7, 6.5, 0.5, 0.5, '#ffe04d'); });
  // ocean
  ground(x, c, -500, 500, 17, 700, ['#2a7fc0', '#0f6f9e', '#12a0b4', '#45d8c8']);
  for (let i = 0; i < 130; i++) { const d = Math.pow(rnd(i + 500), 1.9), y = hz + 4 + d * 70, w = 6 + d * 60 * rnd(i + 501), px = sx + (rnd(i + 502) - 0.5) * (120 + d * 500) + Math.sin(t * 2 + i) * 8, a = Math.max(0, Math.sin(t * 5 + i * 1.7)); x.fillStyle = `rgba(255,252,220,${0.2 + 0.75 * a})`; x.fillRect(px - w / 2, y, w, 2 + d * 3); }
  [[15, 75, '#ff5c8a'], [-9, 58, '#ffd34d'], [27, 120, '#b48cff'], [4, 150, '#4fe3d8']].forEach(([bx, bz, col], i) => { bb(x, c, bx + Math.sin(t * 0.3 + i) * 1.5, Math.sin(t * 2 + i) * 0.1, bz, g => { path(g, [[-2.3, 0.9], [2.3, 0.9], [1.5, 0], [-1.7, 0]], '#fff7ee', INK, 0.12); line(g, [[-1.9, 0.55], [2.0, 0.55]], col, 0.18); line(g, [[0, 0.9], [0, 5.8]], '#3a2a30', 0.13); path(g, [[0.15, 5.6], [2.6, 1.5], [0.15, 1.5]], col, INK, 0.08); path(g, [[-0.15, 4.8], [-1.9, 1.5], [-0.15, 1.5]], '#fff', INK, 0.08); line(g, [[-3.4, -0.15], [-2.2, -0.15]], 'rgba(255,255,255,.8)', 0.14); line(g, [[2.2, -0.2], [3.6, -0.2]], 'rgba(255,255,255,.7)', 0.12); }); });
  { const jx = ((t * 6 + 20) % 60) - 30; bb(x, c, jx, Math.abs(Math.sin(t * 5)) * 0.25, 40, g => { for (let i = 0; i < 9; i++) ell(g, -1.1 - i * 0.42, 0.2 + rnd(i + Math.floor(t * 12)) * 0.5, 0.3, 0.2, `rgba(255,255,255,${0.85 - i * 0.08})`); path(g, [[-1, 0.5], [1.3, 0.75], [0.8, 0], [-0.9, 0]], '#ff3b57', INK, 0.09); line(g, [[0, 0.6], [-0.1, 1.5]], '#2c2c36', 0.3); ell(g, -0.05, 1.85, 0.34, 0.34, '#fff', INK, 0.08); line(g, [[-0.1, 1.45], [0.6, 0.95]], '#2c2c36', 0.14); }); }
  for (let i = 0; i < 6; i++) { const z = 18 + (((i * 5 - t * 1.8) % 30) + 30) % 30, pts = []; for (let px = -26; px <= 26; px += 1.3) pts.push([px, 0.02, z + Math.sin(px * 0.7 + i * 2 + t * 2) * 0.4]); gline(x, c, pts, `rgba(255,255,255,${clamp(0.95 - z / 55)})`, 0.2); }
  // wet sand, sand, foam
  ground(x, c, -90, 90, -20, 17.2, ['#eec27e', '#ffdf9a', '#f3bd70', '#c98c4e']);
  quad(x, c, -90, 90, 14.6, 17.2, 'rgba(120,190,200,.55)', 0.003); quad(x, c, -90, 90, 13.6, 14.6, 'rgba(196,140,86,.55)', 0.003);
  [[17.0, 0.34, '#ffffff', 0], [15.6, 0.16, 'rgba(255,255,255,.75)', 2]].forEach(([z0, w, col, ph]) => { const pts = []; for (let px = -26; px <= 26; px += 0.8) pts.push([px, 0.02, z0 + Math.sin(px * 1.1 + t * 2.4 + ph) * 0.28 + Math.sin(px * 0.37 + ph) * 0.45 + Math.sin(t * 1.3 + ph) * 0.5]); gline(x, c, pts, col, w); });
  for (let i = 0; i < 420; i++) { const px = -9 + rnd(i + 5) * 18, pz = 1.5 + Math.pow(rnd(i + 6), 1.5) * 12; quad(x, c, px, px + 0.035, pz, pz + 0.03, ['rgba(150,90,40,.4)', 'rgba(255,245,215,.8)', 'rgba(190,120,60,.35)'][i % 3], 0.005); }
  for (let i = 0; i < 46; i++) { const px = -8 + rnd(i + 90) * 16, pz = 2 + rnd(i + 91) * 11; gline(x, c, [[px - 0.22, 0.004, pz], [px, 0.004, pz + 0.04], [px + 0.22, 0.004, pz]], 'rgba(170,105,50,.16)', 0.014); }
  for (let i = 0; i < 12; i++) { const px = 1.5 + Math.sin(i * 0.5) * 0.5 + (i % 2) * 0.3, pz = 2.4 + i * 0.8; const pts = []; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; pts.push([px + Math.cos(a) * 0.09, 0.006, pz + Math.sin(a) * 0.17]); } poly(x, c, pts, 'rgba(150,90,45,.38)'); }
  // things on the sand, far to near
  [[-7, 13, '#4fe3d8'], [6.2, 13.2, '#b48cff'], [-3.9, 11, '#ffd34d'], [3.7, 9.4, '#ff5c8a']].forEach(([px, pz, col], i) => {
    const sh = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; sh.push([px + 0.4 + Math.cos(a) * 1.25, 0.008, pz + Math.sin(a) * 0.75]); } poly(x, c, sh, 'rgba(140,80,40,.28)');
    quad(x, c, px - 1.45, px - 0.35, pz - 0.9, pz + 1.0, col, 0.012, INK, 0.025); [-1.2, -0.75].forEach(dx => quad(x, c, px + dx, px + dx + 0.14, pz - 0.9, pz + 1.0, '#fff6ea', 0.014));
    bb(x, c, px, 0, pz, g => { line(g, [[0, 0], [-0.1, 2.35]], '#dfe3ee', 0.075); for (let k = 0; k < 8; k++) { const a0 = -1.55 + k * 0.385, a1 = a0 + 0.385; g.beginPath(); g.moveTo(-0.1, 2.8); g.quadraticCurveTo(-0.1 + a0 * 0.8, 2.65, -0.1 + a0, 1.98 + Math.abs(a0) * 0.04); g.quadraticCurveTo(-0.1 + (a0 + a1) / 2, 2.2, -0.1 + a1, 1.98 + Math.abs(a1) * 0.04); g.quadraticCurveTo(-0.1 + a1 * 0.8, 2.65, -0.1, 2.8); g.fillStyle = k % 2 ? '#fff6ea' : col; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.025; g.stroke(); } ell(g, -0.1, 2.85, 0.07, 0.07, col, INK, 0.02); });
  });
  { const bx = -4.6, bz = 9.6; // lifeguard tower
    [[-0.85, 1.3], [0.85, 1.3], [-0.85, 0], [0.85, 0]].forEach(([dx, dz]) => gline(x, c, [[bx + dx * 1.2, 0, bz + dz], [bx + dx * 0.85, 1.6, bz + dz]], '#8a5a3a', 0.13));
    gline(x, c, [[bx - 0.95, 0.4, bz], [bx + 0.8, 1.45, bz]], '#8a5a3a', 0.07);
    for (let i = 0; i < 6; i++) gline(x, c, [[bx + 1.45, 0.25 * i, bz - 0.9 + i * 0.16], [bx + 1.95, 0.25 * i, bz - 0.9 + i * 0.16]], '#b9834f', 0.07);
    box(x, c, bx - 1.15, bx + 1.15, 1.6, 1.8, bz - 0.35, bz + 1.5, '#e9b36c', '#c98f4e', '#ffd28e'); box(x, c, bx - 0.85, bx + 0.85, 1.8, 3.15, bz, bz + 1.3, '#ff8fb6', '#d96a94', '#ffc1d6');
    for (let y = 1.95; y < 3.1; y += 0.22) gline(x, c, [[bx - 0.85, y, bz - 0.01], [bx + 0.85, y, bz - 0.01]], 'rgba(160,40,90,.35)', 0.025);
    face3(x, c, bx - 0.55, bx + 0.55, 2.2, 2.9, bz - 0.02, '#7fe0ff', '#fff6ea', 0.09); gline(x, c, [[bx - 0.4, 2.3, bz - 0.04], [bx - 0.1, 2.8, bz - 0.04]], 'rgba(255,255,255,.8)', 0.07);
    for (let i = 0; i <= 6; i++) gline(x, c, [[bx - 1.15 + i * 0.383, 1.8, bz - 0.35], [bx - 1.15 + i * 0.383, 2.2, bz - 0.35]], '#fff6ea', 0.045); gline(x, c, [[bx - 1.15, 2.2, bz - 0.35], [bx + 1.15, 2.2, bz - 0.35]], '#fff6ea', 0.07);
    bb(x, c, bx + 0.7, 2.0, bz - 0.4, g => { ell(g, 0, 0, 0.2, 0.2, null, '#ff3b57', 0.1); [0, 1.57, 3.14, 4.71].forEach(a => line(g, [[Math.cos(a) * 0.15, Math.sin(a) * 0.15], [Math.cos(a) * 0.25, Math.sin(a) * 0.25]], '#fff', 0.07)); });
    poly(x, c, [[bx - 1.2, 3.15, bz - 0.25], [bx + 1.2, 3.15, bz - 0.25], [bx, 3.95, bz + 0.65]], '#2ec4c4', INK, 0.05); [-0.6, 0, 0.6].forEach(dx => gline(x, c, [[bx + dx * 1.7, 3.15, bz - 0.26], [bx, 3.93, bz + 0.6]], 'rgba(255,255,255,.5)', 0.05));
    bb(x, c, bx, 3.85, bz + 0.65, g => { line(g, [[0, 0], [0, 1.0]], '#3a2a30', 0.05); path(g, [[0, 1.0], [0.45, 0.9 + Math.sin(t * 6) * 0.07], [0.8, 0.82 + Math.sin(t * 6 + 1) * 0.1], [0, 0.6]], '#ff3b57', INK, 0.022); }); }
  palmTree(x, c, -8.5, 15, 6.6, 14, t); palmTree(x, c, 8.0, 14, 6.0, 21, t); palmTree(x, c, 4.9, 10.5, 5.0, 9, t); palmTree(x, c, -6.4, 11.8, 5.6, 3, t);
  [[3.0, 7.6, '#ff7a59', 0.16], [3.45, 7.9, '#2ec4c4', -0.1]].forEach(([px, pz, col, a]) => bb(x, c, px, 0, pz, g => { g.rotate(a); ell(g, 0, 1.05, 0.26, 1.18, col, INK, 0.045); line(g, [[0, 0.05], [0, 2.1]], '#fff', 0.05); [0.75, 1.0].forEach(y => line(g, [[-0.22, y], [0.22, y + 0.2]], '#ffe04d', 0.07)); ell(g, -0.1, 1.5, 0.05, 0.3, 'rgba(255,255,255,.45)'); }));
  // sandcastle, bucket, shells, starfish, crabs, ball
  bb(x, c, -2.35, 0, 6.3, g => { const sand = '#f0bd6c', dk = '#a8743c'; ell(g, 0, 0.03, 0.85, 0.12, 'rgba(140,80,40,.35)'); path(g, [[-0.6, 0], [0.6, 0], [0.52, 0.34], [-0.52, 0.34]], sand, dk, 0.03); [[-0.45, 0.66], [0.45, 0.6], [0, 0.86]].forEach(([tx, th], i) => { path(g, [[tx - 0.19, 0], [tx + 0.19, 0], [tx + 0.16, th], [tx - 0.16, th]], sand, dk, 0.03); [-0.14, -0.02, 0.1].forEach(d => { g.fillStyle = sand; g.fillRect(tx + d, th - 0.01, 0.07, 0.09); }); g.fillStyle = dk; g.beginPath(); g.ellipse(tx, th * 0.55, 0.04, 0.07, 0, 0, 7); g.fill(); line(g, [[tx, th + 0.08], [tx, th + 0.42]], '#6a4a30', 0.022); path(g, [[tx, th + 0.42], [tx + 0.24, th + 0.36 + Math.sin(t * 7 + i) * 0.03], [tx, th + 0.27]], ['#ff3b57', '#2ec4c4', '#ffd34d'][i], INK, 0.012); }); ell(g, 0, 0.1, 0.1, 0.15, '#8a5a2c'); });
  bb(x, c, -1.45, 0, 5.7, g => { path(g, [[-0.14, 0], [0.14, 0], [0.2, 0.3], [-0.2, 0.3]], '#ff3b57', INK, 0.022); line(g, [[-0.2, 0.3], [0, 0.55], [0.2, 0.3]], '#fff6ea', 0.025); line(g, [[0.3, 0.02], [0.52, 0.42]], '#ffd34d', 0.055); ell(g, 0.55, 0.47, 0.08, 0.11, '#ffd34d', INK, 0.016, -0.5); });
  [[2.1, 4.0, 0], [-1.9, 3.5, 1], [0.9, 3.0, 2], [-0.5, 7.4, 3], [2.6, 6.2, 4]].forEach(([px, pz, i]) => bb(x, c, px, 0.02, pz, g => { if (i % 2) star(g, 0, 0.07, 0.17, i === 1 ? '#ff7a59' : '#ff5c8a', '#8a3a2a', 0.022, i); else { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0.03, 0.14, 0.15, Math.PI - 0.15); g.closePath(); g.fillStyle = '#ffd8d0'; g.fill(); g.strokeStyle = '#a86a5a'; g.lineWidth = 0.018; g.stroke(); [-0.08, 0, 0.08].forEach(d => line(g, [[0, 0], [d, 0.15]], '#c98a7a', 0.012)); } }));
  [[1.9, 5.4, 0], [-3.0, 8.2, 2.2]].forEach(([px, pz, ph]) => bb(x, c, px + Math.sin(t * 1.3 + ph) * 0.45, 0, pz, g => { [-1, 1].forEach(s => { [0, 1, 2].forEach(k => line(g, [[s * 0.14, 0.14], [s * (0.27 + k * 0.05), 0.13 - k * 0.05 + Math.sin(t * 14 + k + ph) * 0.03], [s * (0.33 + k * 0.05), 0.02]], '#c8341f', 0.028)); line(g, [[s * 0.13, 0.2], [s * 0.3, 0.3]], '#c8341f', 0.035); ell(g, s * 0.33, 0.34, 0.09, 0.07, '#ff5a3a', INK, 0.018); line(g, [[s * 0.06, 0.24], [s * 0.08, 0.36]], '#c8341f', 0.022); ell(g, s * 0.08, 0.39, 0.04, 0.04, '#fff', INK, 0.012); ell(g, s * 0.08, 0.39, 0.016, 0.016, INK); }); ell(g, 0, 0.17, 0.21, 0.13, '#ff5a3a', INK, 0.025); ell(g, -0.06, 0.21, 0.07, 0.035, '#ff9a7a'); }));
  bb(x, c, -1.95, 0.27 + Math.abs(Math.sin(t * 3)) * 0.35, 4.9, g => { ['#ff3b57', '#fff', '#2e98e8', '#fff', '#ffd34d', '#fff'].forEach((col, i) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.27, i * 1.047 + t * 2, (i + 1) * 1.047 + t * 2); g.fillStyle = col; g.fill(); }); ell(g, 0, 0, 0.27, 0.27, null, INK, 0.028); ell(g, -0.09, 0.1, 0.07, 0.05, 'rgba(255,255,255,.75)'); });
  x.strokeStyle = '#1f3552'; x.lineWidth = 4; x.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const px = ((rnd(i + 60) * 800 + t * 45) % 1300) - 100, py = hz - 250 - rnd(i + 61) * 330 + Math.sin(t * 2 + i) * 10, f = Math.sin(t * 8 + i * 2) * 9, s = 12 + rnd(i) * 14; x.beginPath(); x.moveTo(px - s, py - f); x.quadraticCurveTo(px - s / 3, py - 7, px, py); x.quadraticCurveTo(px + s / 3, py - 7, px + s, py - f); x.stroke(); }
  motes(x, t, '255,244,205', 18, 0.8); RIM = '#ffd27a';
  LIGHT = { x: sx, y: sy, col: [255, 236, 180], rays: 0.28, bloom: 0.22, top: '#2f5fd0', bot: '#ff9a3a' };
}
function beachFront(x, t) {
  [[-60, 40, [-0.15, -0.55, -0.95, 0.15]], [1150, 90, [3.3, 3.7, 4.1, 2.95]]].forEach(([px, py, angs], s) => local(x, px, py, 145, g => angs.forEach((a, i) => frond(g, 0, 0, a + Math.sin(t * 1.5 + i + s) * 0.04, 2.3 + i * 0.12, i % 2 ? '#1f7a55' : '#2a9468', '#0f4a36'))));
  [[20, 1940], [110, 1960], [960, 1950], [1060, 1935]].forEach(([px, py], i) => local(x, px, py, 150, g => { for (let k = 0; k < 11; k++) { const a = (k - 5) * 0.2 + Math.sin(t * 1.8 + k + i) * 0.04; line(g, [[0, 0], [Math.sin(a) * 0.7, 0.8 + rnd(k + i) * 0.6], [Math.sin(a) * 1.5, 0.9 + rnd(k + i * 3) * 1.2]], k % 2 ? '#3f8a4a' : '#2c6b3a', 0.07); } if (i % 3 === 0) [[0.5, 0.9], [-0.4, 0.65]].forEach(([fx, fy]) => { for (let p = 0; p < 5; p++) ell(g, fx + Math.cos(p * 1.26) * 0.14, fy + Math.sin(p * 1.26) * 0.14, 0.13, 0.09, '#ff6f9e', null, 0, p * 1.26); ell(g, fx, fy, 0.07, 0.07, '#ffe04d'); }); }));
}

// ---------- light shader: real light shafts and glow on a small copy of the frame, then colour grading ----------
// The pass runs at 180x320 so rendering stays fast (about 0.1 s a frame without a real GPU). Objects in front of the light block the shafts.
const FX = (() => {
  const src = document.createElement('canvas'); src.width = 180; src.height = 320; const sx = src.getContext('2d');
  const out = document.createElement('canvas'); out.width = 180; out.height = 320; const gl = out.getContext('webgl2', { preserveDrawingBuffer: true });
  if (!gl) return null;
  const sh = (type, code) => { const o = gl.createShader(type); gl.shaderSource(o, code); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
  in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0,1); }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D tx; uniform vec2 sun; uniform vec3 tint; uniform float uRays, uBloom;
  float lum(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
  void main(){
    vec2 asp = vec2(1., 1.7778), stp = (sun - v) / 36.0, p = v; float w = 1.0; vec3 r = vec3(0.);
    for (int i = 0; i < 36; i++) { p += stp; vec3 c = texture(tx, p).rgb; float near = 1.0 - smoothstep(0.02, 0.42, distance(p*asp, sun*asp)); r += c * smoothstep(.86, 1.0, lum(c)) * near * w; w *= .956; }
    r /= 10.5;
    vec3 b = vec3(0.);
    for (int i = 0; i < 36; i++) { float a = float(i)*2.39996, d = sqrt(float(i)/36.0)*.075; vec3 c = texture(tx, v + vec2(cos(a), sin(a)*.5625)*d).rgb; b += c * smoothstep(.8, 1.0, max(c.r, max(c.g, c.b))*.55 + lum(c)*.45) * (1.0 - d*8.0); }
    b /= 26.0;
    o = vec4(clamp(r*tint*uRays + b*uBloom, 0., 1.), 1.);
  }`));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, val]) => gl.texParameteri(gl.TEXTURE_2D, k, val)); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const U = n => gl.getUniformLocation(pr, n), uSun = U('sun'), uTint = U('tint'), uRays = U('uRays'), uBloom = U('uBloom');
  return { run(canvas, L) { sx.drawImage(canvas, 0, 0, 180, 320); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.viewport(0, 0, 180, 320); gl.uniform2f(uSun, L.x / W, 1 - L.y / H); gl.uniform3f(uTint, L.col[0] / 255, L.col[1] / 255, L.col[2] / 255); gl.uniform1f(uRays, L.rays ?? 0.8); gl.uniform1f(uBloom, L.bloom ?? 0.6); gl.drawArrays(gl.TRIANGLES, 0, 3); return out; } };
})();
window.postFx = (x, L) => {
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
  if (FX) { x.globalCompositeOperation = 'screen'; x.drawImage(FX.run(x.canvas, L), 0, 0, W, H); }
  // colour grade: one tone from above, one from below
  x.globalCompositeOperation = 'soft-light'; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, L.top || '#3b49c9'); g.addColorStop(0.55, '#808080'); g.addColorStop(1, L.bot || '#ff9a4a'); x.globalAlpha = 0.55; x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.restore();
};

// ---------- 2. rooftop at night, a real neon skyline ----------
// o: {sign: 'SUB HQ'}
function tower(x, c, bx, z, w, y0, h, col, lit, seed, kind) {
  face3(x, c, bx, bx + w, y0, h, z, col);
  face3(x, c, bx, bx + w * 0.16, y0, h, z - 0.02, 'rgba(255,255,255,.07)');
  if (kind === 1) { face3(x, c, bx + w * 0.2, bx + w * 0.8, h, h + 2.2, z, col); face3(x, c, bx + w * 0.38, bx + w * 0.62, h + 2.2, h + 3.8, z, col); }
  if (kind === 2) poly(x, c, [[bx, h, z], [bx + w, h, z], [bx + w / 2, h + w * 0.8, z]], col);
  if (kind !== 0) { gline(x, c, [[bx + w / 2, h, z], [bx + w / 2, h + (kind === 1 ? 6.2 : 4.5), z]], col, 0.22); lamp(x, c, [bx + w / 2, h + (kind === 1 ? 6.2 : 4.5), z], 1.3, '#ff3b3b'); }
  for (let r = h - 1.5; r > Math.max(y0, h - 24); r -= 1.55) for (let q = 0.65; q < w - 1; q += 1.45) { const v = rnd(seed * 31 + r * 7 + q); if (v > lit) face3(x, c, bx + q, bx + q + 0.75, r, r + 0.85, z - 0.04, v > 0.9 ? '#7ff6ff' : v > 0.8 ? '#ff9ad0' : '#ffd873'); }
}
function rooftop3d(x, c, t = 0, o = {}) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#030416', '#0d0b3a', '#2e1666', '#7a2a8c', '#f0508a']); stars(x, c, hz, t, 170);
  const mx = vx + 270, my = hz - 790; rays(x, mx, my, '#c9d8ff', t, 9, 900, '14'); glow(x, mx, my, 390, '#aac4ff');
  x.fillStyle = '#f6f3ff'; x.beginPath(); x.arc(mx, my, 108, 0, 7); x.fill();
  [[-40, -30, 25], [28, 16, 19], [-8, 46, 14], [44, -38, 11], [-56, 18, 9], [12, -62, 7]].forEach(([dx, dy, r]) => { x.fillStyle = 'rgba(150,145,200,.42)'; x.beginPath(); x.arc(mx + dx, my + dy, r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(mx + dx + r * 0.2, my + dy + r * 0.25, r * 0.5, 0, 7); x.fill(); });
  [[100, 520, 62], [760, 620, 80], [430, 330, 48], [990, 390, 40]].forEach(([px, up, s], i) => cloud(x, ((px + t * (5 + i * 3) + 300) % 1700) - 300, hz - up, s, 'rgba(120,80,190,.5)', 'rgba(90,50,150,.45)', 'rgba(240,90,150,.35)'));
  { const u = (t % 5) / 0.7; if (u < 1) { const px = 160 + u * 420, py = hz - 900 + u * 190; x.strokeStyle = 'rgba(255,255,255,' + (1 - u) + ')'; x.lineWidth = 4; x.beginPath(); x.moveTo(px - 90, py - 40); x.lineTo(px, py); x.stroke(); } }
  [-1, 1].forEach(s => { x.save(); x.globalCompositeOperation = 'screen'; x.translate(vx + s * 430, hz + 60); x.rotate(s * (0.3 + Math.sin(t * 1.1 + s) * 0.28)); const g = x.createLinearGradient(0, 0, 0, -1300); g.addColorStop(0, 'rgba(120,200,255,.3)'); g.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-8, 0); x.lineTo(8, 0); x.lineTo(130, -1300); x.lineTo(-130, -1300); x.fill(); x.restore(); });
  // three skyline layers
  [[175, '#3b2272', 26, 0.72, 9], [105, '#24145a', 19, 0.66, 8], [62, '#160c3c', 12, 0.62, 7]].forEach(([dz, col, hmax, lit, w], L) => { const z = c.z + dz; for (let i = -12; i <= 12; i++) { const bx = i * (w + 1.6) + L * 4.3 - w / 2, h = -6 + Math.pow(rnd(i * 3 + L * 50 + 40), 1.5) * hmax + (Math.abs(i) > 2 ? 4 : 0); tower(x, c, bx, z, w, -70, h, col, lit, i + L * 40, Math.floor(rnd(i * 7 + L) * 4) % 4); }
    const hg = x.createLinearGradient(0, hz - 60, 0, hz + 240); hg.addColorStop(0, 'rgba(240,80,160,0)'); hg.addColorStop(1, `rgba(240,80,160,${0.2 - L * 0.04})`); x.fillStyle = hg; x.fillRect(0, hz - 60, W, 500); });
  [[-22, 'HOTEL', '#ff4f9a', 9], [17, 'ARCADE', '#4fe3ff', 12], [27, 'BAR', '#ffd34d', 6]].forEach(([px, word, col, py]) => { const z = 58; face3(x, c, px, px + 2.6, -40, py + 1.6, z + 0.3, '#120a30'); neon(x, c, [[px, py + 1.3, z], [px, py - word.length * 2.2, z]], col, 4); [...word].forEach((ch, i) => bb(x, c, px + 1.3, py - i * 2.2, z, g => label(g, ch, 0, 0, 170, '#fff', col))); });
  bb(x, c, -13 + ((t * 0.7 + 5) % 26), 17.5, 42, g => { const gr = g.createLinearGradient(0, -1.6, 0, 1.6); gr.addColorStop(0, '#a12a5a'); gr.addColorStop(1, '#ff6f9e'); ell(g, 0, 0, 4.4, 1.65, gr, INK, 0.12); path(g, [[-3.7, 0.4], [-5.8, 1.7], [-5.3, -1.3], [-3.7, -0.4]], '#8a224c', INK, 0.1); path(g, [[-1, -1.55], [1, -1.55], [0.7, -2.2], [-0.7, -2.2]], '#ffd34d', INK, 0.08); [-0.45, 0, 0.45].forEach(d => ell(g, d, -1.87, 0.13, 0.15, '#7ff6ff')); label(g, 'VICE CITY', 0, 0.05, 98, '#fff', '#5a0a30'); ell(g, -0.5, 0.95, 2.4, 0.22, 'rgba(255,255,255,.3)'); });
  // roof surface with wet neon reflections
  ground(x, c, -6.8, 6.8, -14, 13, ['#4a3a78', '#382c64', '#1a1434']);
  for (let px = -6; px <= 6; px += 1.2) quad(x, c, px, px + 0.028, -14, 13, 'rgba(8,4,22,.5)', 0.004);
  for (let pz = -6; pz <= 13; pz += 1.2) quad(x, c, -6.8, 6.8, pz, pz + 0.028, 'rgba(8,4,22,.5)', 0.004);
  [[-2.4, 8.5, '255,79,154'], [2.7, 6.2, '79,227,255'], [-1.6, 3.3, '180,140,255'], [2.0, 10.4, '255,211,77']].forEach(([px, pz, col], i) => { const pts = []; for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, r = 0.8 + rnd(k + i * 9) * 0.4; pts.push([px + Math.cos(a) * r, 0.007, pz + Math.sin(a) * r * 0.55]); } poly(x, c, pts, `rgba(${col},.3)`, 'rgba(220,230,255,.35)', 0.012); for (let k = 0; k < 4; k++) quad(x, c, px - 0.5 + k * 0.1, px + 0.15 + k * 0.12, pz - 0.3 + k * 0.17, pz - 0.27 + k * 0.17, `rgba(${col},${0.5 + 0.3 * Math.sin(t * 4 + k + i)})`, 0.009); });
  { const ring = (r, col, y) => { const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([Math.cos(a) * r, y, 6.6 + Math.sin(a) * r]); } poly(x, c, pts, col); }; ring(2.05, '#ffd34d', 0.01); ring(1.84, '#2a2150', 0.012); quad(x, c, -0.82, -0.5, 5.6, 7.6, '#f4f2ff', 0.014); quad(x, c, 0.5, 0.82, 5.6, 7.6, '#f4f2ff', 0.014); quad(x, c, -0.5, 0.5, 6.45, 6.8, '#f4f2ff', 0.014);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; lamp(x, c, [Math.cos(a) * 2.12, 0.05, 6.6 + Math.sin(a) * 2.12], 0.3 + 0.12 * Math.sin(t * 5 + i), '#7ff6ff'); } }
  // parapet walls with bricks, graffiti and a railing
  face3(x, c, -6.8, 6.8, 0, 1.0, 12.99, '#5b4788', INK, 0.04); box(x, c, -6.9, 6.9, 1.0, 1.14, 12.85, 13.35, '#b29be0', '#8a72ba', '#9c86cc');
  for (let y = 0.2; y < 1; y += 0.2) { gline(x, c, [[-6.8, y, 12.97], [6.8, y, 12.97]], 'rgba(20,8,45,.45)', 0.02); for (let px = -6.8 + (Math.round(y * 5) % 2) * 0.3; px < 6.8; px += 0.6) gline(x, c, [[px, y - 0.2, 12.97], [px, y, 12.97]], 'rgba(20,8,45,.4)', 0.02); }
  bb(x, c, 3.7, 0.52, 12.9, g => { g.rotate(-0.06); label(g, 'DAVE WAS HERE', 0, 0, 30, '#ffe04d', '#c2235e'); }); bb(x, c, -3.6, 0.5, 12.9, g => { star(g, 0, 0, 0.32, '#4fe3d8', INK, 0.04, 0.2); [0.55, 0.85].forEach((d, i) => star(g, d, 0.1 - i * 0.15, 0.13, '#ff8fb6', INK, 0.025, i)); });
  for (let px = -6.8; px <= 6.8; px += 0.85) gline(x, c, [[px, 1.14, 13.1], [px, 1.62, 13.1]], '#c9b8ee', 0.045); gline(x, c, [[-6.8, 1.62, 13.1], [6.8, 1.62, 13.1]], '#e4d8ff', 0.07);
  // water tower with a ladder
  { const px = -4.3, pz = 11.3; [[-0.75, -0.4], [0.75, -0.4], [-0.75, 0.4], [0.75, 0.4]].forEach(([dx, dz]) => gline(x, c, [[px + dx, 0, pz + dz], [px + dx * 0.8, 2.2, pz + dz]], '#140c24', 0.14)); gline(x, c, [[px - 0.7, 0.3, pz - 0.4], [px + 0.62, 1.9, pz - 0.4]], '#140c24', 0.06); gline(x, c, [[px + 0.7, 0.3, pz - 0.4], [px - 0.62, 1.9, pz - 0.4]], '#140c24', 0.06);
    bb(x, c, px, 2.2, pz, g => { const gr = g.createLinearGradient(-1.2, 0, 1.2, 0); gr.addColorStop(0, '#5a3240'); gr.addColorStop(0.65, '#d08a62'); gr.addColorStop(1, '#8a4f48'); path(g, [[-1.15, 0], [1.15, 0], [1.1, 2.0], [-1.1, 2.0]], gr, INK, 0.05); for (let k = -0.85; k < 1; k += 0.3) line(g, [[k, 0], [k * 0.96, 2.0]], 'rgba(30,10,20,.45)', 0.025); [0.3, 1.05, 1.7].forEach(y => line(g, [[-1.14, y], [1.14, y]], '#2a1820', 0.07)); path(g, [[-1.34, 2.0], [1.34, 2.0], [0, 2.95]], '#46304a', INK, 0.05); line(g, [[0, 2.95], [1.34, 2.0]], '#b98ac0', 0.04); ell(g, 0, 3.02, 0.09, 0.09, '#ffd34d', INK, 0.02); label(g, 'H2O', 0, 1.38, 40, '#f4e4d0'); [0.7, 0.95].forEach(x0 => line(g, [[x0, -1.9], [x0, 1.9]], '#1b1020', 0.04)); for (let y = -1.8; y < 1.9; y += 0.24) line(g, [[0.7, y], [0.95, y]], '#1b1020', 0.03); }); }
  // vents with spinning fans, pipes, dish, skylight
  [[4.6, 10.3, 1.15], [-5.0, 7.8, 0.85], [4.3, 5.4, 0.62]].forEach(([px, pz, w], i) => { box(x, c, px - w / 2, px + w / 2, 0, w * 0.85, pz, pz + 0.9, '#8f95b4', '#5e6486', '#c8cee4'); for (let k = 0; k < 4; k++) gline(x, c, [[px - w * 0.42, w * (0.12 + k * 0.07), pz - 0.01], [px - w * 0.1, w * (0.12 + k * 0.07), pz - 0.01]], '#3a3f5e', 0.022); bb(x, c, px + w * 0.16, w * 0.46, pz - 0.02, g => { ell(g, 0, 0, w * 0.27, w * 0.27, '#23253a', INK, 0.035); for (let k = 0; k < 4; k++) line(g, [[0, 0], [Math.cos(t * 9 + k * 1.57) * w * 0.22, Math.sin(t * 9 + k * 1.57) * w * 0.22]], '#b8bedc', 0.05); ell(g, 0, 0, 0.05, 0.05, '#ffd34d'); }); });
  gline(x, c, [[4.6, 0.35, 10.2], [4.6, 0.1, 9], [6.5, 0.1, 8.6]], '#7a80a2', 0.13); gline(x, c, [[-5, 0.3, 7.7], [-5.3, 0.08, 6.8], [-6.7, 0.08, 6.6]], '#7a80a2', 0.11);
  bb(x, c, 5.4, 1.14, 12.7, g => { line(g, [[0, 0], [0, 0.7]], '#1b1224', 0.09); ell(g, -0.1, 1.05, 0.55, 0.62, '#d9def0', INK, 0.04, -0.5); ell(g, -0.16, 1.08, 0.38, 0.46, '#aab2d0', null, 0, -0.5); line(g, [[-0.1, 1.05], [-0.62, 1.42]], '#1b1224', 0.035); ell(g, -0.62, 1.42, 0.06, 0.06, '#ff5c5c'); });
  // big neon sign
  { const sign = o.sign || 'SUB HQ'; [-1.7, 1.7].forEach(px => gline(x, c, [[px, 1.14, 13.2], [px, 2.6, 13.2]], '#140c24', 0.13)); gline(x, c, [[-1.7, 1.3, 13.2], [1.7, 2.3, 13.2]], '#140c24', 0.05);
    bb(x, c, 0, 3.35, 13.1, g => { rbox(g, -2.35, -0.82, 4.7, 1.64, 0.22, '#130a2a', Math.sin(t * 7) > -0.85 ? '#ff4f9a' : '#6d2442', 0.1); rbox(g, -2.12, -0.62, 4.24, 1.24, 0.14, null, '#4fe3ff', 0.035); label(g, sign, 0, 0, Math.min(92, 560 / sign.length), '#eafdff', '#1a7f9c'); for (let i = 0; i < 22; i++) { const u = i / 22, px = u < 0.5 ? -2.35 + u * 9.4 : 2.35 - (u - 0.5) * 9.4, py = u < 0.5 ? 0.82 : -0.82; ell(g, px, py, 0.055, 0.055, (i + Math.floor(t * 8)) % 3 ? '#7a5a20' : '#fff0a0'); } });
    lamp(x, c, [0, 3.35, 13], 2.6, '#ff4f9a'); }
  // a cat on the wall, boombox, pizza boxes, plants
  bb(x, c, -2.45, 1.14, 12.75, g => { const col = '#130c22'; line(g, [[0.22, 0.08], [0.52, 0.02], [0.55 + Math.sin(t * 2.4) * 0.14, -0.38]], col, 0.09); ell(g, 0.05, 0.22, 0.27, 0.23, col); ell(g, -0.17, 0.5, 0.18, 0.16, col); [[-0.31, -0.22], [-0.03, -0.12]].forEach(([a], i) => path(g, [[a, 0.58], [a + 0.04 + i * 0.02, 0.77], [a + 0.15, 0.62]], col, null, 0)); if (t % 3 > 0.15) [-0.23, -0.11].forEach(e => ell(g, e, 0.51, 0.025, 0.034, '#ffe04d')); });
  bb(x, c, 2.75, 0, 7.6, g => { rbox(g, -0.42, 0, 0.84, 0.44, 0.07, '#ff5c5c', INK, 0.028); line(g, [[-0.25, 0.44], [-0.2, 0.56], [0.2, 0.56], [0.25, 0.44]], '#2c2c36', 0.035); [-0.23, 0.23].forEach(px => { ell(g, px, 0.2, 0.14 + Math.abs(Math.sin(t * 8)) * 0.012, 0.14 + Math.abs(Math.sin(t * 8)) * 0.012, '#2c2c36', INK, 0.02); ell(g, px, 0.2, 0.05, 0.05, '#c3c9dd'); }); });
  [0, 1, 2].forEach(i => box(x, c, -3.15 + i * 0.04, -2.45 + i * 0.04, i * 0.11, i * 0.11 + 0.1, 6.5, 7.1, '#e8c89a', '#c9a270', '#f4dcb4'));
  [[-5.9, 11.9], [6.0, 11.4], [-3.4, 4.9]].forEach(([px, pz], i) => bb(x, c, px, 0, pz, g => { path(g, [[-0.22, 0], [0.22, 0], [0.3, 0.45], [-0.3, 0.45]], '#c9704a', INK, 0.025); for (let k = 0; k < 9; k++) { const a = 0.2 + k * 0.34; line(g, [[0, 0.45], [Math.cos(a) * 0.3, 0.62 + Math.sin(a) * 0.3], [Math.cos(a) * 0.55 + Math.sin(t * 2 + k + i) * 0.03, 0.55 + Math.sin(a) * 0.55]], k % 2 ? '#2a9a68' : '#1f7a5a', 0.07); } }));
  bulbs(x, c, [-6.8, 4.3, 12.8], [-0.4, 5.3, 9], t, 0.7, 18); bulbs(x, c, [0.4, 5.3, 9], [6.8, 4.3, 12.8], t + 1, 0.7, 18);
  motes(x, t, '190,170,255', 16, 0.7); RIM = '#ff6fb8';
  LIGHT = { x: mx, y: my, col: [190, 205, 255], rays: 0.35, bloom: 0.55, top: '#2a2fb0', bot: '#ff4f8a' };
}
function rooftopFront(x, t) {
  const cable = (y0, sag, ph) => { x.strokeStyle = '#05030c'; x.lineWidth = 7; x.beginPath(); x.moveTo(-20, y0); x.quadraticCurveTo(540, y0 + sag * 2, 1100, y0 - 40); x.stroke(); for (let i = 1; i < 12; i++) { const u = i / 12, px = lerp(lerp(-20, 540, u), lerp(540, 1100, u), u), py = lerp(lerp(y0, y0 + sag * 2, u), lerp(y0 + sag * 2, y0 - 40, u), u), col = ['#ffe04d', '#ff5c9d', '#4fe3d8', '#b48cff'][(i + ph) % 4]; glow(x, px, py + 26, 52 + 10 * Math.sin(t * 4 + i), col); x.fillStyle = col; x.beginPath(); x.ellipse(px, py + 25, 15, 21, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px - 5, py + 19, 5, 0, 7); x.fill(); x.fillStyle = '#05030c'; x.fillRect(px - 7, py - 2, 14, 10); } };
  cable(70, 90, 0); cable(-30, 70, 2);
  [[0, 1], [1080, -1]].forEach(([px, s]) => local(x, px, 1920, 200, g => { g.scale(s, 1); [0.15, 0.65].forEach(dx => line(g, [[dx, 0], [dx, 1.35]], '#0a0616', 0.1)); line(g, [[-0.1, 1.35], [0.95, 1.2]], '#0a0616', 0.13); line(g, [[-0.1, 1.38], [0.95, 1.23]], '#ff6fb8', 0.022); line(g, [[-0.1, 0.7], [0.8, 0.6]], '#0a0616', 0.08); }));
}

// ---------- 3. swamp at sunset: cypress, gators, heron, airboat ----------
function cypressTree(x, c, t, px, pz, h, seed) {
  const fog = clamp((pz - c.z - 12) / 75) * 0.72, F = col => mixHex(col, '#d29a52', fog), near = pz - c.z < 40;
  bb(x, c, px, 0, pz, g => {
    path(g, [[-0.85, 0], [-0.55, 0.12], [-0.3, 0.02], [0.05, 0.16], [0.4, 0], [0.9, 0], [0.26, h * 0.3], [0.17, h], [-0.17, h], [-0.25, h * 0.3]], F('#4a352a'), F('#22140f'), 0.05);
    if (near) { for (let k = 0; k < 5; k++) line(g, [[-0.14 + k * 0.07, 0.3], [-0.1 + k * 0.05, h * (0.55 + rnd(seed + k) * 0.4)]], F(k % 2 ? '#2e1f18' : '#7a5a42'), 0.03); [[-1.05, 0.34], [-1.3, 0.2], [1.15, 0.42]].forEach(([dx, kh]) => path(g, [[dx - 0.13, 0], [dx + 0.13, 0], [dx, kh]], F('#4a352a'), F('#22140f'), 0.03)); }
    [[0.72, 1.25, 0.9], [0.8, -1.2, 0.98], [0.62, -0.8, 0.74]].forEach(([a, dx, b]) => line(g, [[0, h * a], [dx * 0.5, h * (a + b) / 2 + 0.2], [dx, h * b]], F('#4a352a'), 0.11));
    [[0, h + 0.35, 1.9, 0.8], [1.3, h * 0.92, 1.25, 0.55], [-1.2, h, 1.3, 0.6], [-0.8, h * 0.74, 0.8, 0.36]].forEach(([ax, ay, rx, ry], j) => {
      if (near) { for (let k = 0; k < 56; k++) { const a = rnd(seed + j * 77 + k) * 6.283, r = Math.sqrt(rnd(seed + j * 31 + k + 9)), ly = ay + Math.sin(a) * r * ry, col = ly > ay + ry * 0.25 ? '#76a84e' : ly > ay - ry * 0.2 ? '#4d8a4c' : '#2c5c40'; ell(g, ax + Math.cos(a) * r * rx, ly + Math.sin(t * 1.5 + k) * 0.015, 0.27, 0.14, F(col), null, 0, rnd(k + j) * 3); } }
      else ell(g, ax, ay, rx, ry, F(j % 2 ? '#3f7a48' : '#4d8a4c'), F('#1c3a28'), 0.07);
      for (let k = 0; k < 7; k++) { const sx = ax - rx * 0.85 + k * rx * 0.29, len = 0.45 + rnd(seed + j * 9 + k) * 1.2, sw = Math.sin(t * 1.4 + k + seed) * 0.14; line(g, [[sx, ay - ry * 0.55], [sx + sw, ay - ry * 0.55 - len * 0.6], [sx + sw * 1.5, ay - ry * 0.55 - len]], F('#b6c890'), 0.045); line(g, [[sx + 0.07, ay - ry * 0.6], [sx + 0.07 + sw, ay - ry * 0.6 - len * 0.6]], F('#8aa070'), 0.025); } });
  });
}
function bayou3d(x, c, t = 0) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#0a2c3e', '#1d6468', '#8fae5a', '#ffb84a', '#ff6f3a']);
  const sx = vx - 110, sy = hz - 250; rays(x, sx, sy, '#ffd98a', t, 13, 1500, '34'); glow(x, sx, sy, 520, '#ffb04a'); x.fillStyle = '#fff0b8'; x.beginPath(); x.arc(sx, sy, 150, 0, 7); x.fill();
  [[200, 640, 70], [820, 540, 90], [520, 790, 54], [1000, 850, 46]].forEach(([px, up, s], i) => cloud(x, ((px + t * (4 + i * 2) + 300) % 1700) - 300, hz - up, s, 'rgba(255,190,120,.7)', 'rgba(190,120,100,.6)', 'rgba(70,80,100,.55)'));
  x.strokeStyle = '#2a1c20'; x.lineWidth = 4; x.lineCap = 'round'; for (let i = 0; i < 11; i++) { const px = ((t * 55 + 260 + i * 46 + rnd(i) * 30) % 1400) - 150, py = hz - 700 + Math.abs(i - 5) * 26 + Math.sin(t * 2 + i) * 6, f = Math.sin(t * 7 + i) * 9; x.beginPath(); x.moveTo(px - 17, py - f); x.quadraticCurveTo(px - 6, py - 6, px, py); x.quadraticCurveTo(px + 6, py - 6, px + 17, py - f); x.stroke(); }
  [[300, '#d9a05a', 16], [190, '#b08048', 11], [120, '#7a6440', 8]].forEach(([dz, col, h], L) => { const z = c.z + dz, pts = [[-dz, 0, z]]; for (let i = 0; i <= 80; i++) { const px = -dz + i * dz / 40; pts.push([px, h * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + L * 2)) + 0.4 * rnd(i + L * 90)), z]); } pts.push([dz, 0, z]); poly(x, c, pts, col); });
  ground(x, c, -400, 400, -20, 420, ['#f2a94a', '#8a8a4a', '#2f6a56', '#143a34', '#07181a']);
  // reflections
  for (let i = 0; i < 120; i++) { const d = Math.pow(rnd(i + 500), 1.7), y = hz + 5 + d * 780, w = 10 + d * 190 * rnd(i + 501), px = sx + (rnd(i + 502) - 0.5) * (130 + d * 480) + Math.sin(t * 1.6 + i) * 15; x.fillStyle = `rgba(255,${185 + (rnd(i) * 60 | 0)},100,${(0.3 + 0.65 * Math.max(0, Math.sin(t * 4 + i * 1.7))) * (1 - d * 0.6)})`; x.fillRect(px - w / 2, y, w, 2 + d * 5); }
  for (let i = 0; i < 60; i++) { const y = hz + 10 + Math.pow(rnd(i + 900), 1.4) * 860, px = ((rnd(i + 901) * 1400 + t * 18) % 1400) - 160; x.strokeStyle = 'rgba(170,230,200,.16)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(px, y); x.quadraticCurveTo(px + 34, y - 6, px + 70 + (y - hz) * 0.08, y); x.stroke(); }
  [[-8.5, 23], [8, 27], [-13, 34], [-4.5, 13], [13, 31]].forEach(([px, pz]) => { const p = proj(c, [px, 0, pz]), k = c.f / depth(c, [px, 0, pz]); const g = x.createLinearGradient(0, p[1], 0, p[1] + 4.5 * k); g.addColorStop(0, 'rgba(20,30,20,.55)'); g.addColorStop(1, 'rgba(20,30,20,0)'); x.fillStyle = g; for (let i = 0; i < 16; i++) x.fillRect(p[0] - 0.24 * k + Math.sin(t * 3 + i) * 0.07 * k, p[1] + i * 0.28 * k, 0.48 * k, 0.17 * k); });
  for (let i = 0; i < 20; i++) cypressTree(x, c, t, -48 + i * 5 + rnd(i) * 3, 52 + rnd(i + 3) * 26, 5 + rnd(i + 4) * 5, i);
  [[-13, 34, 8], [13, 31, 9], [-9.5, 23, 7], [15, 22, 7.5]].forEach(([px, pz, h], i) => cypressTree(x, c, t, px, pz, h, i + 40));
  // shack with porch and lantern
  { const px = 6.0, pz = 17; [-1.7, 0, 1.7].forEach(dx => [-0.6, 2.2].forEach(dz => gline(x, c, [[px + dx, 0, pz + dz], [px + dx, 1.2, pz + dz]], '#2a1a12', 0.15)));
    box(x, c, px - 2.0, px + 2.0, 1.2, 1.38, pz - 0.8, pz + 2.4, '#8a5f40', '#66432c', '#b98a5c'); box(x, c, px - 1.5, px + 1.5, 1.38, 3.3, pz, pz + 2.2, '#9a6644', '#6f472f', '#a9744e');
    for (let q = -1.3; q < 1.5; q += 0.25) gline(x, c, [[px + q, 1.38, pz - 0.01], [px + q, 3.3, pz - 0.01]], 'rgba(40,18,8,.45)', 0.025);
    poly(x, c, [[px - 2.0, 3.2, pz - 0.5], [px + 2.0, 3.2, pz - 0.5], [px, 4.75, pz + 0.8]], '#4f6a52', INK, 0.05); for (let k = -1.6; k <= 1.6; k += 0.4) gline(x, c, [[px + k, 3.22, pz - 0.51], [px + k * 0.2, 4.4, pz + 0.45]], 'rgba(210,230,170,.35)', 0.035);
    face3(x, c, px + 0.25, px + 1.15, 2.0, 2.85, pz - 0.02, '#ffe39a', '#3a2214', 0.08); gline(x, c, [[px + 0.7, 2.0, pz - 0.03], [px + 0.7, 2.85, pz - 0.03]], '#3a2214', 0.05); face3(x, c, px - 1.15, px - 0.4, 1.38, 2.7, pz - 0.02, '#4a2c1c', '#22140f', 0.06);
    [-1.9, -0.9, 0.1, 1.1, 1.9].forEach(dx => gline(x, c, [[px + dx, 1.38, pz - 0.75], [px + dx, 1.95, pz - 0.75]], '#6f472f', 0.07)); gline(x, c, [[px - 1.9, 1.95, pz - 0.75], [px + 1.9, 1.95, pz - 0.75]], '#b98a5c', 0.09);
    bb(x, c, px - 0.05, 3.4, pz - 0.55, g => { rbox(g, -0.95, -0.27, 1.9, 0.54, 0.09, '#6a4028', '#2a150c', 0.05); label(g, 'GATOR HQ', 0, 0, 30, '#ffe9b0'); });
    lamp(x, c, [px + 0.7, 2.4, pz - 0.1], 1.5, '#ffcf66'); lamp(x, c, [px - 1.75, 2.6, pz - 0.75], 0.9, '#ffb84d'); }
  cypressTree(x, c, t, -5.6, 14.5, 6.0, 77);
  // airboat with a spinning fan
  bb(x, c, -3.7 + Math.sin(t * 0.7) * 0.08, Math.sin(t * 1.8) * 0.04, 10.2, g => { ell(g, 0.1, 0.02, 1.6, 0.18, 'rgba(10,25,20,.4)'); path(g, [[-1.35, 0.42], [1.55, 0.5], [1.15, 0.05], [-1.2, 0.05]], '#c4452f', INK, 0.045); line(g, [[-1.3, 0.3], [1.4, 0.36]], '#ffd34d', 0.07); line(g, [[0.35, 0.45], [0.35, 0.95], [0.7, 1.0]], '#2c2c36', 0.09); ell(g, -0.75, 1.25, 0.72, 0.72, 'rgba(210,225,235,.12)', '#3a3a46', 0.07); for (let k = 0; k < 5; k++) { const a = k * 1.257 + t * 16; line(g, [[-0.75, 1.25], [-0.75 + Math.cos(a) * 0.62, 1.25 + Math.sin(a) * 0.62]], 'rgba(230,240,250,.55)', 0.1); } [[0, 1], [1, 0]].forEach(([a, b]) => line(g, [[-0.75 - a * 0.72, 1.25 - b * 0.72], [-0.75 + a * 0.72, 1.25 + b * 0.72]], '#3a3a46', 0.025)); ell(g, -0.75, 1.25, 0.1, 0.1, '#ffd34d', INK, 0.025); });
  // heron
  bb(x, c, 3.1, 0, 9.6, g => { const b = Math.sin(t * 1.3) * 0.06; line(g, [[-0.08, 0], [-0.03, 0.45], [-0.1, 0.82]], '#c98a3a', 0.035); line(g, [[0.14, 0.02], [0.2, 0.35], [0.06, 0.82]], '#c98a3a', 0.035); ell(g, 0.02, 1.0, 0.34, 0.22, '#d8e2ee', INK, 0.028, 0.25); path(g, [[0.2, 1.05], [0.58, 0.8], [0.25, 0.9]], '#8fa0b8', INK, 0.02); line(g, [[-0.22, 1.08], [-0.45, 1.35 + b], [-0.24, 1.62 + b]], '#d8e2ee', 0.085); ell(g, -0.26, 1.68 + b, 0.13, 0.1, '#eef4ff', INK, 0.025); path(g, [[-0.37, 1.72 + b], [-0.78, 1.63 + b], [-0.37, 1.64 + b]], '#ffb02e', INK, 0.015); ell(g, -0.3, 1.71 + b, 0.022, 0.022, INK); line(g, [[-0.2, 1.75 + b], [0.08, 1.82 + b]], '#2c3a58', 0.03); ell(g, 0.05, 0.01, 0.4, 0.05, null, 'rgba(255,220,150,.7)', 0.02); });
  // lily pads, flowers and frogs
  for (let i = 0; i < 46; i++) { const px = (rnd(i + 20) > 0.5 ? 1 : -1) * (2.6 + rnd(i + 21) * 4.5), pz = 2.5 + rnd(i + 22) * 13, r = 0.24 + rnd(i + 23) * 0.2; const pts = [[px, 0.01, pz]]; for (let k = 1; k < 15; k++) { const a = k / 16 * Math.PI * 2 + i; pts.push([px + Math.cos(a) * r, 0.01, pz + Math.sin(a) * r * 0.8]); } poly(x, c, pts, i % 3 ? '#57a84e' : '#7abf58', '#1f4a30', 0.018); gline(x, c, [[px, 0.012, pz], [px + Math.cos(i + 2) * r * 0.8, 0.012, pz + Math.sin(i + 2) * r * 0.6]], 'rgba(30,80,40,.6)', 0.012);
    if (i % 6 === 0) bb(x, c, px, 0, pz, g => { for (let k = 0; k < 7; k++) ell(g, Math.cos(k * 0.9) * 0.1, 0.11 + Math.abs(Math.sin(k * 0.9)) * 0.07, 0.085, 0.04, k % 2 ? '#ff8fb6' : '#ffc1d8', '#c2457a', 0.008, k * 0.9); ell(g, 0, 0.13, 0.045, 0.045, '#ffe04d'); });
    if (i % 13 === 4) bb(x, c, px, 0.02, pz, g => { const hop = Math.max(0, Math.sin(t * 3 + i) - 0.8) * 1.2; g.translate(0, hop); ell(g, 0, 0.12, 0.17, 0.12, '#6fbf3a', INK, 0.02); [-0.08, 0.08].forEach(e => { ell(g, e, 0.24, 0.065, 0.065, '#6fbf3a', INK, 0.018); ell(g, e, 0.245, 0.035, 0.035, '#fff'); ell(g, e, 0.245, 0.018, 0.022, INK); }); line(g, [[-0.07, 0.1], [0, 0.075], [0.07, 0.1]], INK, 0.016); }); }
  // gators watching
  [[-2.9, 6.6, 0], [3.5, 12.5, 1.7], [-6.0, 17, 3.1]].forEach(([px, pz, ph]) => bb(x, c, px + Math.sin(t * 0.45 + ph) * 0.35, 0, pz, g => { [-0.95, -0.7, -0.45, 0.45, 0.7].forEach((dx, i) => path(g, [[dx - 0.13, 0.04], [dx, 0.17 + (i % 2) * 0.05], [dx + 0.13, 0.04]], '#3f6a2e', INK, 0.02)); ell(g, 0, 0.09, 0.62, 0.17, '#4d7a38', INK, 0.028); ell(g, 0.66, 0.08, 0.3, 0.1, '#5a8a3e', INK, 0.025); [0.78, 0.9].forEach(n => ell(g, n, 0.17, 0.035, 0.03, '#3f6a2e', INK, 0.012)); [-0.22, 0.22].forEach(ex => { ell(g, ex, 0.27, 0.15, 0.14, '#5a8a3e', INK, 0.028); if ((t + ph) % 2.6 > 0.16) { ell(g, ex, 0.29, 0.085, 0.085, '#ffd93a', INK, 0.016); ell(g, ex, 0.29, 0.022, 0.068, INK); ell(g, ex - 0.025, 0.32, 0.018, 0.018, '#fff'); } else line(g, [[ex - 0.08, 0.29], [ex + 0.08, 0.29]], INK, 0.026); }); line(g, [[-1.15, 0.015], [1.1, 0.015]], 'rgba(255,215,140,.75)', 0.026); line(g, [[-0.8, -0.07], [0.6, -0.07]], 'rgba(255,215,140,.35)', 0.022); }));
  // boardwalk with grain, nails, rope rail and lanterns
  quad(x, c, -2.3, 2.3, -14, 11, '#6a432c', 0.02);
  for (let pz = 11; pz > -5; pz -= 0.56) { const i = Math.round(pz * 7), jl = rnd(i) * 0.14, jr = rnd(i + 3) * 0.14; quad(x, c, -2.3 - jl, 2.3 + jr, pz - 0.51, pz, ['#b07c50', '#9c6a42', '#a8744a', '#8f5f3c'][((i % 4) + 4) % 4], 0.024, '#3a2418', 0.018); gline(x, c, [[-2.0 + rnd(i + 5), 0.027, pz - 0.2], [0.4 + rnd(i + 6), 0.027, pz - 0.24]], 'rgba(70,35,15,.45)', 0.012); gline(x, c, [[-0.6 + rnd(i + 8), 0.027, pz - 0.38], [1.9, 0.027, pz - 0.36]], 'rgba(255,215,160,.3)', 0.01); [-2.05, 2.05].forEach(px => quad(x, c, px - 0.035, px + 0.035, pz - 0.29, pz - 0.22, '#2a1a10', 0.028)); }
  [-2.42, 2.42].forEach((px, s) => { const zs = [11, 8.4, 5.8, 3.2, 0.9]; zs.forEach((pz, i) => { if (i < zs.length - 1) { const nz = zs[i + 1]; gline(x, c, [[px, 0.82, pz], [px, 0.55, (pz + nz) / 2], [px, 0.82, nz]], '#d8b47a', 0.045); } });
    zs.forEach((pz, i) => bb(x, c, px, 0, pz, g => { line(g, [[0, -0.2], [0, 0.88]], '#4b2f1e', 0.17); line(g, [[0.04, 0], [0.04, 0.84]], '#8a5c3c', 0.035); ell(g, 0, 0.9, 0.1, 0.055, '#a9744e', INK, 0.02); [0.66, 0.71].forEach(y => line(g, [[-0.09, y], [0.09, y + 0.02]], '#d8b47a', 0.028)); if ((i + s) % 2 === 0) { line(g, [[0, 0.93], [0, 1.02]], '#1b1224', 0.025); rbox(g, -0.1, 1.02, 0.2, 0.26, 0.04, '#ffe39a', '#2a1a10', 0.03); path(g, [[-0.14, 1.28], [0.14, 1.28], [0, 1.4]], '#2a1a10', null, 0); } }));
    zs.forEach((pz, i) => { if ((i + s) % 2 === 0) lamp(x, c, [px, 1.15, pz], 0.7, '#ffcf66'); }); });
  // reeds, dragonflies, mist, fireflies
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, px = s * (2.7 + rnd(i) * 3.4), pz = 3 + rnd(i + 9) * 11; bb(x, c, px, 0, pz, g => { for (let k = 0; k < 4; k++) line(g, [[0, 0], [(k - 1.5) * 0.07, 0.28 + rnd(i + k) * 0.25], [(k - 1.5) * 0.16 + Math.sin(t * 2 + i + k) * 0.05, 0.45 + rnd(i + k) * 0.5]], ['#7fae42', '#4f7a30', '#9cc04e'][k % 3], 0.028); if (i % 4 === 0) { line(g, [[0.05, 0], [0.07, 0.95]], '#6f9a3c', 0.022); ell(g, 0.07, 1.08, 0.048, 0.15, '#7a4a28', INK, 0.012); } }); }
  [[-1.9, 2.5, 7, 0], [2.2, 2.0, 6, 2], [-2.6, 1.5, 4.6, 4]].forEach(([px, py, pz, ph]) => bb(x, c, px + Math.sin(t * 1.7 + ph) * 0.4, py + Math.sin(t * 3 + ph) * 0.16, pz, g => { [-1, 1].forEach(s => { ell(g, s * 0.13, 0.03 + Math.sin(t * 40) * 0.02, 0.14, 0.035, 'rgba(220,245,255,.7)', '#3a5a70', 0.008, s * 0.35); ell(g, s * 0.11, -0.04, 0.11, 0.028, 'rgba(220,245,255,.6)', '#3a5a70', 0.008, -s * 0.25); }); line(g, [[0, 0.06], [0, -0.2]], '#2ec4c4', 0.035); ell(g, 0, 0.09, 0.045, 0.045, '#1a7f9c'); }));
  for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(255,225,170,.1)'; x.beginPath(); x.ellipse(((i * 330 + t * (14 + i * 5)) % 1500) - 200, hz + 14 + i * 30, 380, 24 + i * 6, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 30; i++) { const px = rnd(i + 70) * 1080 + Math.sin(t * 1.3 + i) * 34, py = hz - 250 + rnd(i + 71) * 720 + Math.cos(t * 1.7 + i * 2) * 22; glow(x, px, py, 17 + 9 * Math.sin(t * 5 + i), '#e9ff6a'); x.fillStyle = '#fbffd0'; x.beginPath(); x.arc(px, py, 2.6, 0, 7); x.fill(); }
  RIM = '#ffb45a'; LIGHT = { x: sx, y: sy, col: [255, 200, 120], rays: 0.4, bloom: 0.3, top: '#155a70', bot: '#ff8a2a' };
}
function bayouFront(x, t) {
  for (let i = 0; i < 30; i++) { const left = i < 15, px = left ? -30 + rnd(i) * 300 : 1110 - rnd(i) * 300, len = 130 + rnd(i + 2) * 340 * (left ? 1 - (px / 420) : 1 - ((1080 - px) / 420)), sw = Math.sin(t * 1.2 + i) * 22; x.strokeStyle = i % 3 ? '#2f4a2c' : '#4a6438'; x.lineCap = 'round'; x.lineWidth = 9 + rnd(i + 3) * 9; x.beginPath(); x.moveTo(px, -20); x.quadraticCurveTo(px + sw, len * 0.6, px + sw * 1.6, len); x.stroke(); x.lineWidth = 3; for (let k = 1; k < 6; k++) { const y = len * k / 6; x.beginPath(); x.moveTo(px + sw * k / 5, y); x.lineTo(px + sw * k / 5 + (k % 2 ? 16 : -16), y + 22); x.stroke(); } }
  for (let i = 0; i < 46; i++) { const left = i < 23, px = left ? rnd(i + 40) * 260 - 60 : 880 + rnd(i + 40) * 260, py = -30 + rnd(i + 41) * 120; x.fillStyle = ['#1f3a26', '#2c4f30', '#385f38'][i % 3]; x.beginPath(); x.ellipse(px, py, 58, 30, rnd(i) * 3, 0, 7); x.fill(); }
  [[20, 1940], [130, 1965], [950, 1955], [1065, 1935]].forEach(([px, py], i) => local(x, px, py, 165, g => { for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.17 + Math.sin(t * 1.6 + k + i) * 0.035; line(g, [[0, 0], [Math.sin(a) * 0.8, 1.0], [Math.sin(a) * 1.7, 1.2 + rnd(k + i) * 1.1]], k % 2 ? '#2a4a24' : '#1d3a1c', 0.075); } [[-0.25, 1.9], [0.3, 1.55]].forEach(([cx, cy]) => { line(g, [[0, 0], [cx, cy]], '#3a5a2a', 0.04); ell(g, cx, cy + 0.14, 0.085, 0.26, '#5a3218', '#2a1408', 0.022); line(g, [[cx, cy + 0.4], [cx, cy + 0.56]], '#3a5a2a', 0.025); }); }));
}

// ---------- shared light on floors ----------
const disc = (x, c, px, pz, rx, rz, col, y = 0.006, ink, lw) => poly(x, c, Array.from({ length: 18 }, (_, i) => [px + Math.cos(i / 18 * 6.2832) * rx, y, pz + Math.sin(i / 18 * 6.2832) * rz]), col, ink, lw);
function pool(x, c, px, pz, r, rgb, a = 0.35) { // soft coloured light on the floor
  if (depth(c, [px, 0, pz]) < 1) return;
  const p = proj(c, [px, 0, pz]), w = Math.max(2, Math.abs(proj(c, [px + r, 0, pz])[0] - p[0])), h = Math.max(1, Math.abs(proj(c, [px, 0, Math.max(c.z + 0.8, pz - r)])[1] - p[1]));
  x.save(); x.globalCompositeOperation = 'screen'; x.translate(p[0], p[1]); x.scale(1, h / w);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.beginPath(); x.arc(0, 0, w, 0, 7); x.fill(); x.restore();
}
function streak(x, c, px, py, pz, rgb, a = 0.4, r = 0.25) { // mirror image of a light on a wet or icy floor
  if (depth(c, [px, 0, pz]) < 1.5) return;
  const p = proj(c, [px, 0, pz]), q = proj(c, [px, -py, pz]), w = Math.max(2, r * c.f / depth(c, [px, 0, pz])), h = Math.max(6, Math.abs(q[1] - p[1]) * 0.6);
  x.save(); x.globalCompositeOperation = 'screen'; x.translate(p[0], p[1] + h * 0.7); x.scale(w / h, 1);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, h); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.beginPath(); x.arc(0, 0, h, 0, 7); x.fill(); x.restore();
}

// ---------- 4. winter village under the northern lights ----------
function pineSnow(g, h, seed, dark, lit, snow, edge) {
  line(g, [[0, 0], [0, h * 0.18]], '#3c2620', h * 0.07);
  for (let k = 0; k < 6; k++) {
    const y = h * (0.1 + k * 0.128), w = h * (0.36 - k * 0.047) * (0.88 + rnd(seed + k) * 0.24), th = h * 0.25;
    const base = []; for (let i = 0; i <= 8; i++) base.push([w - i * w / 4, y + (i % 2 ? th * 0.11 : 0)]);
    path(g, [[0, y + th], ...base], dark, edge, h * 0.008);
    path(g, [[0, y + th], [-w, y], [-w * 0.72, y + th * 0.11], [-w * 0.45, y], [-w * 0.22, y + th * 0.12]], lit, null, 0);
    path(g, [[0, y + th], [-w * 0.86, y + th * 0.14], [-w * 0.56, y + th * 0.26], [-w * 0.38, y + th * 0.13], [-w * 0.14, y + th * 0.42], [w * 0.1, y + th * 0.27], [w * 0.34, y + th * 0.37], [w * 0.52, y + th * 0.18], [w * 0.76, y + th * 0.24]], snow, null, 0);
  }
}
function cabin(x, c, t, px, pz, wall, dark, i) {
  pool(x, c, px, pz - 1.2, 2.4, '255,176,90', 0.5);
  box(x, c, px - 1.6, px + 1.6, 0, 2.1, pz, pz + 2.4, wall, dark, dark);
  for (let y = 0.12; y < 2.1; y += 0.3) { gline(x, c, [[px - 1.64, y, pz - 0.02], [px + 1.64, y, pz - 0.02]], dark, 0.055); gline(x, c, [[px - 1.64, y + 0.1, pz - 0.03], [px + 1.64, y + 0.1, pz - 0.03]], 'rgba(255,235,215,.16)', 0.035); [-1.66, 1.66].forEach(dx => bb(x, c, px + dx, y, pz - 0.04, g => { ell(g, 0, 0.03, 0.12, 0.13, '#cfa078', dark, 0.04); ell(g, 0, 0.03, 0.045, 0.05, null, dark, 0.02); })); }
  box(x, c, px + 0.75, px + 1.25, 2.3, 3.95, pz + 0.6, pz + 1.0, '#85727c', '#5a4c58', '#f4faff');
  for (let y = 2.55; y < 3.9; y += 0.26) gline(x, c, [[px + 0.75, y, pz + 0.59], [px + 1.25, y, pz + 0.59]], 'rgba(30,20,35,.5)', 0.025);
  for (let k = 0; k < 7; k++) { const u = (t * 0.3 + k / 7 + i * 0.37) % 1; bb(x, c, px + 1.0 + u * 1.1, 4.0 + u * 2.8, pz + 0.8, g => ell(g, 0, 0, 0.16 + u * 0.6, 0.14 + u * 0.48, `rgba(215,228,255,${0.5 * (1 - u)})`)); }
  poly(x, c, [[px - 1.6, 2.1, pz - 0.02], [px + 1.6, 2.1, pz - 0.02], [px, 3.45, pz - 0.02]], wall, dark, 0.04);
  for (let y = 2.35; y < 3.3; y += 0.28) { const w = 1.6 * (3.45 - y) / 1.35; gline(x, c, [[px - w, y, pz - 0.03], [px + w, y, pz - 0.03]], dark, 0.035); }
  poly(x, c, [[px - 2.1, 1.9, pz - 0.22], [px, 3.58, pz - 0.22], [px + 2.1, 1.9, pz - 0.22], [px + 2.1, 2.3, pz - 0.22], [px + 1.1, 3.22, pz - 0.22], [px, 4.08, pz - 0.22], [px - 1.0, 3.3, pz - 0.22], [px - 2.1, 2.3, pz - 0.22]], '#f4faff', '#8fa8d8', 0.035);
  gline(x, c, [[px - 2.08, 1.93, pz - 0.23], [px, 3.6, pz - 0.23], [px + 2.08, 1.93, pz - 0.23]], '#b7cbee', 0.1);
  for (let k = 0; k < 17; k++) { const u = k / 16, ix = px - 2.0 + u * 4.0, iy = 1.94 + (1 - Math.abs(u - 0.5) * 2) * 1.6; poly(x, c, [[ix - 0.055, iy, pz - 0.25], [ix + 0.055, iy, pz - 0.25], [ix, iy - 0.14 - rnd(k + i * 5) * 0.34, pz - 0.25]], 'rgba(200,228,255,.92)'); }
  bb(x, c, px, 2.62, pz - 0.06, g => { ell(g, 0, 0, 0.27, 0.27, '#ffdd8a', '#f4faff', 0.07); line(g, [[-0.27, 0], [0.27, 0]], '#8a5a30', 0.035); line(g, [[0, -0.27], [0, 0.27]], '#8a5a30', 0.035); });
  [-0.98, 0.98].forEach(dx => { face3(x, c, px + dx - 0.42, px + dx + 0.42, 0.72, 1.6, pz - 0.05, '#ffd57c', '#f4faff', 0.075); face3(x, c, px + dx - 0.28, px + dx + 0.28, 0.72, 1.2, pz - 0.06, '#ffeeb8'); gline(x, c, [[px + dx, 0.72, pz - 0.07], [px + dx, 1.6, pz - 0.07]], '#8a5a30', 0.045); gline(x, c, [[px + dx - 0.42, 1.18, pz - 0.07], [px + dx + 0.42, 1.18, pz - 0.07]], '#8a5a30', 0.045); face3(x, c, px + dx - 0.52, px + dx + 0.52, 0.6, 0.72, pz - 0.08, '#f4faff'); lamp(x, c, [px + dx, 1.15, pz - 0.08], 0.85, '#ffab3d'); });
  face3(x, c, px - 0.34, px + 0.34, 0, 1.45, pz - 0.05, '#3f2420', '#c99a70', 0.04);
  bb(x, c, px, 1.02, pz - 0.07, g => { ell(g, 0, 0, 0.18, 0.18, null, '#2f9a5c', 0.09); path(g, [[-0.14, -0.14], [0, -0.19], [-0.1, -0.29]], '#ff3b57', null, 0); path(g, [[0.14, -0.14], [0, -0.19], [0.1, -0.29]], '#ff3b57', null, 0); ell(g, 0.2, -0.45, 0.04, 0.04, '#ffd34d'); });
}
function streetLamp(x, c, px, pz) {
  pool(x, c, px, pz, 1.9, '255,196,110', 0.6);
  gline(x, c, [[px, 0, pz], [px, 2.7, pz]], '#141a30', 0.11); gline(x, c, [[px - 0.03, 0.1, pz - 0.01], [px - 0.03, 2.7, pz - 0.01]], '#6d86b8', 0.025);
  bb(x, c, px, 2.7, pz, g => { path(g, [[-0.2, 0], [0.2, 0], [0.29, 0.42], [-0.29, 0.42]], '#ffe9b0', '#141a30', 0.055); line(g, [[0, 0], [0, 0.42]], '#141a30', 0.035); path(g, [[-0.44, 0.42], [0.44, 0.42], [0, 0.72]], '#141a30', null, 0); path(g, [[-0.34, 0.5], [0.34, 0.5], [0, 0.73]], '#f4faff', null, 0); });
  lamp(x, c, [px, 2.92, pz - 0.05], 1.4, '#ffc25a');
}
function skater(g, col, swing, dir) {
  const lean = dir * 0.22;
  line(g, [[0, 0.75], [-0.28 - swing * 0.14, 0.1]], INK, 0.09); line(g, [[0, 0.75], [0.28 + swing * 0.14, 0.14]], INK, 0.09);
  [-0.28 - swing * 0.14, 0.28 + swing * 0.14].forEach(px => line(g, [[px - 0.16, 0.05], [px + 0.18, 0.05]], '#dfe8ff', 0.06));
  line(g, [[0, 0.75], [lean, 1.35]], col, 0.3); line(g, [[lean, 1.2], [lean - 0.55, 1.05 + swing * 0.2]], col, 0.1); line(g, [[lean, 1.2], [lean + 0.55, 1.05 - swing * 0.2]], col, 0.1);
  ell(g, lean * 1.3, 1.66, 0.24, 0.24, '#ffe3c4', INK, 0.045); path(g, [[lean * 1.3 - 0.24, 1.74], [lean * 1.3 + 0.24, 1.74], [lean * 1.3, 2.05]], col, INK, 0.035); ell(g, lean * 1.3, 2.07, 0.07, 0.07, '#fff');
  line(g, [[lean, 1.42], [lean - dir * 0.5, 1.5 + swing * 0.08], [lean - dir * 0.8, 1.32]], '#ffd34d', 0.09);
}
function winter3d(x, c, t = 0) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#030820', '#0a1a4c', '#17447a', '#4a87ae', '#b9dbe4'], 1150); stars(x, c, hz, t, 190);
  const mx = vx - 320, my = hz - 790; glow(x, mx, my, 330, '#bfe0ff'); x.fillStyle = '#f4f8ff'; x.beginPath(); x.arc(mx, my, 92, 0, 7); x.fill();
  [[-32, -20, 20], [22, 18, 16], [-6, 40, 11], [34, -34, 9], [-44, 26, 7]].forEach(([dx, dy, r]) => { x.fillStyle = 'rgba(130,160,210,.38)'; x.beginPath(); x.arc(mx + dx, my + dy, r, 0, 7); x.fill(); });
  // northern lights: three curtains that wave
  x.save(); x.globalCompositeOperation = 'screen';
  [['90,255,170', 690, 0, 270], ['80,205,255', 560, 2.1, 220], ['200,120,255', 850, 4.2, 210]].forEach(([rgb, up, ph, tall]) => {
    for (let px = -24; px < W + 24; px += 12) {
      const y = hz - up + Math.sin(px * 0.0055 + t * 0.7 + ph) * 105 + Math.sin(px * 0.016 - t * 1.1 + ph) * 34, h = tall + Math.sin(px * 0.019 + t * 1.6 + ph) * 110, a = clamp(0.21 + 0.22 * Math.sin(px * 0.047 + t * 2.2 + ph) * Math.sin(px * 0.011 - t * 0.8), 0.04, 0.44);
      const g = x.createLinearGradient(0, y - h, 0, y + 26); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.84, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(px, y - h, 12, h + 26);
    }
  });
  x.restore();
  // mountains with a lit side and a shadow side
  [[20, 100, 360], [-170, 74, 335], [190, 68, 312], [-62, 46, 250], [112, 40, 232]].forEach(([px, h, pz], i) => {
    const w = h * 1.3, far = i < 3, P = (dx, dy) => [px + dx * w, dy * h, pz];
    poly(x, c, [P(-1, 0), P(-0.56, 0.5), P(-0.37, 0.55), P(0, 1), P(0.24, 0.72), P(0.42, 0.7), P(1, 0)], far ? '#43649a' : '#31497c');
    poly(x, c, [P(0, 1), P(0.24, 0.72), P(0.42, 0.7), P(1, 0), P(0.28, 0), P(0.1, 0.45)], far ? '#304b7e' : '#223861');
    poly(x, c, [P(-0.34, 0.585), P(0, 1), P(0.24, 0.72), P(0.39, 0.705), P(0.22, 0.6), P(0.08, 0.71), P(-0.05, 0.54), P(-0.19, 0.69)], '#eaf4ff');
    poly(x, c, [P(0, 1), P(0.24, 0.72), P(0.39, 0.705), P(0.22, 0.6), P(0.08, 0.71)], '#b4c9ee');
  });
  { const g = x.createLinearGradient(0, hz - 150, 0, hz + 4); g.addColorStop(0, 'rgba(190,220,232,0)'); g.addColorStop(1, 'rgba(190,220,232,.5)'); x.fillStyle = g; x.fillRect(0, hz - 150, W, 154); }
  ground(x, c, -400, 400, -20, 400, ['#86a6da', '#e0eeff', '#a4bce6']);
  // village far away, with a church clock
  for (let i = 0; i < 26; i++) { const px = -62 + i * 4.8 + rnd(i) * 3, pz = 112 + rnd(i + 2) * 30; bb(x, c, px, 0, pz, g => { const w = 2.4 + rnd(i + 4) * 1.6, h = 2.4 + rnd(i + 5) * 2.2; g.fillStyle = '#1f2f5c'; g.fillRect(-w / 2, 0, w, h); path(g, [[-w * 0.66, h], [w * 0.66, h], [0, h + w * 0.62]], '#dcebff', null, 0); g.fillStyle = '#ffd27a'; for (let k = 0; k < 4; k++) if (rnd(i * 9 + k) > 0.25) g.fillRect(-w / 2 + 0.35 + (k % 2) * w * 0.45, 0.45 + Math.floor(k / 2) * 1.15, 0.6, 0.65); }); lamp(x, c, [px, 1.4, pz - 0.5], 2.4, '#ffb45a'); }
  bb(x, c, 11, 0, 108, g => { g.fillStyle = '#1b2852'; g.fillRect(-2, 0, 4, 11); path(g, [[-2.7, 11], [2.7, 11], [0, 19]], '#cfe2fa', '#1b2852', 0.2); ell(g, 0, 8.4, 1.35, 1.35, '#ffeeb0', '#1b2852', 0.25); line(g, [[0, 8.4], [0, 9.45]], INK, 0.22); line(g, [[0, 8.4], [Math.cos(t) * 0.75, 8.4 + Math.sin(t) * 0.75]], INK, 0.16); [2, 4.6].forEach(y => { g.fillStyle = '#ffd27a'; g.fillRect(-0.6, y, 1.2, 1.5); }); });
  // trodden path with footprints
  poly(x, c, [[-1.2, 0.003, -20], [1.2, 0.003, -20], [1.5, 0.003, 8], [1.0, 0.003, 16], [1.7, 0.003, 28], [1.1, 0.003, 60], [-0.9, 0.003, 60], [-1.5, 0.003, 28], [-1.0, 0.003, 16], [-1.5, 0.003, 8]], 'rgba(120,146,200,.42)');
  for (let i = 0; i < 34; i++) disc(x, c, (i % 2 ? 0.2 : -0.2) + Math.sin(i * 0.23) * 0.5, 2.8 + i * 0.62, 0.09, 0.16, 'rgba(82,104,162,.55)', 0.005);
  // snow drifts
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, px = s * (2.2 + rnd(i) * 9), pz = 3.5 + rnd(i + 11) * 42, r = 0.5 + rnd(i + 5) * 1.5; disc(x, c, px, pz, r, r * 0.55, 'rgba(140,168,222,.34)', 0.004); disc(x, c, px - r * 0.14, pz + r * 0.1, r * 0.76, r * 0.38, 'rgba(244,250,255,.8)', 0.005); }
  // frozen lake with skaters
  disc(x, c, -4.6, 22, 3.8, 6, '#6c9fd4', 0.008, '#f4faff', 0.24); disc(x, c, -4.6, 22, 3.0, 4.6, 'rgba(104,238,196,.3)', 0.009); disc(x, c, -5.0, 23, 1.6, 3.2, 'rgba(190,130,255,.28)', 0.01);
  [-6, -4.8, -3.4].forEach((px, i) => gline(x, c, [[px, 0.012, 18.5 + i], [px + 1.3, 0.012, 20 + i * 1.6]], 'rgba(255,255,255,.55)', 0.035));
  // everything that stands up, far to near
  const items = [], add = (z, fn) => items.push([z, fn]);
  [0, 1, 2].forEach(i => { const a = t * 0.75 + i * 2.09, px = -4.6 + Math.cos(a) * 2.3, pz = 22 + Math.sin(a) * 3.6; add(pz, () => bb(x, c, px, 0, pz, g => skater(g, ['#ff5c6c', '#ffd34d', '#4fe3d8'][i], Math.sin(t * 3.4 + i * 2), Math.sign(-Math.sin(a)) || 1))); });
  for (let i = 0; i < 52; i++) { const s = i % 2 ? 1 : -1, pz = 15 + i * 1.6 + rnd(i + 30) * 2, px = s * ((s < 0 && pz < 30 ? 9.5 : 5.6) + rnd(i) * 13), h = 3 + rnd(i + 5) * 3.2; add(pz, () => { const fog = clamp((pz - 22) / 80) * 0.72, F = col => mixHex(col, '#86acd4', fog); bb(x, c, px, 0, pz, g => pineSnow(g, h, i * 7, F('#154439'), F('#2c725a'), F('#eef6ff'), F('#0a2620'))); }); }
  [[-4.7, 14.5, '#8d4f39', '#5c2f1e'], [4.9, 17.5, '#4a7488', '#2b4a5c'], [-2.9, 34, '#7a567e', '#4c3356'], [3.6, 40, '#8d4f39', '#5c2f1e']].forEach(([px, pz, w, d], i) => add(pz, () => cabin(x, c, t, px, pz, w, d, i)));
  add(13.6, () => { pool(x, c, 0.15, 13.4, 2.6, '255,200,120', 0.5); bb(x, c, 0.15, 0, 13.6, g => { pineSnow(g, 4.4, 99, '#12483a', '#24785a', 'rgba(232,244,255,.85)', '#072019');
    for (let r = 0; r < 4; r++) line(g, [[-(1.3 - r * 0.28), 1.0 + r * 0.72], [0, 0.55 + r * 0.74], [1.2 - r * 0.27, 1.32 + r * 0.7]], '#ffdc80', 0.035);
    for (let i = 0; i < 44; i++) { const u = rnd(i + 900), y = 0.6 + u * 3.2, w = (1 - u) * 1.25 + 0.1, ox = (rnd(i + 901) - 0.5) * 2 * w, col = ['#ff3b57', '#ffd34d', '#4fe3d8', '#c58cff'][i % 4]; if (Math.sin(t * 4 + i) > 0) ell(g, ox, y, 0.16, 0.16, col + '55'); ell(g, ox, y, 0.078, 0.078, col, '#0a2620', 0.014); ell(g, ox - 0.022, y + 0.028, 0.022, 0.022, '#fff'); }
    star(g, 0, 4.42, 0.34, '#ffe04d', '#a86a10', 0.035, 0);
    [[-1.15, '#ff3b57', 0.55], [0.95, '#4fe3d8', 0.45], [-0.45, '#c58cff', 0.38], [0.35, '#ffd34d', 0.5]].forEach(([px, col, s]) => { rbox(g, px - s / 2, 0, s, s * 0.85, 0.05, col, INK, 0.025); line(g, [[px, 0], [px, s * 0.85]], '#fff6ea', 0.07); [-1, 1].forEach(k => ell(g, px + k * 0.09, s * 0.85 + 0.07, 0.09, 0.055, '#fff6ea', INK, 0.018, k * 0.5)); }); }); lamp(x, c, [0.15, 4.45, 13.4], 1.2, '#ffe04d'); });
  add(8.2, () => streetLamp(x, c, -2.45, 8.2)); add(15.5, () => streetLamp(x, c, 2.3, 15.5)); add(27, () => streetLamp(x, c, -2.0, 27));
  add(12.1, () => { [[-10, -2.9], [2.9, 10]].forEach(([a, b]) => { for (let px = a; px <= b; px += 0.62) { gline(x, c, [[px, 0, 12.1], [px, 0.85, 12.1]], '#5a3a2c', 0.11); bb(x, c, px, 0.86, 12.08, g => ell(g, 0, 0, 0.09, 0.055, '#f4faff')); } [0.35, 0.68].forEach(y => gline(x, c, [[a, y, 12.11], [b, y, 12.11]], '#6e4a37', 0.075)); gline(x, c, [[a, 0.72, 12.1], [b, 0.72, 12.1]], '#f4faff', 0.03); }); });
  add(10.4, () => bb(x, c, -2.75, 0, 10.4, g => { g.beginPath(); g.arc(0, 0, 1.1, 0, Math.PI); g.closePath(); const gr = g.createLinearGradient(-1, 1, 1, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#a9c0ea'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#6f8fc0'; g.lineWidth = 0.05; g.stroke(); [0.34, 0.66, 0.93].forEach((y, r) => { const w = Math.sqrt(1.21 - y * y); line(g, [[-w, y], [w, y]], '#8fabd6', 0.03); for (let k = -w + 0.18 + (r % 2) * 0.18; k < w; k += 0.4) line(g, [[k, y - 0.32], [k, y]], '#8fabd6', 0.03); }); g.beginPath(); g.arc(0.22, 0, 0.42, 0, Math.PI); g.closePath(); const d = g.createRadialGradient(0.22, 0.05, 0.02, 0.22, 0.05, 0.42); d.addColorStop(0, '#ffcf73'); d.addColorStop(1, '#5a3050'); g.fillStyle = d; g.fill(); g.stroke(); }));
  add(8.1, () => { shadow(x, c, 2.35, 8.1, 0.55); bb(x, c, 2.35, 0, 8.1, g => { [[0.46, 0.48], [1.14, 0.35], [1.68, 0.26]].forEach(([y, r]) => { const gr = g.createRadialGradient(-r * 0.35, y + r * 0.35, r * 0.1, 0, y, r * 1.15); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#a6bde8'); ell(g, 0, y, r, r, gr, '#6f8fc0', 0.035); }); [1.05, 1.22].forEach(y => ell(g, 0, y, 0.035, 0.035, INK)); [-0.09, 0.09].forEach(ex => ell(g, ex, 1.74, 0.033, 0.04, INK)); path(g, [[0, 1.67], [0.34, 1.62], [0, 1.58]], '#ff8c1f', INK, 0.016); line(g, [[-0.1, 1.55], [0, 1.52], [0.1, 1.55]], INK, 0.025); line(g, [[-0.26, 1.46], [0, 1.39], [0.26, 1.46]], '#e8263f', 0.11); line(g, [[0.17, 1.42], [0.34, 1.12 + Math.sin(t * 3) * 0.03], [0.26, 0.92]], '#e8263f', 0.09); path(g, [[-0.21, 1.88], [0.21, 1.88], [0.17, 2.24], [-0.17, 2.24]], '#262633', INK, 0.022); line(g, [[-0.31, 1.89], [0.31, 1.89]], '#262633', 0.065); line(g, [[-0.19, 1.95], [0.19, 1.95]], '#ff3b57', 0.06); line(g, [[-0.31, 1.22], [-0.66, 1.46], [-0.8, 1.66 + Math.sin(t * 3) * 0.08]], '#4a2f22', 0.045); line(g, [[0.31, 1.22], [0.64, 1.38], [0.82, 1.42]], '#4a2f22', 0.045); }); });
  add(6.3, () => { shadow(x, c, -2.05, 6.3, 0.55); bb(x, c, -2.05, 0, 6.3, g => { line(g, [[-0.62, 0.08], [0.55, 0.08], [0.72, 0.3]], '#c2233c', 0.07); line(g, [[-0.62, 0.2], [0.52, 0.2]], '#8a5a3c', 0.09); [[-0.5, '#ff3b57', 0.42, 0.34], [-0.06, '#2fb8d8', 0.34, 0.46], [0.3, '#8a5cf0', 0.28, 0.26]].forEach(([px, col, w, h]) => { rbox(g, px, 0.24, w, h, 0.04, col, INK, 0.022); line(g, [[px + w / 2, 0.24], [px + w / 2, 0.24 + h]], '#ffe04d', 0.055); [-1, 1].forEach(k => ell(g, px + w / 2 + k * 0.07, 0.24 + h + 0.05, 0.07, 0.045, '#ffe04d', INK, 0.015, k * 0.5)); }); }); });
  items.sort((a, b) => b[0] - a[0]).forEach(i => i[1]());
  // sparkles in the snow
  for (let i = 0; i < 90; i++) { const px = (rnd(i + 40) - 0.5) * 11, pz = 3 + rnd(i + 41) * 14, v = Math.sin(t * 3 + i * 1.7); if (v < 0.72) continue; const p = proj(c, [px, 0.02, pz]), r = (v - 0.72) * 34; x.fillStyle = 'rgba(255,255,255,.95)'; x.fillRect(p[0] - r, p[1] - 1.2, r * 2, 2.4); x.fillRect(p[0] - 1.2, p[1] - r, 2.4, r * 2); }
  // falling snow in three layers
  [[70, 1.8, 42], [46, 3.0, 76], [22, 4.8, 122]].forEach(([n, r, v], L) => { x.fillStyle = `rgba(255,255,255,${0.55 + L * 0.18})`; for (let i = 0; i < n; i++) { const px = ((rnd(i + L * 100) * 1200 + Math.sin(t + i) * 24) % 1200) - 60, py = (rnd(i + L * 100 + 7) * H + t * v * (0.7 + rnd(i) * 0.6)) % H; x.beginPath(); x.arc(px, py, r * (0.6 + rnd(i + 3) * 0.7), 0, 7); x.fill(); } });
  RIM = '#bfeaff';
  LIGHT = { x: mx, y: my, col: [190, 225, 255], rays: 0.3, bloom: 0.14, top: '#2a44b8', bot: '#7a7ae0' };
}
function winterFront(x, t) {
  [[-70, 20, 1], [1150, 110, -1]].forEach(([px, py, s], k) => local(x, px, py, 150, g => { g.scale(s, 1);
    [[0.0, -0.35, 2.5], [0, -1.25, 1.5], [0, 0.45, 1.8]].forEach(([ox, oy, L], j) => { const sway = Math.sin(t * 1.3 + j + k) * 0.05, P = u => [ox + L * u, oy - 0.42 * u + sway * u];
      line(g, [P(0), P(1)], '#24160f', 0.075);
      for (let i = 1; i < 18; i++) { const [bx, by] = P(i / 18), n = 0.5 * (1 - i / 18) + 0.13; line(g, [[bx, by], [bx + n * 0.75, by - n * 0.85]], '#0f332e', 0.055); line(g, [[bx, by], [bx + n * 0.7, by + n * 0.5]], '#1d5a4a', 0.045); line(g, [[bx, by], [bx + n * 0.22, by - n * 1.05]], '#17473f', 0.045); }
      for (let i = 0; i < 14; i++) { const [bx, by] = P(i / 14.5), m = 0.15 - 0.006 * i + rnd(i + j * 11 + k) * 0.05; ell(g, bx, by + 0.07, m * 1.35, m * 0.8, '#eef6ff', null, 0, -0.16); ell(g, bx + 0.03, by + 0.01, m * 1.1, m * 0.45, '#b9d0f4', null, 0, -0.16); ell(g, bx - 0.02, by + 0.09, m, m * 0.55, '#fbfdff', null, 0, -0.16); }
      for (let i = 1; i < 6; i++) { const [bx, by] = P(i / 6.4); path(g, [[bx - 0.045, by - 0.03], [bx + 0.045, by - 0.03], [bx, by - 0.24 - rnd(i + j * 7) * 0.24]], 'rgba(200,230,255,.85)', null, 0); }
    });
  }));
  [[0, 1], [1080, -1]].forEach(([px, s], k) => local(x, px, 1920, 200, g => { g.scale(s, 1); const gr = g.createLinearGradient(0, 1.4, 0, 0); gr.addColorStop(0, '#f8fbff'); gr.addColorStop(1, '#8ea6d6'); g.beginPath(); g.moveTo(-0.2, 0); g.lineTo(-0.2, 1.15); g.quadraticCurveTo(0.4, 1.4, 0.72, 0.85); g.quadraticCurveTo(1.15, 0.85, 1.35, 0.42); g.quadraticCurveTo(1.6, 0.3, 1.9, 0); g.closePath(); g.fillStyle = gr; g.fill(); line(g, [[-0.2, 1.15], [0.35, 1.33], [0.72, 0.85]], '#ffffff', 0.035); [[0.25, 0.9], [0.55, 0.55], [1.0, 0.45], [0.12, 0.4]].forEach(([a, b], i) => { const v = Math.abs(Math.sin(t * 3 + i * 2 + k)); line(g, [[a - 0.06 * v, b], [a + 0.06 * v, b]], '#fff', 0.014); line(g, [[a, b - 0.06 * v], [a, b + 0.06 * v]], '#fff', 0.014); }); }));
  for (let i = 0; i < 18; i++) { const px = ((rnd(i + 330) * 1200 + Math.sin(t * 0.9 + i) * 60) % 1200) - 60, py = (rnd(i + 331) * H + t * (150 + rnd(i) * 120)) % H, r = 11 + rnd(i + 332) * 20, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
}

// ---------- 5. amusement park at night ----------
function fireworks(x, c, t, amt = 1) {
  const { hz } = horizonOf(c);
  x.save(); x.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const per = 1.35, u = t + i * 0.47, ph = (u % per) / per, n = Math.floor(u / per);
    const fx = 110 + rnd(n * 7 + i) * 860, fy = hz - 620 - rnd(n * 13 + i) * 360, col = ['#ffe04d', '#4fe3d8', '#ff5c9d', '#b48cff'][(n + i) % 4];
    if (ph > 0.82) { const k = (ph - 0.82) / 0.18, ny = hz - 620 - rnd((n + 1) * 13 + i) * 360, nx = 110 + rnd((n + 1) * 7 + i) * 860, ry = lerp(hz - 120, ny, easeOut(k)); x.globalAlpha = amt * 0.8; x.strokeStyle = '#ffe9b0'; x.lineWidth = 5; x.beginPath(); x.moveTo(nx, ry + 70 * (1 - k) + 12); x.lineTo(nx, ry); x.stroke(); }
    const r = easeOut(ph) * (120 + rnd(n + i * 3) * 130), fade = clamp(1.3 - ph * 1.45) * amt; if (fade <= 0) continue;
    x.globalAlpha = fade; glow(x, fx, fy, r + 60, col); x.strokeStyle = col;
    for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2 + n, rr = r * (0.9 + rnd(k + n) * 0.2), ex = fx + Math.cos(a) * rr, ey = fy + Math.sin(a) * rr + ph * ph * 75; x.lineWidth = 6; x.beginPath(); x.moveTo(fx + Math.cos(a) * rr * 0.6, fy + Math.sin(a) * rr * 0.6 + ph * ph * 40); x.lineTo(ex, ey); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex, ey, 3.5 + 3 * Math.abs(Math.sin(t * 22 + k)), 0, 7); x.fill(); }
    x.fillStyle = col; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 - n; x.beginPath(); x.arc(fx + Math.cos(a) * r * 0.42, fy + Math.sin(a) * r * 0.42 + ph * ph * 55, 4.5, 0, 7); x.fill(); }
  }
  x.restore();
}
function rider(g, px, py, col) { // small stick rider with both arms up (local, y up)
  line(g, [[px - 0.12, py + 0.1], [px - 0.36, py + 0.6]], '#ffe3c4', 0.08); line(g, [[px + 0.12, py + 0.1], [px + 0.36, py + 0.6]], '#ffe3c4', 0.08);
  rbox(g, px - 0.17, py - 0.16, 0.34, 0.36, 0.1, col, INK, 0.04); ell(g, px, py + 0.38, 0.2, 0.2, '#ffe3c4', INK, 0.045);
}
const FAIRC = ['#ffe04d', '#ff5c9d', '#4fe3d8', '#b48cff'];
function dot(x, c, p, r, col, halo = 0) { const v = toCam(c, p); if (v[2] < 1) return; const s = scr(c, v), k = c.f / v[2]; if (halo) glow(x, s[0], s[1], Math.min(160, halo * k), col); x.fillStyle = col; x.beginPath(); x.arc(s[0], s[1], Math.max(1.5, r * k), 0, 7); x.fill(); }
function coaster(x, c, t) {
  const Z = 54, pt = u => [-32 + u * 64, 5.8 + Math.sin(u * 12.5) * 2.5 + Math.sin(u * 5) * 2.7, Z], pts = Array.from({ length: 97 }, (_, i) => pt(i / 96));
  for (let i = 0; i < 96; i += 4) { const a = pts[i], b = pts[i + 4]; gline(x, c, [[a[0], 0, Z + 0.4], [a[0], a[1], Z + 0.4]], '#4c2a74', 0.17); for (let y = 0; y < Math.min(a[1], b[1]) - 1.8; y += 2) { gline(x, c, [[a[0], y, Z + 0.5], [b[0], y + 2, Z + 0.5]], '#3a1f5e', 0.07); gline(x, c, [[b[0], y, Z + 0.5], [a[0], y + 2, Z + 0.5]], '#3a1f5e', 0.07); } }
  for (let i = 0; i <= 96; i++) gline(x, c, [pts[i], [pts[i][0], pts[i][1] - 0.6, Z]], '#92285c', 0.07);
  gline(x, c, pts, '#ff5c9d', 0.22); gline(x, c, pts.map(p => [p[0], p[1] - 0.6, p[2]]), '#c2346e', 0.15);
  for (let i = 0; i <= 96; i += 3) dot(x, c, [pts[i][0], pts[i][1] + 0.25, Z - 0.2], 0.11, (i / 3 + Math.floor(t * 6)) % 3 ? '#ffd873' : '#ffffff', 0.5);
  for (let k = 0; k < 6; k++) { const u = (((t * 0.15 - k * 0.026) % 1) + 1) % 1, p = pt(u), q = pt(u + 0.005); billboard(x, c, [p[0], p[1], Z - 0.3], g => { g.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); rider(g, -0.38, 0.82, '#4fe3d8'); rider(g, 0.38, 0.82, '#ffd34d'); rbox(g, -0.84, 0.05, 1.68, 0.84, 0.26, k ? '#4fc8ff' : '#ffd34d', INK, 0.09); line(g, [[-0.64, 0.52], [0.64, 0.52]], '#fff', 0.1); [-0.5, 0.5].forEach(w => ell(g, w, 0.05, 0.17, 0.17, INK)); }); }
}
function bigWheel(x, c, t, cx, cy, z, R) {
  const spin = t * 0.28, P = (a, r, dz = 0) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z + dz];
  [-1, 1].forEach(s => { gline(x, c, [[cx + s * R * 0.3, 0, z + 1.2], [cx, cy, z + 0.6]], '#4a3278', 0.3); gline(x, c, [[cx + s * R * 0.48, 0, z + 0.4], [cx, cy, z + 0.3]], '#7250ac', 0.44); });
  [0.25, 0.5].forEach(u => gline(x, c, [[cx - R * 0.48 * (1 - u), cy * u, z + 0.35], [cx + R * 0.48 * (1 - u), cy * u, z + 0.35]], '#6b4aa0', 0.18));
  const ring = (r, col, w) => gline(x, c, Array.from({ length: 49 }, (_, i) => P(i / 48 * 6.2832, r)), col, w);
  ring(R, '#9ff0e4', 0.2); ring(R * 0.9, '#7fc8c0', 0.08); ring(R * 0.62, '#c7a6ff', 0.11); ring(R * 0.34, '#ff9ad0', 0.09);
  for (let i = 0; i < 14; i++) { const a = spin + i / 14 * 6.2832; gline(x, c, [P(a - 0.45, R * 0.12), P(a, R)], '#a57ad0', 0.07); gline(x, c, [P(a + 0.45, R * 0.12), P(a, R)], '#a57ad0', 0.07); gline(x, c, [P(a, R * 0.62), P(a + 6.2832 / 14, R * 0.9)], 'rgba(185,139,224,.75)', 0.045); gline(x, c, [P(a, R * 0.9), P(a + 6.2832 / 14, R * 0.62)], 'rgba(185,139,224,.75)', 0.045); }
  for (let i = 0; i < 56; i++) { const a = spin + i / 56 * 6.2832, col = FAIRC[Math.floor(i / 7 + t * 1.6) % 4], on = (i + Math.floor(t * 9)) % 4; dot(x, c, P(a, R, -0.1), 0.12, on < 2 ? '#ffffff' : col, on === 0 ? 0.75 : 0); }
  for (let i = 0; i < 42; i++) { const a = -spin * 1.6 + i / 42 * 6.2832; dot(x, c, P(a, R * 0.62, -0.1), 0.09, FAIRC[(i + Math.floor(t * 4)) % 4], i % 6 === 0 ? 0.5 : 0); }
  for (let i = 0; i < 14; i++) { const a = spin + i / 14 * 6.2832, p = P(a, R, -0.25), col = ['#ff5c8a', '#ffd34d', '#4fe3d8', '#9fd0ff', '#b48cff'][i % 5];
    billboard(x, c, [p[0], p[1] - 0.15, p[2]], g => { line(g, [[0, 0.15], [0, -0.42]], '#2b2338', 0.11); rbox(g, -0.74, -1.42, 1.48, 1.0, 0.36, col, INK, 0.09); g.fillStyle = '#231846'; g.fillRect(-0.55, -1.05, 1.1, 0.46); [-0.25, 0.25].forEach(d => ell(g, d, -0.86, 0.17, 0.17, '#ffe3c4', INK, 0.035)); line(g, [[-0.6, -1.22], [0.6, -1.22]], 'rgba(255,255,255,.7)', 0.07); path(g, [[-0.86, -0.46], [0.86, -0.46], [0, -0.08]], '#fff6ea', INK, 0.07); }); }
  billboard(x, c, [cx, cy, z - 0.4], g => { ell(g, 0, 0, R * 0.15, R * 0.15, '#2a1250', '#ffe04d', 0.14); star(g, 0, 0, R * 0.115, '#ffe04d', INK, 0.08, spin); ell(g, 0, 0, R * 0.03, R * 0.03, '#ff5c9d', INK, 0.05); });
}
function dropTower(x, c, t, px, z, h) {
  [-1, 1].forEach(s => gline(x, c, [[px + s * 0.6, 0, z], [px + s * 0.38, h, z]], '#7250ac', 0.22));
  for (let y = 0; y < h - 1.2; y += 1.2) { gline(x, c, [[px - 0.52, y, z], [px + 0.5, y + 1.2, z]], '#4a3278', 0.09); gline(x, c, [[px + 0.52, y, z], [px - 0.5, y + 1.2, z]], '#4a3278', 0.09); }
  for (let y = 1.2; y < h; y += 1.5) dot(x, c, [px, y, z - 0.2], 0.13, (Math.round(y / 1.5) + Math.floor(t * 5)) % 2 ? '#ff5c9d' : '#4fe3d8', 0.6);
  const u = (t * 0.2 + 0.3) % 1, y = u < 0.6 ? lerp(2.4, h - 1.8, ease(u / 0.6)) : u < 0.72 ? h - 1.8 : lerp(h - 1.8, 2.4, Math.pow((u - 0.72) / 0.28, 2));
  billboard(x, c, [px, y, z - 0.4], g => { [-1.15, -0.45, 0.45, 1.15].forEach((d, i) => rider(g, d, 0.45, ['#ff5c8a', '#4fe3d8', '#ffd34d', '#9fd0ff'][i])); rbox(g, -1.55, -0.2, 3.1, 0.62, 0.25, '#ffd34d', INK, 0.1); for (let k = 0; k < 7; k++) ell(g, -1.2 + k * 0.4, 0.1, 0.09, 0.09, (k + Math.floor(t * 7)) % 2 ? '#fff' : '#c2235e'); });
  billboard(x, c, [px, h, z], g => { ell(g, 0, 0.5, 0.55, 0.55, '#ff5c9d', INK, 0.1); star(g, 0, 0.5, 0.34, '#fff0a0', null, 0, t); });
}
function swings(x, c, t, px, z) {
  const spin = t * 1.05, top = 5.0;
  pool(x, c, px, z, 2.6, '255,110,180', 0.3);
  gline(x, c, [[px, 0, z], [px, top, z]], '#8a5ab8', 0.42);
  Array.from({ length: 9 }, (_, i) => { const a = spin + i / 9 * 6.2832; return { i, hook: [px + Math.cos(a) * 1.7, top - 0.15, z + Math.sin(a) * 1.7], seat: [px + Math.cos(a) * 2.5, 2.35, z + Math.sin(a) * 2.5] }; }).sort((p, q) => q.seat[2] - p.seat[2]).forEach(s => { gline(x, c, [s.hook, [s.seat[0] - 0.22, s.seat[1], s.seat[2]]], '#d9d0ee', 0.035); gline(x, c, [s.hook, [s.seat[0] + 0.22, s.seat[1], s.seat[2]]], '#d9d0ee', 0.035); billboard(x, c, s.seat, g => { rider(g, 0, 0.12, FAIRC[s.i % 4]); line(g, [[-0.3, -0.07], [0.3, -0.07]], INK, 0.11); line(g, [[-0.1, -0.1], [-0.2, -0.56]], INK, 0.08); line(g, [[0.1, -0.1], [0.22, -0.56]], INK, 0.08); }); });
  billboard(x, c, [px, top, z - 0.1], g => { for (let k = 0; k < 8; k++) path(g, [[-2.0 + k * 0.5, 0], [-1.5 + k * 0.5, 0], [0, 1.3]], k % 2 ? '#fff1e2' : '#ff3b6b', INK, 0.045); rbox(g, -2.08, -0.3, 4.16, 0.34, 0.14, '#2a1250', INK, 0.05); for (let k = 0; k < 11; k++) ell(g, -1.85 + k * 0.37, -0.13, 0.09, 0.09, (k + Math.floor(t * 8)) % 3 ? '#ffe04d' : '#ffffff'); line(g, [[0, 1.3], [0, 1.95]], '#2b2338', 0.08); path(g, [[0, 1.95], [0.85, 1.72 + Math.sin(t * 6) * 0.1], [0, 1.48]], '#4fe3d8', INK, 0.04); });
}
function tent(x, c, t, px, pz, col) {
  pool(x, c, px, pz - 1, 2.6, '255,190,120', 0.35);
  bb(x, c, px, 0, pz, g => { const n = 10, B = k => -2.3 + k * 4.6 / n;
    for (let k = 0; k < n; k++) { path(g, [[B(k) * 0.92, 0], [B(k + 1) * 0.92, 0], [B(k + 1), 2.3], [B(k), 2.3]], k % 2 ? '#fff1e2' : col, INK, 0.035); path(g, [[B(k) * 1.14, 2.3], [B(k + 1) * 1.14, 2.3], [0, 4.5]], k % 2 ? col : '#fff1e2', INK, 0.035); }
    path(g, [[-2.3, 0], [-0.9, 0], [-1.3, 2.3], [-2.3, 2.3]], 'rgba(30,5,45,.34)', null, 0); path(g, [[-2.6, 2.3], [-0.6, 2.3], [0, 4.5]], 'rgba(30,5,45,.3)', null, 0);
    for (let k = 0; k < n; k++) ell(g, B(k) * 1.02 + 2.3 / n, 2.25, 0.25, 0.19, col, INK, 0.035);
    for (let k = 0; k <= n; k++) ell(g, B(k) * 1.14, 2.34, 0.07, 0.07, (k + Math.floor(t * 4)) % 2 ? '#fff6c0' : '#c99a30');
    g.beginPath(); g.moveTo(-0.72, 0); g.lineTo(-0.72, 1.1); g.quadraticCurveTo(0, 2.3, 0.72, 1.1); g.lineTo(0.72, 0); g.closePath(); const d = g.createLinearGradient(0, 1.8, 0, 0); d.addColorStop(0, '#2a1040'); d.addColorStop(1, '#ffb45a'); g.fillStyle = d; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.05; g.stroke();
    line(g, [[0, 4.5], [0, 5.35]], '#2b2338', 0.08); path(g, [[0, 5.35], [0.9, 5.12 + Math.sin(t * 6 + px) * 0.12], [0, 4.88]], '#ffd34d', INK, 0.04); });
}
function booth(x, c, t, px, pz, word, col) {
  pool(x, c, px, pz - 0.6, 2.0, '255,200,130', 0.5);
  box(x, c, px - 1.2, px + 1.2, 0, 1.05, pz, pz + 0.9, col, mixHex(col, '#1a0a30', 0.4), '#ffe9c4');
  for (let k = 0; k < 8; k++) face3(x, c, px - 1.2 + k * 0.3, px - 1.2 + k * 0.3 + 0.15, 0.06, 0.82, pz - 0.01, 'rgba(255,255,255,.22)');
  face3(x, c, px - 1.2, px + 1.2, 0.86, 1.0, pz - 0.02, '#ffd34d', INK, 0.02);
  face3(x, c, px - 1.1, px + 1.1, 1.05, 2.6, pz + 0.85, 'rgba(255,190,110,.55)');
  [-1.16, 1.16].forEach(dx => gline(x, c, [[px + dx, 1.05, pz + 0.05], [px + dx, 2.66, pz + 0.05]], '#e8d8f0', 0.09));
  for (let k = 0; k < 6; k++) { const a = px - 1.38 + k * 0.46, b = a + 0.46; poly(x, c, [[a, 2.6, pz - 0.3], [b, 2.6, pz - 0.3], [b, 2.98, pz + 0.3], [a, 2.98, pz + 0.3]], k % 2 ? '#fff6ea' : col, INK, 0.022); bb(x, c, a + 0.23, 2.6, pz - 0.31, g => ell(g, 0, 0, 0.23, 0.11, k % 2 ? '#fff6ea' : col, INK, 0.02)); }
  for (let k = 0; k < 7; k++) dot(x, c, [px - 1.2 + k * 0.4, 2.44, pz - 0.32], 0.05, (k + Math.floor(t * 5)) % 2 ? '#fff6c0' : '#ffd34d', 0.22);
  bb(x, c, px, 3.34, pz, g => { rbox(g, -1.1, -0.34, 2.2, 0.68, 0.2, '#1d1038', '#ffe04d', 0.07); label(g, word, 0, 0, Math.min(40, 260 / word.length), '#fff6b0', '#c2235e'); for (let k = 0; k < 12; k++) ell(g, -1.0 + k * 0.182, 0.34, 0.035, 0.035, (k + Math.floor(t * 8)) % 3 ? '#8a6a20' : '#fff0a0'); });
  if (word === 'POPCORN') bb(x, c, px, 1.05, pz - 0.05, g => { rbox(g, -0.82, 0, 1.0, 0.16, 0.05, '#c2233c', INK, 0.02); for (let i = 0; i < 44; i++) { const u = rnd(i) - 0.5; ell(g, -0.32 + u * 0.95, 0.18 + rnd(i + 4) * 0.55 * (1 - Math.abs(u) * 1.7), 0.085, 0.072, i % 3 ? '#ffe9a0' : '#fff7d0', '#b8862a', 0.012); }
    [0.45, 0.8].forEach((bx, i) => { path(g, [[bx - 0.14, 0], [bx + 0.14, 0], [bx + 0.19, 0.46], [bx - 0.19, 0.46]], '#fff6ea', INK, 0.02); [-0.09, 0.04].forEach(s => path(g, [[bx + s, 0.02], [bx + s + 0.06, 0.02], [bx + s * 1.3 + 0.075, 0.44], [bx + s * 1.3, 0.44]], '#e8263f', null, 0)); for (let k = 0; k < 6; k++) ell(g, bx - 0.14 + k * 0.056, 0.5 + rnd(k + i) * 0.1, 0.07, 0.06, '#ffeeb0', '#b8862a', 0.01); }); });
  else bb(x, c, px, 1.05, pz - 0.05, g => { [[-0.76, '#b48cff'], [0, '#ffb02e'], [0.76, '#4fe3d8']].forEach(([dx, c2], i) => { const b = Math.sin(t * 2.6 + i * 2) * 0.03; ell(g, dx, 0.27 + b, 0.24, 0.27, c2, INK, 0.028); [-0.21, 0.21].forEach(e => ell(g, dx + e, 0.26 + b, 0.08, 0.14, c2, INK, 0.022)); [-0.14, 0.14].forEach(e => ell(g, dx + e, 0.88 + b, 0.085, 0.085, c2, INK, 0.022)); ell(g, dx, 0.67 + b, 0.21, 0.2, c2, INK, 0.028); ell(g, dx, 0.62 + b, 0.09, 0.07, '#fff1e2'); [-0.075, 0.075].forEach(e => ell(g, dx + e, 0.72 + b, 0.024, 0.03, INK)); ell(g, dx, 0.645 + b, 0.03, 0.022, INK); });
    [-1.0, -0.5, 0.0, 0.5, 1.0].forEach((dx, i) => star(g, dx, 1.34, 0.12, FAIRC[i % 4], INK, 0.018, Math.sin(t * 2 + i) * 0.4)); });
}
// o: {sign: 'SUB FAIR'}
function funfair3d(x, c, t = 0, o = {}) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#08051e', '#241052', '#64207e', '#c43c86', '#ff8a7c'], 1150); stars(x, c, hz, t, 120); fireworks(x, c, t, 1);
  [[120, 430, 58], [720, 560, 74], [980, 300, 44]].forEach(([px, up, s], i) => cloud(x, ((px + t * (6 + i * 3) + 300) % 1700) - 300, hz - up, s, 'rgba(160,80,190,.42)', 'rgba(105,45,145,.45)', 'rgba(255,110,150,.35)'));
  for (let i = 0; i < 24; i++) { const px = vx - 620 + i * 54 + rnd(i) * 22, w = 38 + rnd(i + 2) * 34, h = 50 + rnd(i + 3) * 150; x.fillStyle = '#35125a'; x.fillRect(px, hz - h, w, h); x.fillStyle = 'rgba(255,210,120,.75)'; for (let wy = hz - h + 10; wy < hz - 8; wy += 17) for (let wx = px + 7; wx < px + w - 8; wx += 13) if (rnd(wx * 3 + wy) > 0.62) x.fillRect(wx, wy, 5, 7); }
  coaster(x, c, t);
  dropTower(x, c, t, 8.6, 36, 17);
  bigWheel(x, c, t, -5.4, 9.8, 32, 8.2);
  // wet cobbled ground
  ground(x, c, -200, 200, -20, 200, ['#702c7c', '#331c54', '#120b28']);
  for (let row = 0, pz = 2.2; pz < 34; row++, pz += 0.78) { const half = 0.47 * pz + 1.2; for (let px = -Math.ceil(half) + (row % 2) * 0.45; px < half; px += 0.9) quad(x, c, px + 0.04, px + 0.84, pz, pz + 0.7, rnd(row * 31 + px * 7) > 0.5 ? 'rgba(255,170,225,.085)' : 'rgba(255,170,225,.04)', 0.004); }
  [[-5.4, 9.8, 32, '255,224,90'], [-7.6, 7, 32, '255,92,157'], [-3, 8, 32, '79,227,216'], [8.6, 9, 36, '255,92,157']].forEach(([px, py, pz, rgb], i) => streak(x, c, px, py, pz, rgb, 0.36 + 0.08 * Math.sin(t * 3 + i), 1.1));
  tent(x, c, t, -7.6, 24, '#ff3b6b'); tent(x, c, t, 2.6, 27, '#2fb8d8'); tent(x, c, t, -3.0, 25, '#9a5cf0');
  // entrance arch with the name of the park
  { const z = 16.5, sign = o.sign || 'SUB FAIR', arc = Array.from({ length: 25 }, (_, i) => [-4.9 + i / 24 * 9.8, 4.0 + Math.sin(i / 24 * Math.PI) * 1.5, z]);
    [-4.9, 4.9].forEach(px => { gline(x, c, [[px, 0, z], [px, 4.05, z]], '#40206e', 0.38); for (let y = 0.4, i = 0; y < 4.1; y += 0.52, i++) dot(x, c, [px, y, z - 0.25], 0.085, (i + Math.floor(t * 6)) % 2 ? '#ffe04d' : '#ff5c9d', 0.3); });
    gline(x, c, arc, '#40206e', 0.52); gline(x, c, arc, '#ffd34d', 0.09); arc.forEach((p, i) => { if (i % 2) dot(x, c, [p[0], p[1] + 0.02, z - 0.3], 0.09, (i + Math.floor(t * 8)) % 6 ? '#fff0a0' : '#ff5c9d', 0.32); });
    bb(x, c, 0, 5.95, z - 0.35, g => { rbox(g, -2.25, -0.62, 4.5, 1.24, 0.4, '#1b0d38', '#ff5c9d', 0.13); rbox(g, -2.02, -0.44, 4.04, 0.88, 0.26, null, '#4fe3d8', 0.035); label(g, sign, 0, 0, Math.min(72, 520 / sign.length), '#fff6b0', '#c2235e'); [-2.55, 2.55].forEach((px, i) => star(g, px, 0, 0.34, '#ffe04d', INK, 0.05, t * (i ? -1 : 1))); }); }
  swings(x, c, t, 5.4, 19);
  booth(x, c, t, -3.0, 10.6, 'POPCORN', '#e8324a'); booth(x, c, t, 3.1, 11.4, 'PRIZES', '#2e74de');
  // string lights and balloons
  [[-6.6, 8.4], [6.6, 8.4]].forEach(([px, pz]) => gline(x, c, [[px, 0, pz], [px, 4.3, pz]], '#2b2338', 0.11));
  bulbs(x, c, [-6.6, 4.3, 8.4], [0, 5.1, 14], t, 0.8, 18); bulbs(x, c, [0, 5.1, 14], [6.6, 4.3, 8.4], t + 2, 0.8, 18);
  [['#ff3b57', -0.34, 0.0], ['#ffd34d', 0.12, 0.36], ['#4fe3d8', 0.52, -0.06], ['#b48cff', 0.06, -0.24], ['#ff9ad0', -0.2, 0.42]].forEach(([col, dx, dy], i) => bb(x, c, 2.55 + dx, 1.8 + dy + Math.sin(t * 2 + i) * 0.07, 7.6 + i * 0.05, g => { line(g, [[0, -0.3], [-dx * 0.55, -1.1], [0.05 - dx, -2.0 - dy]], 'rgba(255,255,255,.65)', 0.013); ell(g, 0, 0, 0.26, 0.32, col, INK, 0.028); path(g, [[0, -0.31], [-0.06, -0.39], [0.06, -0.39]], col, null, 0); ell(g, -0.09, 0.11, 0.055, 0.09, 'rgba(255,255,255,.7)', null, 0, 0.3); }));
  // confetti
  for (let i = 0; i < 70; i++) { const px = ((rnd(i + 60) * 1200 + Math.sin(t * 1.7 + i) * 40) % 1200) - 60, py = (rnd(i + 61) * H + t * (90 + rnd(i) * 110)) % H; x.save(); x.translate(px, py); x.rotate(t * 3 + i); x.fillStyle = FAIRC[i % 4]; x.fillRect(-7, -3, 14, 6 * Math.abs(Math.sin(t * 5 + i)) + 1); x.restore(); }
  RIM = '#ff8fd0';
  const sun = proj(c, [-5.4, 9.8, 32]);
  LIGHT = { x: sun[0], y: sun[1], col: [255, 150, 215], rays: 0.14, bloom: 0.34, top: '#2a1f9a', bot: '#ff4f86' };
}
function funfairFront(x, t) {
  // bunting and bulbs across the top
  [[30, 85, 0], [-55, 60, 2]].forEach(([y0, sag, ph]) => { const at2 = u => [-20 + u * 1120, y0 + Math.sin(u * Math.PI) * sag]; x.strokeStyle = '#0c0618'; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 30; i++) { const [px, py] = at2(i / 30); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
    for (let i = 0; i < 14; i++) { const [ax, ay] = at2((i + 0.1) / 14), [bx, by] = at2((i + 0.75) / 14), col = FAIRC[(i + ph) % 4]; x.fillStyle = col; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo((ax + bx) / 2 + Math.sin(t * 3 + i) * 8, (ay + by) / 2 + 74); x.closePath(); x.fill(); x.fillStyle = 'rgba(20,6,40,.28)'; x.beginPath(); x.moveTo((ax + bx) / 2, (ay + by) / 2); x.lineTo(bx, by); x.lineTo((ax + bx) / 2 + Math.sin(t * 3 + i) * 8, (ay + by) / 2 + 74); x.closePath(); x.fill(); } });
  // silhouettes of visitors close to the camera
  [[20, 1925, 1.0, 1], [215, 1975, 0.8, 0], [1062, 1915, 1.05, 1], [868, 1985, 0.78, 0]].forEach(([px, py, s, arm], i) => local(x, px, py, 150 * s, g => { const bob = Math.sin(t * 5 + i * 2) * 0.05, dark = '#140820', sx = px < 540 ? 1 : -1;
    if (arm) line(g, [[sx * 0.4, 0.45], [sx * 0.95, 1.1 + bob], [sx * 0.8, 1.85 + bob * 2]], dark, 0.2); if (arm) { line(g, [[sx * 0.8, 1.85 + bob * 2], [sx * 0.78, 2.45 + bob * 2]], '#4fe3d8', 0.06); glow(g, sx * 0.77, 2.5 + bob * 2, 0.3, '#4fe3d8'); }
    rbox(g, -0.72, -0.7, 1.44, 1.3, 0.55, dark); ell(g, 0, 0.98 + bob, 0.56, 0.6, dark); g.strokeStyle = '#ff7ab8'; g.lineWidth = 0.05; g.beginPath(); g.arc(0, 0.98 + bob, 0.55, 0.5, 2.4); g.stroke(); line(g, [[-0.6, 0.5], [-0.2, 0.6], [0.45, 0.55]], 'rgba(255,122,184,.6)', 0.035); }));
}

// ---------- 6. Dave's bedroom studio ----------
// o: {sign: 'DAVE TV', count: 2}  count = the REAL subscriber number of that day, never a guess.
function studioWindow(x, c, t, z) {
  const x0 = -3.12, x1 = -1.18, y0 = 2.3, y1 = 4.85;
  const p0 = proj(c, [x0, y1, z]), p1 = proj(c, [x1, y0, z]), w = p1[0] - p0[0], h = p1[1] - p0[1];
  lamp(x, c, [(x0 + x1) / 2, 3.6, z - 0.1], 2.0, '#ff8a5a');
  x.save(); x.beginPath(); x.rect(p0[0], p0[1], w, h); x.clip();
  const g = x.createLinearGradient(0, p0[1], 0, p1[1]); ['#3b2a8c', '#a9408e', '#ff7a5c', '#ffd07a'].forEach((col, i) => g.addColorStop(i / 3, col)); x.fillStyle = g; x.fillRect(p0[0], p0[1], w, h);
  const sx = p0[0] + w * 0.62, sy = p0[1] + h * 0.5; glow(x, sx, sy, w * 0.55, '#ffe9a0'); x.fillStyle = '#fff6cc'; x.beginPath(); x.arc(sx, sy, w * 0.15, 0, 7); x.fill();
  [0.62, 0.71, 0.8].forEach((u, i) => { x.fillStyle = `rgba(255,130,110,${0.55 - i * 0.1})`; x.fillRect(p0[0], p0[1] + h * u - h * 0.2, w, 2 + i); });
  [[0.1, 0.17, 0.13], [0.55, 0.3, 0.09]].forEach(([u, v, s], i) => cloud(x, p0[0] + ((u * w + t * (6 + i * 4)) % (w * 1.4)) - w * 0.1, p0[1] + h * v, w * s, 'rgba(255,190,180,.8)', 'rgba(200,100,160,.75)', 'rgba(140,60,140,.6)'));
  [[0.0, 0.3], [0.13, 0.46], [0.29, 0.24], [0.42, 0.38], [0.55, 0.19], [0.68, 0.33], [0.82, 0.5], [0.93, 0.28]].forEach(([u, v], i) => { const bx = p0[0] + u * w, bh = v * h; x.fillStyle = i % 2 ? '#2c1650' : '#3a1d62'; x.fillRect(bx, p1[1] - bh, w * 0.14, bh); x.fillStyle = '#ffd873'; for (let wy = p1[1] - bh + 7; wy < p1[1] - 6; wy += 13) for (let wx = bx + 5; wx < bx + w * 0.12; wx += 10) if (rnd(wx * 7 + wy + i) > 0.55) x.fillRect(wx, wy, 4, 6); });
  x.strokeStyle = '#1a0c30'; x.lineCap = 'round'; [[0.14, 0.5], [0.9, 0.6]].forEach(([u, v], i) => { const bx = p0[0] + u * w, ty = p0[1] + h * v; x.lineWidth = 6; x.beginPath(); x.moveTo(bx, p1[1]); x.quadraticCurveTo(bx + (i ? -10 : 10), (p1[1] + ty) / 2, bx + (i ? -6 : 8), ty); x.stroke(); x.lineWidth = 4; for (let k = 0; k < 7; k++) { const a = -Math.PI + k / 6 * Math.PI, ex = bx + (i ? -6 : 8), sw = Math.sin(t * 1.5 + k) * 2; x.beginPath(); x.moveTo(ex, ty); x.quadraticCurveTo(ex + Math.cos(a) * 26, ty + Math.sin(a) * 30 - 6, ex + Math.cos(a) * 44 + sw, ty + Math.sin(a) * 22 + 12); x.stroke(); } });
  x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(p0[0] + w * 0.08, p0[1]); x.lineTo(p0[0] + w * 0.32, p0[1]); x.lineTo(p0[0] + w * 0.05, p1[1]); x.lineTo(p0[0], p1[1]); x.lineTo(p0[0], p0[1] + h * 0.3); x.fill();
  x.restore();
  gline(x, c, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]], '#fbe3d2', 0.14);
  gline(x, c, [[(x0 + x1) / 2, y0, z], [(x0 + x1) / 2, y1, z]], '#fbe3d2', 0.075); gline(x, c, [[x0, 3.85, z], [x1, 3.85, z]], '#fbe3d2', 0.075);
  box(x, c, x0 - 0.12, x1 + 0.12, y0 - 0.14, y0, z - 0.25, z, '#f0d2bc', '#c9a690', '#fff1e4');
  [[x0 - 0.04, -1], [x1 + 0.04, 1]].forEach(([cx, s]) => bb(x, c, cx, 2.0, z - 0.3, g => { const sw = Math.sin(t * 1.1 + s) * 0.03; for (let k = 0; k < 4; k++) { const a = s * (k * 0.11 - 0.1); path(g, [[a, 3.05], [a + s * 0.14, 3.05], [a + s * (0.2 + (k > 1 ? 0.05 : 0)) + sw, 1.2], [a + s * 0.16 + sw, 0.0], [a - s * 0.02 + sw, 0.0], [a + s * 0.03, 1.2]], k % 2 ? '#c4386a' : '#e0507e', null, 0); } rbox(g, s > 0 ? -0.14 : -0.34, 1.12, 0.48, 0.13, 0.05, '#ffd34d', INK, 0.02); }));
  gline(x, c, [[x0 - 0.5, 5.1, z - 0.32], [x1 + 0.5, 5.1, z - 0.32]], '#e9b36c', 0.07);
}
function hexPanels(x, c, t, z) {
  const R = 0.36, cols = ['#ff4f86', '#4fe3d8', '#8a5cf0', '#ffb02e'];
  [[-0.62, 6.35], [0.0, 6.7], [0.62, 6.35], [1.24, 6.7], [-0.62, 4.55], [1.24, 4.55], [-0.0, 4.2], [-1.24, 6.7]].forEach(([px, py], i) => { const a = 0.5 + 0.5 * Math.sin(t * 1.8 + i * 1.3), col = cols[i % 4]; const pts = r => Array.from({ length: 6 }, (_, k) => [px + Math.cos(k * 1.0472 + 0.5236) * r, py + Math.sin(k * 1.0472 + 0.5236) * r, z - 0.03]);
    lamp(x, c, [px, py, z - 0.05], 0.55 + a * 0.25, col); poly(x, c, pts(R), '#1c1238', INK, 0.03); poly(x, c, pts(R * 0.78), mixHex('#2a1a4c', col, 0.35 + a * 0.55)); });
}
function shelfThings(x, c, t, z) {
  const zz = z - 0.28;
  [4.35, 5.55].forEach(y => { box(x, c, 1.55, 3.32, y - 0.1, y, z - 0.42, z, '#e9b36c', '#c98f4e', '#ffd28e'); gline(x, c, [[1.55, y - 0.14, z - 0.4], [3.32, y - 0.14, z - 0.4]], 'rgba(255,190,110,.9)', 0.035); pool; });
  // golden plaque, trophy, little stickman figure
  bb(x, c, 1.9, 5.55, zz, g => { rbox(g, -0.3, 0, 0.6, 0.72, 0.04, '#3a2a18', INK, 0.025); rbox(g, -0.23, 0.07, 0.46, 0.58, 0.03, '#ffd34d', '#8a6a10', 0.02); star(g, 0, 0.42, 0.14, '#fff6c0', '#a8801a', 0.02, 0); line(g, [[-0.13, 0.19], [0.13, 0.19]], '#8a6a10', 0.04); const sh = ((t * 0.6) % 1.6) - 0.3; if (sh > -0.2 && sh < 0.2) line(g, [[sh - 0.1, 0.08], [sh + 0.12, 0.62]], 'rgba(255,255,255,.8)', 0.05); });
  bb(x, c, 2.55, 5.55, zz, g => { rbox(g, -0.16, 0, 0.32, 0.09, 0.02, '#4a3a20', INK, 0.015); line(g, [[0, 0.09], [0, 0.24]], '#ffd34d', 0.07); g.beginPath(); g.moveTo(-0.23, 0.66); g.quadraticCurveTo(-0.2, 0.22, 0, 0.22); g.quadraticCurveTo(0.2, 0.22, 0.23, 0.66); g.closePath(); g.fillStyle = '#ffd34d'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.025; g.stroke(); [-1, 1].forEach(s => { g.beginPath(); g.arc(s * 0.23, 0.5, 0.11, s > 0 ? -1.6 : 1.55, s > 0 ? 1.55 : 4.7); g.strokeStyle = '#ffd34d'; g.lineWidth = 0.045; g.stroke(); }); line(g, [[-0.1, 0.58], [-0.08, 0.36]], '#fff6c0', 0.05); });
  bb(x, c, 3.1, 5.55, zz, g => { line(g, [[0, 0.3], [-0.12, 0]], INK, 0.05); line(g, [[0, 0.3], [0.12, 0]], INK, 0.05); line(g, [[0, 0.3], [0, 0.56]], '#4fe3d8', 0.17); line(g, [[0, 0.5], [-0.2, 0.36]], INK, 0.04); line(g, [[0, 0.5], [0.2, 0.68 + Math.sin(t * 5) * 0.03]], INK, 0.04); ell(g, 0, 0.73, 0.15, 0.15, '#fff6ea', INK, 0.03); [-0.05, 0.05].forEach(e => ell(g, e, 0.74, 0.02, 0.028, INK)); });
  // books, lava lamp, plant
  bb(x, c, 1.62, 4.35, zz, g => { [['#ff5c6c', 0.6], ['#4fb0ff', 0.7], ['#ffd34d', 0.55], ['#8a5cf0', 0.66], ['#4fe3a0', 0.62]].forEach(([col, h], i) => { rbox(g, i * 0.115, 0, 0.105, h, 0.012, col, INK, 0.018); line(g, [[i * 0.115 + 0.02, h * 0.75], [i * 0.115 + 0.085, h * 0.75]], '#fff6ea', 0.03); }); path(g, [[0.6, 0], [0.72, 0.02], [0.92, 0.55], [0.81, 0.58]], '#ff9ad0', INK, 0.018); });
  lamp(x, c, [2.72, 4.75, zz], 0.55, '#ff5c9d');
  bb(x, c, 2.72, 4.35, zz, g => { path(g, [[-0.16, 0], [0.16, 0], [0.09, 0.18], [-0.09, 0.18]], '#c3c9dd', INK, 0.02); g.beginPath(); g.moveTo(-0.1, 0.18); g.quadraticCurveTo(-0.22, 0.45, -0.07, 0.86); g.lineTo(0.07, 0.86); g.quadraticCurveTo(0.22, 0.45, 0.1, 0.18); g.closePath(); g.fillStyle = 'rgba(120,60,200,.75)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.02; g.stroke(); g.save(); g.clip(); for (let k = 0; k < 4; k++) { const u = (t * 0.13 + k * 0.27) % 1; ell(g, Math.sin(t + k * 2) * 0.05, 0.2 + (k % 2 ? u : 1 - u) * 0.62, 0.075 + 0.02 * Math.sin(t * 2 + k), 0.09, '#ff7ab0'); } g.restore(); path(g, [[-0.07, 0.86], [0.07, 0.86], [0.04, 0.97], [-0.04, 0.97]], '#c3c9dd', INK, 0.018); line(g, [[-0.07, 0.3], [-0.05, 0.74]], 'rgba(255,255,255,.55)', 0.025); });
  bb(x, c, 3.12, 4.35, zz, g => { path(g, [[-0.13, 0], [0.13, 0], [0.17, 0.26], [-0.17, 0.26]], '#ff8fb6', INK, 0.022); for (let k = 0; k < 7; k++) { const a = 0.15 + k * 0.47; ell(g, Math.cos(a) * 0.2, 0.34 + Math.sin(a) * 0.24, 0.14, 0.06, k % 2 ? '#2a9a68' : '#38b87c', INK, 0.014, a); } });
}
function studioDesk(x, c, t) {
  const Y = 1.05;
  pool(x, c, 2.3, 7.6, 1.8, '110,180,255', 0.3);
  [1.05, 3.3].forEach(px => gline(x, c, [[px, 0, 7.45], [px, Y - 0.1, 7.45]], '#2c2440', 0.13));
  box(x, c, 0.9, 3.45, Y - 0.13, Y, 7.3, 8.4, '#8a5a3c', '#66402a', '#b07c54');
  gline(x, c, [[0.9, Y - 0.15, 7.29], [3.45, Y - 0.15, 7.29]], Math.floor(t * 1.4) % 2 ? '#4fe3d8' : '#ff4f86', 0.045);
  // two monitors: a growing graph and a live chat
  [[1.62, 0], [2.82, 1]].forEach(([px, kind]) => { lamp(x, c, [px, 1.75, 7.95], 0.95, kind ? '#8a7bff' : '#4fd0ff');
    bb(x, c, px, Y, 8.0, g => { line(g, [[0, 0], [0, 0.28]], '#23232e', 0.11); ell(g, 0, 0.02, 0.24, 0.035, '#23232e'); rbox(g, -0.56, 0.24, 1.12, 0.74, 0.05, '#15151e', INK, 0.03); g.fillStyle = kind ? '#1d1640' : '#10283c'; g.fillRect(-0.51, 0.29, 1.02, 0.64);
      if (!kind) { for (let k = 1; k < 4; k++) line(g, [[-0.48, 0.29 + k * 0.16], [0.48, 0.29 + k * 0.16]], 'rgba(255,255,255,.1)', 0.012); const n = 10, pts = Array.from({ length: n }, (_, i) => [-0.45 + i * 0.1, 0.36 + Math.pow(i / (n - 1), 1.8) * 0.45 + Math.sin(i * 2.3 + t * 3) * 0.025]); path(g, [[-0.45, 0.31], ...pts, [0.45, 0.31]], 'rgba(125,255,154,.25)', null, 0); for (let i = 1; i < n; i++) line(g, [pts[i - 1], pts[i]], '#7dff9a', 0.032); ell(g, pts[n - 1][0], pts[n - 1][1], 0.035 + 0.012 * Math.sin(t * 8), 0.035 + 0.012 * Math.sin(t * 8), '#fff'); }
      else { const off = (t * 0.45) % 0.13; g.save(); g.beginPath(); g.rect(-0.51, 0.29, 1.02, 0.64); g.clip(); for (let k = -1; k < 6; k++) { const y = 0.31 + k * 0.13 + off, id = k - Math.floor(t * 0.45 / 0.13); ell(g, -0.4, y + 0.045, 0.045, 0.045, FAIRC[((id % 4) + 4) % 4]); rbox(g, -0.3, y + 0.015, 0.3 + rnd(id + 50) * 0.45, 0.065, 0.03, 'rgba(230,224,255,.82)'); } g.restore(); ell(g, 0.4, 0.86, 0.035, 0.035, Math.sin(t * 6) > 0 ? '#ff3b57' : '#5a1a28'); } }); });
  // keyboard with rainbow keys, mouse, mug with steam, cans, headphones
  box(x, c, 1.45, 2.5, Y, Y + 0.05, 7.42, 7.75, '#20202c', '#15151e', '#2c2c3c');
  for (let k = 0; k < 22; k++) dot(x, c, [1.52 + (k % 11) * 0.092, Y + 0.065, 7.5 + Math.floor(k / 11) * 0.14], 0.022, FAIRC[(k + Math.floor(t * 6)) % 4], 0.07);
  disc(x, c, 2.75, 7.55, 0.09, 0.13, '#20202c', Y + 0.04, INK, 0.012);
  bb(x, c, 1.15, Y, 7.55, g => { rbox(g, -0.11, 0, 0.22, 0.26, 0.035, '#ffd34d', INK, 0.022); g.beginPath(); g.arc(0.13, 0.13, 0.07, -1.4, 1.4); g.strokeStyle = '#ffd34d'; g.lineWidth = 0.035; g.stroke(); star(g, 0, 0.13, 0.055, '#fff', null, 0, 0); for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; ell(g, Math.sin(u * 7 + k) * 0.05, 0.32 + u * 0.45, 0.035 + u * 0.05, 0.05 + u * 0.05, `rgba(255,255,255,${0.35 * (1 - u)})`); } });
  [[3.02, 7.5, '#4fe3d8'], [3.22, 7.65, '#ff5c9d']].forEach(([px, pz, col]) => bb(x, c, px, Y, pz, g => { rbox(g, -0.075, 0, 0.15, 0.3, 0.03, col, INK, 0.018); line(g, [[-0.055, 0.27], [0.055, 0.27]], '#dfe3ee', 0.025); line(g, [[-0.04, 0.06], [-0.04, 0.22]], 'rgba(255,255,255,.6)', 0.02); }));
  // microphone on a boom arm
  gline(x, c, [[3.38, Y, 7.4], [3.3, 2.35, 7.35], [2.2, 2.05, 7.2]].slice(0, 2), '#20202c', 0.07); gline(x, c, [[3.3, 2.35, 7.35], [2.35, 2.12, 7.2]], '#20202c', 0.065); gline(x, c, [[3.29, 2.42, 7.34], [2.36, 2.19, 7.19]], '#7a80a2', 0.018);
  bb(x, c, 2.28, 1.98, 7.18, g => { line(g, [[0.08, 0.14], [0, 0.0]], '#20202c', 0.05); g.save(); g.rotate(-0.6); ell(g, 0, 0, 0.19, 0.19, null, '#3a3a4a', 0.028); rbox(g, -0.095, -0.2, 0.19, 0.4, 0.095, '#2c2c3a', INK, 0.025); rbox(g, -0.095, 0.01, 0.19, 0.19, 0.095, '#9aa0bc', INK, 0.018); for (let k = 0; k < 3; k++) line(g, [[-0.09, 0.05 + k * 0.045], [0.09, 0.05 + k * 0.045]], 'rgba(20,20,35,.45)', 0.01); line(g, [[-0.095, -0.04], [0.095, -0.04]], '#ff4f86', 0.028); g.restore(); });
}
function studio3d(x, c, t = 0, o = {}) {
  x.fillStyle = '#100822'; x.fillRect(0, 0, W, H);
  const X = 3.45, Z = 9, Y = 8;
  // back wall: brick on the left, wood slats on the right
  poly(x, c, [[-X, 0, Z], [X, 0, Z], [X, Y, Z], [-X, Y, Z]], '#33235c');
  poly(x, c, [[-X, 0, Z], [-1.0, 0, Z], [-1.0, Y, Z], [-X, Y, Z]], '#6b3550');
  for (let r = 0; r < 34; r++) { const y = r * 0.235; for (let px = -X - (r % 2) * 0.27; px < -1.05; px += 0.54) face3(x, c, Math.max(-X, px + 0.025), Math.min(-1.05, px + 0.515), y + 0.02, y + 0.215, Z - 0.005, ['#8a4462', '#7c3c5a', '#964c68', '#6e3452'][Math.floor(rnd(r * 13 + px * 5) * 4)]); }
  for (let px = 1.5; px < X - 0.02; px += 0.26) { face3(x, c, px, px + 0.17, 0, Y, Z - 0.006, '#6b4368'); face3(x, c, px, px + 0.04, 0, Y, Z - 0.008, '#8a5a82'); }
  // side walls, ceiling
  [-1, 1].forEach(s => { poly(x, c, [[s * X, 0, -6], [s * X, 0, Z], [s * X, Y, Z], [s * X, Y, -6]], s < 0 ? '#2a1c4a' : '#37265e', INK, 0.03); for (let pz = 1; pz < 9; pz += 1.3) gline(x, c, [[s * (X - 0.01), 0, pz], [s * (X - 0.01), Y, pz]], 'rgba(10,4,30,.35)', 0.05); });
  poly(x, c, [[-X, Y, -6], [X, Y, -6], [X, Y, Z], [-X, Y, Z]], '#1c1238');
  for (let px = -2.6; px <= 2.7; px += 2.6) gline(x, c, [[px, Y - 0.02, -4], [px, Y - 0.02, Z]], '#2c1f52', 0.22);
  // floor: planks with a soft shine
  ground(x, c, -X, X, -8, Z, ['#7a4a34', '#a86e48', '#52301f']);
  for (let px = -X, i = 0; px < X; px += 0.56, i++) { quad(x, c, px, px + 0.022, -8, Z, 'rgba(40,16,8,.6)', 0.003); for (let pz = -4 + (i % 3) * 1.1; pz < Z; pz += 3.3) quad(x, c, px, px + 0.56, pz, pz + 0.025, 'rgba(40,16,8,.55)', 0.003); if (i % 2) quad(x, c, px + 0.03, px + 0.54, -8, Z, 'rgba(255,200,160,.06)', 0.004); }
  streak(x, c, 0.35, 5.35, Z, '255,80,140', 0.32, 1.1); streak(x, c, -2.15, 3.8, Z, '255,170,110', 0.36, 0.9); streak(x, c, 2.3, 3.3, Z, '120,255,160', 0.2, 0.7);
  // rug
  [[1.95, '#ff5c8a'], [1.6, '#ffd34d'], [1.28, '#4fe3d8'], [0.95, '#8a5cf0'], [0.6, '#2c1f52']].forEach(([r, col], i) => disc(x, c, 0, 5.0, r * 1.2, r, col, 0.008 + i * 0.001));
  { const pts = []; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.2832 + 1.5708, r = k % 2 ? 0.2 : 0.48; pts.push([Math.cos(a) * r * 1.2, 0.016, 5.0 + Math.sin(a) * r]); } poly(x, c, pts, '#ffe04d'); }
  studioWindow(x, c, t, Z - 0.02);
  hexPanels(x, c, t, Z - 0.02);
  // neon name sign
  { const sign = o.sign || 'DAVE TV', flick = Math.sin(t * 23) > -0.97 ? 1 : 0.45; lamp(x, c, [0.32, 5.4, Z - 0.1], 2.1 * flick, '#ff4f86');
    bb(x, c, 0.32, 5.4, Z - 0.07, g => { rbox(g, -1.55, -0.55, 3.1, 1.1, 0.4, 'rgba(24,10,44,.82)'); g.save(); g.shadowColor = '#ff4f86'; g.shadowBlur = 30; rbox(g, -1.45, -0.46, 2.9, 0.92, 0.34, null, '#ff6a9d', 0.085); g.restore(); rbox(g, -1.45, -0.46, 2.9, 0.92, 0.34, null, '#ffe0ee', 0.028); label(g, sign, 0, 0, Math.min(62, 400 / sign.length), '#fff0f6', '#d9246c'); }); }
  // LED strips along the ceiling and corners
  { const col = ['#4fe3d8', '#ff4f86', '#8a5cf0'][Math.floor(t / 1.4) % 3]; neon(x, c, [[-X + 0.02, 0.05, Z - 0.05], [-X + 0.02, Y - 0.12, Z - 0.05], [X - 0.02, Y - 0.12, Z - 0.05], [X - 0.02, 0.05, Z - 0.05]], col, 7); neon(x, c, [[-X + 0.02, Y - 0.12, 1.5], [-X + 0.02, Y - 0.12, Z - 0.05]], col, 7); neon(x, c, [[X - 0.02, Y - 0.12, Z - 0.05], [X - 0.02, Y - 0.12, 1.5]], col, 7); }
  bulbs(x, c, [-X, 7.55, Z - 0.15], [0, 7.6, Z - 0.15], t, 0.65, 14); bulbs(x, c, [0, 7.6, Z - 0.15], [X, 7.55, Z - 0.15], t + 2, 0.65, 14);
  // ON AIR lamp and a clock that runs
  { const on = Math.floor(t * 1.5) % 2 === 0; if (on) lamp(x, c, [-2.15, 5.95, Z - 0.1], 1.0, '#ff3b30'); bb(x, c, -2.15, 5.95, Z - 0.07, g => { rbox(g, -0.74, -0.3, 1.48, 0.6, 0.14, on ? '#e8262f' : '#5a1a22', INK, 0.06); rbox(g, -0.65, -0.22, 1.3, 0.44, 0.08, null, 'rgba(255,255,255,.55)', 0.02); label(g, 'ON AIR', 0, 0, 34, '#fff'); }); }
  bb(x, c, 2.45, 6.85, Z - 0.07, g => { ell(g, 0, 0, 0.46, 0.46, '#fff6ea', '#ffb02e', 0.11); for (let k = 0; k < 12; k++) line(g, [[Math.cos(k * 0.5236) * 0.33, Math.sin(k * 0.5236) * 0.33], [Math.cos(k * 0.5236) * 0.38, Math.sin(k * 0.5236) * 0.38]], INK, 0.025); line(g, [[0, 0], [Math.cos(1.57 - t * 0.6) * 0.22, Math.sin(1.57 - t * 0.6) * 0.22]], INK, 0.055); line(g, [[0, 0], [Math.cos(1.57 - t * 3) * 0.32, Math.sin(1.57 - t * 3) * 0.32]], '#e8262f', 0.028); ell(g, 0, 0, 0.04, 0.04, INK); });
  // posters of our own
  bb(x, c, -0.42, 3.15, Z - 0.07, g => { rbox(g, -0.5, -0.7, 1.0, 1.4, 0.04, '#fff6ea', INK, 0.035); const gr = g.createLinearGradient(0, 0.62, 0, -0.62); gr.addColorStop(0, '#4a2a9c'); gr.addColorStop(0.6, '#ff5c8a'); gr.addColorStop(1, '#ffc24a'); g.fillStyle = gr; g.fillRect(-0.42, -0.62, 0.84, 1.24); ell(g, 0, -0.06, 0.22, 0.22, '#ffe98a'); [-0.1, -0.18, -0.25].forEach((y, i) => line(g, [[-0.25, y], [0.25, y]], 'rgba(255,92,138,.9)', 0.02 + i * 0.008)); path(g, [[-0.42, -0.62], [-0.42, -0.34], [0.42, -0.26], [0.42, -0.62]], '#1d0f38', null, 0); line(g, [[-0.22, -0.4], [-0.2, -0.1], [-0.27, 0.14]], '#1d0f38', 0.045); [0.4, 1.3, 2.2, 3.0, -0.5].forEach(a => line(g, [[-0.27, 0.14], [-0.27 + Math.cos(a) * 0.2, 0.14 + Math.sin(a) * 0.16]], '#1d0f38', 0.04)); label(g, 'VICE', 0, 0.42, 25, '#fff'); });
  bb(x, c, 0.95, 3.0, Z - 0.07, g => { g.save(); g.rotate(0.05); rbox(g, -0.45, -0.62, 0.9, 1.24, 0.04, '#1d0f38', '#ffd34d', 0.04); star(g, 0, 0.18, 0.28, '#ffd34d', INK, 0.025, 0); label(g, 'BE THE', 0, -0.22, 17, '#fff'); label(g, 'BOSS', 0, -0.44, 22, '#4fe3d8'); g.restore(); });
  shelfThings(x, c, t, Z);
  // the subscriber counter
  { lamp(x, c, [2.38, 3.2, Z - 0.1], 1.1, o.count !== undefined ? '#4fff8a' : '#ffd34d');
    bb(x, c, 2.38, 3.2, Z - 0.09, g => { rbox(g, -0.98, -0.7, 1.96, 1.4, 0.18, '#110b22', '#ffd34d', 0.085); for (let k = 0; k < 18; k++) { const u = k / 18 * 5.6, px = u < 1.7 ? -0.85 + u : u < 2.8 ? 0.85 : u < 4.5 ? 0.85 - (u - 2.8) : -0.85, py = u < 1.7 ? 0.57 : u < 2.8 ? 0.57 - (u - 1.7) : u < 4.5 ? -0.57 : -0.57 + (u - 4.5); ell(g, px, py, 0.028, 0.028, (k + Math.floor(t * 7)) % 3 ? '#6a5a20' : '#fff0a0'); }
      if (o.count !== undefined) { label(g, 'SUBSCRIBERS', 0, 0.36, 21, '#c9c2e8'); label(g, String(o.count), 0, -0.14, Math.min(72, 250 / String(o.count).length), '#7dff9a', '#0d3a1c'); } else { label(g, 'ROAD TO', 0, 0.26, 24, '#c9c2e8'); label(g, '100K', 0, -0.16, 62, '#7dff9a', '#0d3a1c'); } }); }
  // left corner: guitar, boxes, big plant
  bb(x, c, -3.05, 0, 8.3, g => { g.rotate(-0.12); line(g, [[0, 0.9], [0, 2.35]], '#6a4028', 0.13); rbox(g, -0.11, 2.3, 0.22, 0.34, 0.05, '#3a2418', INK, 0.025); ell(g, 0, 0.45, 0.45, 0.45, '#e8833a', INK, 0.04); ell(g, 0, 1.0, 0.33, 0.3, '#e8833a', INK, 0.04); ell(g, 0, 0.72, 0.4, 0.2, '#e8833a'); ell(g, 0, 0.72, 0.14, 0.14, '#2a1408'); rbox(g, -0.17, 0.3, 0.34, 0.08, 0.02, '#3a2418'); [-0.035, 0, 0.035].forEach(px => line(g, [[px, 0.34], [px, 2.3]], 'rgba(255,240,220,.75)', 0.008)); });
  [[-2.55, 8.0, 0, 0.72], [-2.45, 8.05, 0.72, 0.5]].forEach(([px, pz, y, s]) => { box(x, c, px, px + s, y, y + s, pz, pz + s * 0.8, '#c99a62', '#a57a48', '#e0b47c'); gline(x, c, [[px + s / 2, y + s * 0.62, pz - 0.01], [px + s / 2, y + s, pz - 0.01]], '#e8d29a', 0.1); });
  studioDesk(x, c, t);
  // camera on a tripod and the ring light
  { const px = -1.32, pz = 7.4; [-0.36, 0.36, 0.05].forEach(d => gline(x, c, [[px, 1.2, pz], [px + d, 0, pz + Math.abs(d) * 0.4]], '#23232e', 0.055)); bb(x, c, px, 1.2, pz, g => { line(g, [[0, 0], [0, 0.14]], '#23232e', 0.09); rbox(g, -0.3, 0.12, 0.6, 0.4, 0.07, '#2c2c3a', INK, 0.03); ell(g, 0.05, 0.31, 0.15, 0.15, '#15151e', '#8a90ac', 0.035); ell(g, 0.01, 0.35, 0.04, 0.04, '#7ff6ff'); ell(g, -0.22, 0.44, 0.035, 0.035, Math.sin(t * 5) > 0 ? '#ff3b30' : '#5a1a20'); rbox(g, -0.12, 0.52, 0.24, 0.09, 0.03, '#15151e'); }); }
  { const px = -2.0, pz = 6.5; lamp(x, c, [px, 2.05, pz], 1.5, '#fff0c4'); pool(x, c, px, pz - 0.3, 1.4, '255,240,200', 0.35); gline(x, c, [[px, 0, pz], [px, 1.55, pz]], '#2c2c36', 0.07); [-0.38, 0.38, 0.06].forEach(d => gline(x, c, [[px, 0.5, pz], [px + d, 0, pz + Math.abs(d) * 0.4]], '#2c2c36', 0.048)); bb(x, c, px, 2.05, pz, g => { ell(g, 0, 0, 0.47, 0.47, null, '#23232e', 0.19); ell(g, 0, 0, 0.47, 0.47, null, '#fffbe8', 0.12); ell(g, 0, 0, 0.47, 0.47, null, '#fff', 0.045); rbox(g, -0.11, -0.19, 0.22, 0.38, 0.04, '#23232e', INK, 0.02); g.fillStyle = '#4a7ab8'; g.fillRect(-0.09, -0.16, 0.18, 0.32); }); }
  // cables on the floor, dust in the window light
  gline(x, c, [[-1.3, 0.02, 7.4], [-0.6, 0.02, 7.9], [0.3, 0.02, 7.7], [1.1, 0.02, 8.1]], '#1a1224', 0.035); gline(x, c, [[-2.0, 0.02, 6.5], [-2.5, 0.02, 7.1], [-3.3, 0.02, 7.0]], '#1a1224', 0.035);
  motes(x, t, '255,214,170', 26, 0.8);
  RIM = '#ff7ab8';
  const sun = proj(c, [-1.95, 3.6, Z]);
  LIGHT = { x: sun[0], y: sun[1], col: [255, 186, 130], rays: 0.34, bloom: 0.26, top: '#3a2a90', bot: '#ff9a5a' };
}
function studioFront(x, t) {
  // hanging plant top left, star lantern top right
  local(x, 0, 0, 150, g => { g.rotate(0); for (let v = 0; v < 6; v++) { const px = -0.1 + v * 0.34 + rnd(v) * 0.14, len = 0.7 + rnd(v + 2) * 1.5 - v * 0.08, sw = Math.sin(t * 1.2 + v) * 0.07; line(g, [[px, 0.1], [px + sw * 0.4, -len * 0.55], [px + sw, -len]], '#1d5a40', 0.035); for (let k = 0; k < 7; k++) { const u = (k + 0.6) / 7, lx = px + sw * u + (k % 2 ? 0.11 : -0.11), ly = -len * u; ell(g, lx, ly, 0.13, 0.075, k % 3 ? '#2a9a68' : '#38b87c', '#0f3f2c', 0.015, k % 2 ? -0.55 : 0.55); } } rbox(g, -0.3, -0.12, 1.1, 0.35, 0.1, '#7a3a4a', INK, 0.03); });
  local(x, 985, 0, 150, g => { const sw = Math.sin(t * 1.1) * 0.05; line(g, [[0, 0.1], [sw, -1.35]], '#0c0816', 0.035); glow(g, sw, -1.75, 1.25, '#ffd98a'); const pts = []; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.2832 + 1.5708 + sw, r = k % 2 ? 0.2 : 0.46; pts.push([sw + Math.cos(a) * r, -1.75 + Math.sin(a) * r]); } path(g, pts, '#ffe9a8', '#c2661f', 0.045); pts.forEach((q, k) => { if (k % 2 === 0) line(g, [[sw, -1.75], q], 'rgba(194,102,31,.55)', 0.016); }); ell(g, sw, -1.75, 0.09, 0.09, '#fff'); });
  // big leaves bottom left, headphones bottom right
  local(x, 10, 1945, 170, g => { [[1.75, 1.5, '#1f6a48'], [1.15, 1.8, '#2a8a5c'], [0.5, 1.55, '#1f6a48'], [2.35, 1.2, '#2a8a5c'], [0.05, 1.05, '#2a8a5c']].forEach(([a, L, col], i) => { const s = Math.sin(t * 1.4 + i) * 0.03, ex = Math.cos(a + s) * L, ey = Math.sin(a + s) * L; line(g, [[0, 0], [ex * 0.5, ey * 0.65], [ex, ey]], '#124030', 0.05); g.save(); g.translate(ex, ey); g.rotate(a + s - 1.5708); ell(g, 0, 0, 0.34, 0.5, col, '#0c3626', 0.03); line(g, [[0, -0.45], [0, 0.45]], '#6fd8a0', 0.022); [-0.22, 0.04, 0.28].forEach(y => { line(g, [[0, y], [0.27, y + 0.13]], '#6fd8a0', 0.014); line(g, [[0, y], [-0.27, y + 0.13]], '#6fd8a0', 0.014); }); g.restore(); }); });
  local(x, 975, 1870, 170, g => { rbox(g, -0.9, -0.55, 1.9, 0.6, 0.12, '#2a1838', INK, 0.035); line(g, [[-0.9, 0.04], [1.0, 0.04]], '#ff6fb8', 0.02); g.beginPath(); g.arc(0.05, 0.36, 0.52, -0.15, Math.PI + 0.15); g.strokeStyle = '#181020'; g.lineWidth = 0.13; g.stroke(); g.beginPath(); g.arc(0.05, 0.36, 0.55, 0.35, Math.PI - 0.35); g.strokeStyle = '#ff5c9d'; g.lineWidth = 0.035; g.stroke(); [-0.47, 0.57].forEach(px => { ell(g, px, 0.28, 0.2, 0.27, '#181020', INK, 0.03); ell(g, px, 0.28, 0.1, 0.16, '#ff5c9d'); ell(g, px - 0.03, 0.34, 0.035, 0.05, 'rgba(255,255,255,.6)'); }); });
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
    billboard(x, c, [px, 2.2 + (q % 2) * 0.34 + r * 0.46, pz], g => { const name = String(names[i]).slice(0, 14), w = 0.2 + name.length * 0.115; g.beginPath(); g.roundRect(-w / 2, -0.17, w, 0.34, 0.12); g.fillStyle = 'rgba(20,16,31,.88)'; g.fill(); label(g, name, 0, 0, 20, '#fff'); });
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

// ---------- 7. LIVING ROOM at night (episode 015b): couch, a big TV on its own light, window, bookshelf ----------
// The room is fixed (walls, window, shelf, lamp); the couch and the TV are "set pieces" with their own place and turn (o.couch, o.tv),
// so every shot can be composed like a stage: a couch angled to the camera, the TV on the back wall. All art is our own.
const LR = { RX: 4.4, ZB: 2.6, ZF: -2.7, HY: 3.0, TVW: 2.6, TVH: 1.46, TVY: 0.8 };
// local -> world for an object at (cx, cz) turned by yaw (yaw 0: local +z = world +z; yaw PI: the object's front faces the camera)
const rotP = (cx, cz, yaw) => { const cs = Math.cos(yaw), sn = Math.sin(yaw); return (lx, ly, lz) => [cx + lx * cs + lz * sn, ly, cz - lx * sn + lz * cs]; };
// a box in the object's own frame b = [x0, x1, y0, y1, z0, z1]; cols by local face: pz (+z), nz (-z), px, nx, t (top); only the faces that look at the camera are drawn
function obox(x, c, cx, cz, yaw, b, cols, ink = INK, lw = 0.03) {
  const Wp = rotP(cx, cz, yaw), [x0, x1, y0, y1, z0, z1] = b, cs = Math.cos(yaw), sn = Math.sin(yaw);
  const F = [
    [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], 'pz'], [[0, 0, -1], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], 'nz'],
    [[1, 0, 0], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], 'px'], [[-1, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], 'nx'],
    [[0, 1, 0], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], 't'],
  ];
  F.forEach(([n, pts, k]) => {
    const pw = pts.map(p => Wp(...p)), ctr = pw.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]);
    const nw = [n[0] * cs + n[2] * sn, n[1], -n[0] * sn + n[2] * cs];
    if (nw[0] * (c.x - ctr[0]) + nw[1] * (c.y - ctr[1]) + nw[2] * (c.z - ctr[2]) > 0) poly(x, c, pw, cols[k] || cols.def, ink, lw);
  });
}
// colours for a box from one base colour: front = base, the other sides darker, the top lighter
const toneSet = (col, front = 'pz') => { const o = { t: mixHex(col, '#ffffff', 0.22) }; ['pz', 'nz', 'px', 'nx'].forEach(k => o[k] = k === front ? col : mixHex(col, '#120818', (k[1] === 'z' ? 0.42 : 0.24))); return o; };
const abox = (x, c, x0, x1, y0, y1, z0, z1, col, front = 'nz') => obox(x, c, 0, 0, 0, [x0, x1, y0, y1, z0, z1], toneSet(col, front));
// the wall planes: (u, v) -> world
const WALL = { back: (u, v) => [u, v, LR.ZB], rear: (u, v) => [u, v, LR.ZF], left: (u, v) => [-LR.RX, v, u], right: (u, v) => [LR.RX, v, u] };
const prect = (x, c, P, u0, v0, u1, v1, fill, ink, lw) => poly(x, c, [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], fill, ink, lw);
function pclip(x, c, P, u0, v0, u1, v1, fn) { if (!trace(x, c, [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)])) return; x.save(); x.clip(); fn(); x.restore(); }
// the picture of the TV on its screen (a perspective mesh of small affine triangles); img = window.TVF
function texTri(x, img, s0, s1, s2, t0, t1, t2) {
  const d = (t1[0] - t0[0]) * (t2[1] - t0[1]) - (t2[0] - t0[0]) * (t1[1] - t0[1]); if (Math.abs(d) < 1e-6) return;
  const a = ((s1[0] - s0[0]) * (t2[1] - t0[1]) - (s2[0] - s0[0]) * (t1[1] - t0[1])) / d, b = ((s1[1] - s0[1]) * (t2[1] - t0[1]) - (s2[1] - s0[1]) * (t1[1] - t0[1])) / d;
  const cc = ((t1[0] - t0[0]) * (s2[0] - s0[0]) - (t2[0] - t0[0]) * (s1[0] - s0[0])) / d, dd = ((t1[0] - t0[0]) * (s2[1] - s0[1]) - (t2[0] - t0[0]) * (s1[1] - s0[1])) / d, e = s0[0] - a * t0[0] - cc * t0[1], f = s0[1] - b * t0[0] - dd * t0[1];
  const mx = (s0[0] + s1[0] + s2[0]) / 3, my = (s0[1] + s1[1] + s2[1]) / 3, ex = p => [p[0] + Math.sign(p[0] - mx) * 0.8, p[1] + Math.sign(p[1] - my) * 0.8];
  x.save(); x.beginPath(); [s0, s1, s2].map(ex).forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.clip(); x.transform(a, b, cc, dd, e, f); x.drawImage(img, 0, 0); x.restore();
}
// P4 = [TL, TR, BR, BL] in world coordinates; img = an Image of iw x ih; the mesh follows the perspective
function texQuad(x, c, img, P4, iw, ih, N = 8, M = 5) {
  const bl = (u, v) => { const top = [lerp(P4[0][0], P4[1][0], u), lerp(P4[0][1], P4[1][1], u), lerp(P4[0][2], P4[1][2], u)], bot = [lerp(P4[3][0], P4[2][0], u), lerp(P4[3][1], P4[2][1], u), lerp(P4[3][2], P4[2][2], u)]; return [lerp(top[0], bot[0], v), lerp(top[1], bot[1], v), lerp(top[2], bot[2], v)]; };
  const g = []; for (let j = 0; j <= M; j++) { g.push([]); for (let i = 0; i <= N; i++) { const v = toCam(c, bl(i / N, j / M)); g[j].push(v[2] < 0.3 ? null : scr(c, v)); } }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = g[j][i], b = g[j][i + 1], cc = g[j + 1][i + 1], d = g[j + 1][i]; if (!a || !b || !cc || !d) continue;
    const u0 = i / N * iw, u1 = (i + 1) / N * iw, v0 = j / M * ih, v1 = (j + 1) / M * ih;
    texTri(x, img, a, b, d, [u0, v0], [u1, v0], [u0, v1]); texTri(x, img, b, cc, d, [u1, v0], [u1, v1], [u0, v1]);
  }
}
// where the screen of the TV is: [TL, TR, BR, BL] in world coordinates (for the episode: the label, close-ups, overlays)
function tvCorners(tv, inset = 0) { const Wp = rotP(tv.x, tv.z, tv.yaw || 0), w = LR.TVW / 2 - inset, y0 = LR.TVY + inset, y1 = LR.TVY + LR.TVH - inset, z = -0.07; return [Wp(-w, y1, z), Wp(w, y1, z), Wp(w, y0, z), Wp(-w, y0, z)]; }
function livingTV(x, c, t, tv) {
  const yaw = tv.yaw || 0, Wp = rotP(tv.x, tv.z, yaw), w = LR.TVW / 2, bz = 0.07, y0 = LR.TVY, y1 = LR.TVY + LR.TVH, BZ = 0.11;
  // the TV's own glow: constant (a cool wash on the wall and the floor), it does not follow the picture
  const cc = toCam(c, Wp(0, (y0 + y1) / 2, -0.2));
  if (cc[2] > 0.8) { const s = scr(c, cc); x.save(); x.globalCompositeOperation = 'screen'; glow(x, s[0], s[1], Math.min(1300, 2.9 * c.f / cc[2]), '#4f86d8'); x.restore(); }
  pool(x, c, Wp(0, 0, -1.4)[0], Wp(0, 0, -1.4)[2], 2.4, '120,170,255', 0.2);
  shadow(x, c, tv.x, tv.z - 0.2, 1.4);
  // cabinet with doors, console, plant
  obox(x, c, tv.x, tv.z, yaw, [-1.55, 1.55, 0, 0.5, -0.25, 0.25], toneSet('#5a3a27', 'nz'));
  obox(x, c, tv.x, tv.z, yaw, [-1.55, 1.55, 0.5, 0.54, -0.27, 0.27], { def: '#3a2418', t: '#8a5c3c', nz: '#3a2418', pz: '#3a2418', px: '#2a1810', nx: '#2a1810' });
  [-1.0, 0, 1.0].forEach(dx => { poly(x, c, [Wp(dx - 0.46, 0.08, -0.255), Wp(dx + 0.46, 0.08, -0.255), Wp(dx + 0.46, 0.44, -0.255), Wp(dx - 0.46, 0.44, -0.255)], '#6c4630', INK, 0.02); poly(x, c, [Wp(dx - 0.06, 0.28, -0.26), Wp(dx + 0.06, 0.28, -0.26), Wp(dx + 0.06, 0.3, -0.26), Wp(dx - 0.06, 0.3, -0.26)], '#e8c36a'); });
  // the TV: feet, frame, screen
  obox(x, c, tv.x, tv.z, yaw, [-0.36, 0.36, 0.54, y0 - 0.1, -0.05, 0.05], toneSet('#15131c', 'nz'));
  obox(x, c, tv.x, tv.z, yaw, [-w - 0.09, w + 0.09, y0 - 0.09, y1 + 0.09, -BZ, 0.0], { def: '#0d0c14', nz: '#17151f', pz: '#0a0910', px: '#0a0910', nx: '#0a0910', t: '#2a2838' });
  const P4 = tvCorners(tv), pts = P4.map(p => toCam(c, p));
  poly(x, c, P4, '#0b0a10');
  if (window.TVF && pts.every(v => v[2] > 0.3)) { x.save(); trace(x, c, P4); x.clip(); texQuad(x, c, window.TVF, P4, 854, 480, 8, 5); x.restore(); }
  else if (!window.TVF) poly(x, c, P4, '#5b6a86');
  // scanlines and glass: constant, never following the picture
  if (pts.every(v => v[2] > 0.3)) {
    const S = P4.map(p => proj(c, p)), lines = Math.max(8, Math.round(Math.hypot(S[0][0] - S[3][0], S[0][1] - S[3][1]) / 5));
    x.save(); trace(x, c, P4); x.clip();
    x.strokeStyle = 'rgba(0,0,0,0.07)'; x.lineWidth = 1.2; for (let i = 1; i < lines; i++) { const u = i / lines, a = [lerp(S[0][0], S[3][0], u), lerp(S[0][1], S[3][1], u)], b = [lerp(S[1][0], S[2][0], u), lerp(S[1][1], S[2][1], u)]; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    const gl = x.createLinearGradient(S[0][0], S[0][1], S[2][0], S[2][1]); gl.addColorStop(0, 'rgba(255,255,255,0.13)'); gl.addColorStop(0.38, 'rgba(255,255,255,0.03)'); gl.addColorStop(0.42, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
    x.restore();
    poly(x, c, P4, null, 'rgba(0,0,0,.75)', 0.022);
  }
  // power light and the little console
  const L = Wp(w - 0.1, y0 - 0.05, -BZ - 0.005), vl = toCam(c, L); if (vl[2] > 0.5) { const s = scr(c, vl); x.fillStyle = '#7dff9a'; x.beginPath(); x.arc(s[0], s[1], Math.max(2, 0.022 * c.f / vl[2]), 0, 7); x.fill(); }
  obox(x, c, tv.x, tv.z, yaw, [0.55, 1.15, 0.54, 0.64, -0.17, 0.14], toneSet('#2c2a3a', 'nz'));
  const Lc = Wp(0.62, 0.59, -0.175), vc = toCam(c, Lc); if (vc[2] > 0.5) { const s = scr(c, vc); glow(x, s[0], s[1], 0.12 * c.f / vc[2], '#4fe3d8'); x.fillStyle = '#4fe3d8'; x.beginPath(); x.arc(s[0], s[1], Math.max(2, 0.018 * c.f / vc[2]), 0, 7); x.fill(); }
}
function livingCouch(x, c, o, layer = 'all') {   // o = {x, z, yaw}: the front of the couch faces +z local (yaw PI = towards the camera)
  const yaw = o.yaw || 0, Wp = rotP(o.x, o.z, yaw), cs = Math.cos(yaw), sn = Math.sin(yaw);
  const base = '#c78d20', arm = '#dba02a', cush = '#f0bd3f', back = '#f7cb55';
  const parts = [
    [[-1.32, -1.1, 0.14, 0.8, -0.62, 0.56], arm, 'arm'], [[1.1, 1.32, 0.14, 0.8, -0.62, 0.56], arm, 'arm'],
    [[-1.1, 1.1, 0.14, 0.46, -0.62, 0.56], base, 'base'], [[-1.1, 1.1, 0.46, 1.06, -0.62, -0.32], base, 'back'],
    ...[[-1.08, -0.37], [-0.35, 0.35], [0.37, 1.08]].flatMap(([a, b]) => [[[a, b, 0.46, 0.6, -0.32, 0.56], cush, 'seat'], [[a + 0.03, b - 0.03, 0.6, 1.04, -0.34, -0.12], back, 'bk']]),
    ...[[-1.2, -0.52], [-1.2, 0.46], [1.2, -0.52], [1.2, 0.46]].map(([a, z]) => [[a - 0.07, a + 0.07, 0, 0.14, z - 0.07, z + 0.07], '#4a2e1c', 'leg']),
  ];
  const ordered = parts.map(p => { const b = p[0], m = Wp((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2); return { p, d: Math.hypot(m[0] - c.x, m[1] - c.y, m[2] - c.z) }; }).sort((a, b) => b.d - a.d);
  shadow(x, c, o.x, o.z, 1.45);
  ordered.forEach(({ p }) => obox(x, c, o.x, o.z, yaw, p[0], toneSet(p[1], 'pz')));
}
// a coffee table with two cans; placed in front of the couch (follows its turn)
function livingTable(x, c, o) {
  const yaw = o.yaw || 0, px = o.x + Math.sin(yaw) * 1.45, pz = o.z + Math.cos(yaw) * 1.45, Wp = rotP(px, pz, yaw);
  shadow(x, c, px, pz, 0.7);
  obox(x, c, px, pz, yaw, [-0.55, 0.55, 0.34, 0.4, -0.3, 0.3], { def: '#7a4a2c', t: '#b0703f', pz: '#7a4a2c', nz: '#5e3820', px: '#5e3820', nx: '#5e3820' });
  [[-0.49, -0.24], [0.49, -0.24], [-0.49, 0.24], [0.49, 0.24]].forEach(([a, z]) => obox(x, c, px, pz, yaw, [a - 0.035, a + 0.035, 0, 0.34, z - 0.035, z + 0.035], toneSet('#4a2e1c')));
  [[-0.25, 0.08, '#e8433a'], [0.0, -0.1, '#4fb0ff']].forEach(([a, z, col]) => { const p = Wp(a, 0.4, z); bb(x, c, p[0], p[1], p[2], g => { rbox(g, -0.05, 0, 0.1, 0.17, 0.02, col, INK, 0.018); line(g, [[-0.045, 0.12], [0.045, 0.12]], '#fff', 0.025); ell(g, 0, 0.17, 0.05, 0.014, '#dfe3ee', INK, 0.012); }); });
}
// a patterned rug under the table and the front of the couch
function livingRug(x, c, o) {
  const yaw = o.yaw || 0, cx = o.x + Math.sin(yaw) * 0.95, cz = o.z + Math.cos(yaw) * 0.95, Wp = rotP(cx, cz, yaw), R = (a, b, col, ink) => poly(x, c, [Wp(-a, 0.012, -b), Wp(a, 0.012, -b), Wp(a, 0.012, b), Wp(-a, 0.012, b)], col, ink, 0.012);
  R(1.75, 1.45, '#e9d9b8', INK); R(1.6, 1.3, '#a8323f'); R(1.45, 1.15, '#e9d9b8'); R(1.38, 1.08, '#2c3d7a');
  for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const a = i * 0.36, b = j * 0.4; poly(x, c, [Wp(a, 0.014, b - 0.16), Wp(a + 0.14, 0.014, b), Wp(a, 0.014, b + 0.16), Wp(a - 0.14, 0.014, b)], (i + j) % 2 ? '#e9b43c' : '#d9506a'); }
}
function livingRoom(x, c, t, o = {}) {
  const { RX, ZB, ZF, HY } = LR, couch = o.couch || { x: 0, z: 0, yaw: Math.PI }, tv = o.tv || { x: 0, z: ZB - 0.3, yaw: 0 };
  x.fillStyle = '#100a1c'; x.fillRect(0, 0, W, H);
  // ceiling, floor, four walls
  poly(x, c, [[-RX, HY, ZF], [RX, HY, ZF], [RX, HY, ZB], [-RX, HY, ZB]], '#1a1330');
  poly(x, c, [[-RX, 0, ZF], [RX, 0, ZF], [RX, 0, ZB], [-RX, 0, ZB]], '#7b5236');
  for (let px = -RX, i = 0; px < RX; px += 0.3, i++) { quad(x, c, px, px + 0.012, ZF, ZB, 'rgba(40,18,8,.55)', 0.003); if (i % 2) quad(x, c, px + 0.02, px + 0.28, ZF, ZB, 'rgba(255,214,170,.06)', 0.004); for (let pz = ZF + ((i * 0.77) % 1.7); pz < ZB; pz += 1.7) quad(x, c, px, px + 0.3, pz, pz + 0.012, 'rgba(40,18,8,.5)', 0.003); }
  if (o.rug !== false) livingRug(x, c, couch);
  // walls
  const wallCol = '#2b3769', wallDark = '#212b57';
  [['back', ZB], ['rear', ZF]].forEach(([k, z]) => { const P = WALL[k]; prect(x, c, P, -RX, 0, RX, HY, wallCol); for (let u = -RX + 0.2; u < RX; u += 0.6) prect(x, c, P, u, 0.95, u + 0.28, HY, 'rgba(255,255,255,.035)'); prect(x, c, P, -RX, 0, RX, 0.95, wallDark); prect(x, c, P, -RX, 0.93, RX, 0.99, '#e6d3b0', INK, 0.012); prect(x, c, P, -RX, 0, RX, 0.12, '#efe2c6', INK, 0.012); [-2.4, -1.2, 0, 1.2, 2.4].forEach(u => prect(x, c, P, u - 0.45, 0.2, u + 0.45, 0.8, 'rgba(0,0,0,.12)', 'rgba(255,255,255,.06)', 0.01)); });
  [['left'], ['right']].forEach(([k]) => { const P = WALL[k]; prect(x, c, P, ZF, 0, ZB, HY, wallCol); prect(x, c, P, ZF, 0, ZB, 0.95, wallDark); prect(x, c, P, ZF, 0.93, ZB, 0.99, '#e6d3b0', INK, 0.012); prect(x, c, P, ZF, 0, ZB, 0.12, '#efe2c6', INK, 0.012); });
  // LEFT wall: a big window over the night city, curtains
  { const P = WALL.left; prect(x, c, P, -0.9, 0.85, 1.9, 2.65, '#efe2c6', INK, 0.03);
    pclip(x, c, P, -0.8, 0.95, 1.8, 2.55, () => {
      const a = proj(c, P(0, 2.55)), b = proj(c, P(0, 0.95)); const g = x.createLinearGradient(0, a[1], 0, b[1]); ['#1a1a52', '#53357f', '#d0587a', '#ffb06a'].forEach((col, i) => g.addColorStop(i / 3, col)); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const m = proj(c, P(1.35, 2.25)); glow(x, m[0], m[1], 90 * c.f / 1500 * 3, '#ffe9a8'); x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(m[0], m[1], 22 * c.f / 1500 * 2.4, 0, 7); x.fill();
      for (let i = 0; i < 11; i++) { const u0 = -0.8 + i * 0.25, h = 0.45 + rnd(i + 3) * 0.7; prect(x, c, P, u0, 0.95, u0 + 0.24, 0.95 + h, i % 2 ? '#1c1445' : '#271a55'); for (let wy = 0.99; wy < 0.95 + h - 0.06; wy += 0.12) for (let wz = u0 + 0.03; wz < u0 + 0.2; wz += 0.07) if (rnd(i * 31 + wy * 17 + wz * 7) > 0.5) prect(x, c, P, wz, wy, wz + 0.035, wy + 0.06, '#ffd873'); }
    });
    prect(x, c, P, 0.5, 0.95, 0.54, 2.55, '#efe2c6', INK, 0.01); prect(x, c, P, -0.8, 1.72, 1.8, 1.76, '#efe2c6', INK, 0.01);
    [[-1.15, -0.55], [1.75, 2.35]].forEach(([u0, u1], i) => { prect(x, c, P, u0, 0.3, u1, 2.9, i ? '#b83a52' : '#b83a52', INK, 0.02); for (let k = 0; k < 5; k++) prect(x, c, P, u0 + (u1 - u0) * (k + 0.5) / 5 - 0.01, 0.3, u0 + (u1 - u0) * (k + 0.5) / 5 + 0.01, 2.9, 'rgba(0,0,0,.2)'); });
    abox(x, c, -RX, -RX + 0.3, 0.62, 0.7, -0.95, 1.95, '#efe2c6', 'px'); }
  // RIGHT wall: bookshelf with books, a plant, a trophy, a toy plane
  { const P = WALL.right; abox(x, c, RX - 0.42, RX, 0, 2.5, -1.7, 1.5, '#6a4128', 'nx'); prect(x, c, P, -1.62, 0.08, 1.42, 2.42, '#2a1a22');
    for (let r = 0; r < 5; r++) { const y = 0.08 + r * 0.47; abox(x, c, RX - 0.4, RX - 0.02, y, y + 0.05, -1.66, 1.46, '#8a5834', 'nx');
      let u = -1.58; for (let i = 0; i < 13; i++) { const bw = 0.07 + rnd(r * 17 + i) * 0.1, bh = 0.24 + rnd(r * 11 + i + 4) * 0.16; if (u + bw > 1.38) break; if (r === 1 && i > 6 && i < 10) { u += bw; continue; } if (r === 3 && i < 3) { u += bw; continue; } prect(x, c, P, u, y + 0.05, u + bw, y + 0.05 + bh, ['#e8433a', '#4fb0ff', '#ffd34d', '#8a5cf0', '#4fe3a0', '#ff9ad0', '#f2f0e6'][(r * 3 + i) % 7], INK, 0.008); u += bw + 0.004; } }
    bb(x, c, RX - 0.25, 0.58, 0.4, g => { g.rotate(0); path(g, [[-0.1, 0], [0.1, 0], [0.07, 0.2], [-0.07, 0.2]], '#ff8fb6', INK, 0.02); for (let k = 0; k < 6; k++) { const a = 0.2 + k * 0.5; ell(g, Math.cos(a) * 0.17, 0.3 + Math.sin(a) * 0.2, 0.12, 0.05, k % 2 ? '#2a9a68' : '#38b87c', INK, 0.012, a); } });
    bb(x, c, RX - 0.25, 1.02, -0.9, g => { rbox(g, -0.12, 0, 0.24, 0.06, 0.02, '#4a3a20', INK, 0.015); line(g, [[0, 0.06], [0, 0.18]], '#ffd34d', 0.06); g.beginPath(); g.moveTo(-0.17, 0.5); g.quadraticCurveTo(-0.15, 0.18, 0, 0.18); g.quadraticCurveTo(0.15, 0.18, 0.17, 0.5); g.closePath(); g.fillStyle = '#ffd34d'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.02; g.stroke(); });
    bb(x, c, RX - 0.25, 1.5, 0.9, g => { line(g, [[-0.22, 0.02], [0.24, 0.1]], '#e8e4f0', 0.07); path(g, [[-0.04, 0.05], [0.1, 0.05], [0.0, 0.3]], '#ff5c6c', INK, 0.014); path(g, [[-0.22, 0.04], [-0.16, 0.04], [-0.19, 0.14]], '#ff5c6c', INK, 0.012); }); }
  // BACK wall: pictures, the LED strip behind the TV (constant), string lights
  { const P = WALL.back, wp = (u, v, w, h, g, col) => { prect(x, c, P, u - w / 2 - 0.05, v - h / 2 - 0.05, u + w / 2 + 0.05, v + h / 2 + 0.05, '#e8d4a8', INK, 0.02); prect(x, c, P, u - w / 2, v - h / 2, u + w / 2, v + h / 2, g[0]); prect(x, c, P, u - w / 2, v - h / 2, u + w / 2, v - h / 2 + h * 0.5, g[1]); poly(x, c, [P(u - w / 2, v - h / 2 + h * 0.3), P(u - w * 0.1, v + h * 0.12), P(u + w * 0.18, v - h / 2 + h * 0.3)], col); poly(x, c, [P(u - w * 0.1, v - h / 2 + h * 0.3), P(u + w * 0.22, v + h * 0.02), P(u + w / 2, v - h / 2 + h * 0.3)], mixHex(col, '#000000', 0.2)); };
    wp(-2.55, 1.95, 0.8, 0.62, ['#ffb06a', '#ff5c8a'], '#3a2a70'); wp(2.55, 1.95, 0.8, 0.62, ['#7fd8ff', '#3b6bd8'], '#1f2c68'); wp(-2.55, 1.15, 0.5, 0.4, ['#ffe08a', '#ff9a5a'], '#7a2a60');
    const m = proj(c, P(0, 1.5)); x.save(); x.globalCompositeOperation = 'screen'; glow(x, m[0], m[1], Math.min(1500, 3.4 * c.f / Math.max(0.8, toCam(c, P(0, 1.5))[2])), '#7a4ae8'); x.restore();
    bulbs(x, c, [-RX, 2.78, ZB - 0.1], [0, 2.8, ZB - 0.1], t, 0.3, 12); bulbs(x, c, [0, 2.8, ZB - 0.1], [RX, 2.78, ZB - 0.1], t + 2, 0.3, 12); }
  // REAR wall (behind the couch): two pictures, a round clock, sconces
  { const P = WALL.rear; [[-1.6, 1.9, 0.95, 0.7, '#ff7a59'], [1.6, 1.9, 0.95, 0.7, '#4fe3d8']].forEach(([u, v, w, h, col]) => { prect(x, c, P, u - w / 2 - 0.05, v - h / 2 - 0.05, u + w / 2 + 0.05, v + h / 2 + 0.05, '#e8d4a8', INK, 0.02); prect(x, c, P, u - w / 2, v - h / 2, u + w / 2, v + h / 2, '#1d1640'); const q = proj(c, P(u, v)), r = proj(c, P(u + w * 0.2, v)), rr = Math.abs(r[0] - q[0]); if (toCam(c, P(u, v))[2] > 0.5) { x.fillStyle = col; x.beginPath(); x.arc(q[0], q[1], rr, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); } });
    { const q = toCam(c, P(0, 2.2)); if (q[2] > 0.5) { const s = scr(c, q), r = 0.32 * c.f / q[2]; x.fillStyle = '#fff6ea'; x.beginPath(); x.arc(s[0], s[1], r, 0, 7); x.fill(); x.lineWidth = Math.max(3, r * 0.14); x.strokeStyle = '#e0a93b'; x.stroke(); x.strokeStyle = INK; x.lineWidth = Math.max(2, r * 0.07); x.lineCap = 'round'; x.beginPath(); x.moveTo(s[0], s[1]); x.lineTo(s[0] + r * 0.45, s[1] - r * 0.3); x.moveTo(s[0], s[1]); x.lineTo(s[0] - r * 0.05, s[1] + r * 0.55); x.stroke(); } }
    [-0.7, 0.7].forEach(u => { const q = toCam(c, P(u, 2.1)); if (q[2] > 0.8) { const s = scr(c, q); x.save(); x.globalCompositeOperation = 'screen'; glow(x, s[0], s[1], Math.min(500, 0.9 * c.f / q[2]), '#ffb45a'); x.restore(); } }); }
  // floor lamp (warm, constant) and a plant by the TV wall, a side table with a lamp by the couch
  { const lx = -2.55, lz = ZB - 0.6; shadow(x, c, lx, lz, 0.35); gline(x, c, [[lx, 0, lz], [lx, 1.75, lz]], '#2a2230', 0.05); const v = toCam(c, [lx, 1.95, lz]); if (v[2] > 0.6) { const s = scr(c, v); x.save(); x.globalCompositeOperation = 'screen'; glow(x, s[0], s[1], Math.min(900, 2.6 * c.f / v[2]), '#ffa347'); x.restore(); }
    bb(x, c, lx, 1.7, lz, g => { path(g, [[-0.2, 0], [0.2, 0], [0.13, 0.34], [-0.13, 0.34]], '#ffd58a', INK, 0.03); ell(g, 0, 0.34, 0.13, 0.03, '#fff3c8', INK, 0.02); });
    pool(x, c, lx, lz, 1.5, '255,170,80', 0.28); }
  bb(x, c, 2.65, 0, ZB - 0.55, g => { path(g, [[-0.2, 0], [0.2, 0], [0.26, 0.5], [-0.26, 0.5]], '#c8553a', INK, 0.03); for (let k = 0; k < 9; k++) { const a = 0.3 + k * 0.33; ell(g, Math.cos(a) * 0.4, 0.95 + Math.sin(a) * 0.5, 0.26, 0.09, k % 2 ? '#2a9a68' : '#38b87c', INK, 0.02, a); } });
  motes(x, t, '255,214,170', 14, 0.5);
  if (o.rim !== false) RIM = '#8fd0ff';
  livingTV(x, c, t, tv);
  if (!o.noCouch) { livingCouch(x, c, couch); }
  if (o.table !== false) livingTable(x, c, couch);
}
