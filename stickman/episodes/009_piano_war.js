// Episode 009: PIANO WAR (21 December 2026). Sub War fight, Team Dave against Team Gio, comedy first (owner, 21 Dec: fun first, something
// happens in every shot). Opening fight: a piano hangs over Dave. Gags: (1) his army is one grandpa with a pillow, (2) the piano follows
// him, (3) he dives into the fountain and comes up with a fish on his head. Payoff: he hugs Gio, "it follows ME, remember?", and the piano
// falls on both. Hook H1 (stress: a heavy thing about to fall). The last shot is the first frame again (loop).
// Facts on screen: the channel had 48 subscribers (Windsor youtube, read 21 Dec); the next Sub War battle is 23 December (announced).
// Made in Maravista: SAND beach, HOOP court, PARK fountain (none of them used in the last five episodes).

const TEXT = 'Why is there a PIANO over my head?! It\'s war, Dave. Say Team Gio, or it drops. NEVER! Army, protect me! Is that a pillow? It\'s a HELMET! Fine. I\'ll just walk away. It follows you. Aaaah! The fountain! Is it gone? Nope! Okay, you win. Come here. Hug? Aww, I knew it. It follows ME, remember? Oh nooo! Subscribe! Type your team on YouTube! Send this to a friend! What do we drop on Gio next? Dave. Look up.';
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

// ---------- props, drawn in metres inside a billboard (y up) ----------
function box(g, x0, y0, w, h, r, fill, lw = 0.035, stroke = INK) { g.beginPath(); g.roundRect(x0, y0, w, h, r); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
function piano(g, broken) {
  [-1.02, 0.88].forEach(lx => box(g, lx, 0, 0.14, 0.7, 0.05, '#17131f', 0.025));
  box(g, -1.15, 0.3, 2.3, 1.25, 0.08, '#2a2236', 0.05);
  box(g, -1.22, 1.52, 2.44, 0.16, 0.05, '#41354f', 0.04);
  g.strokeStyle = '#5b4d74'; g.lineWidth = 0.035; g.strokeRect(-0.95, 1.08, 0.85, 0.32); g.strokeRect(0.1, 1.08, 0.85, 0.32);
  box(g, -1.25, 0.6, 2.5, 0.4, 0.05, '#17131f', 0.045);
  g.fillStyle = '#fff'; g.fillRect(-1.13, 0.67, 2.26, 0.25);
  for (let i = 1; i < 18; i++) { const px = -1.13 + i * 2.26 / 18; g.fillStyle = INK; g.fillRect(px - 0.006, 0.67, 0.012, 0.25); if (![3, 7, 10, 14].includes(i)) g.fillRect(px - 0.035, 0.78, 0.07, 0.14); }
  line(g, [[-0.95, 1.46], [0.1, 1.46]], 'rgba(255,255,255,.45)', 0.035);
  if (broken) { line(g, [[-0.3, 1.52], [-0.12, 1.2], [-0.3, 1.05], [-0.1, 0.99]], '#000', 0.035); line(g, [[0.7, 0.6], [0.55, 0.45], [0.75, 0.32]], '#000', 0.035); }
}
function drone(g, cx, cy, t) {
  line(g, [[cx - 0.8, cy + 0.08], [cx + 0.8, cy + 0.08]], INK, 0.1);
  [-0.8, 0.8].forEach((dx, i) => { line(g, [[cx + dx, cy + 0.06], [cx + dx, cy + 0.24]], INK, 0.06); ell(g, cx + dx, cy + 0.25, 0.42, 0.07, 'rgba(225,235,255,.6)', INK, 0.014); const w = 0.4 * Math.abs(Math.sin(t * 37 + i * 2)); line(g, [[cx + dx - w, cy + 0.25], [cx + dx + w, cy + 0.25]], INK, 0.03); });
  box(g, cx - 0.38, cy - 0.16, 0.76, 0.36, 0.14, '#7b5cf0', 0.04);
  ell(g, cx, cy + 0.02, 0.08, 0.08, Math.sin(t * 12) > 0 ? '#ff2f55' : '#ffd21f', INK, 0.02);
}
// Gio's weapon: the piano on a rope under his drone. bottom = height of the piano's underside above the ground; sw = swing
function rig(x, m, wx, wz, bottom, t, o = {}) {
  const s = o.s || 0.9, rope = o.rope === undefined ? 0.9 : o.rope;
  if (!o.noShadow && bottom < 4) shadow(x, m.c, wx, wz, 1.1);
  billboard(x, m.c, [wx, bottom, wz], g => {
    const hook = 1.68 * s + 0.42, top = hook + rope;
    g.save(); g.translate(0, top); g.rotate(o.sw || 0); g.translate(0, -top);
    if (!o.noRope) {
      line(g, [[-0.98 * s, 1.66 * s], [0, hook]], '#7a5230', 0.06); line(g, [[0.98 * s, 1.66 * s], [0, hook]], '#7a5230', 0.06);
      line(g, [[0, hook], [0, top]], '#96693d', 0.075); ell(g, 0, hook, 0.09, 0.09, '#d9d9e2', INK, 0.025);
      if (o.fray > 0) { const my = hook + rope * 0.45, f = o.fray; [[-1, 0.3], [1, 0.45], [-1, -0.25], [1, -0.4]].slice(0, 1 + Math.floor(f * 3.99)).forEach(([sx, sy], i) => line(g, [[0, my + i * 0.04], [sx * 0.14 * (0.5 + f), my + sy * 0.3]], '#e0b070', 0.035)); ell(g, 0, my, 0.05, 0.11 * f, '#ffd21f'); }
    }
    g.save(); g.scale(s, s); piano(g); g.restore();
    if (!o.noDrone) drone(g, 0, top + 0.12, t);
    g.restore();
  });
}
function remote(g, hx, hy, press = 0) {
  box(g, hx - 0.17, hy - 0.08, 0.34, 0.36, 0.06, '#2b2738', 0.03);
  line(g, [[hx + 0.09, hy + 0.28], [hx + 0.17, hy + 0.48]], INK, 0.028); ell(g, hx + 0.17, hy + 0.49, 0.03, 0.03, '#ff2f55');
  ell(g, hx, hy + 0.12 - press * 0.03, 0.105, 0.105 - press * 0.03, '#ff2f55', INK, 0.028);
}
function sandwich(g, cx, cy, rot = 0, s = 1) {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(s, s);
  path(g, [[-0.26, -0.05], [0.26, -0.05], [0, 0.27]], '#f2c377', INK, 0.035);
  line(g, [[-0.25, -0.08], [-0.09, -0.03], [0.06, -0.1], [0.24, -0.05]], '#58b947', 0.075); ell(g, 0.06, -0.085, 0.09, 0.032, '#e8383f');
  path(g, [[-0.26, -0.11], [0.26, -0.11], [0.24, -0.18], [-0.24, -0.18]], '#f2c377', INK, 0.03);
  g.restore();
}
function pillow(g, cx, cy, rot = 0, sq = 1) {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(1, sq);
  g.beginPath(); g.moveTo(-0.6, 0.27); g.quadraticCurveTo(0, 0.17, 0.6, 0.27); g.quadraticCurveTo(0.48, 0, 0.6, -0.27); g.quadraticCurveTo(0, -0.17, -0.6, -0.27); g.quadraticCurveTo(-0.48, 0, -0.6, 0.27); g.closePath();
  g.fillStyle = '#fff'; g.fill(); g.lineWidth = 0.045; g.strokeStyle = INK; g.stroke();
  [-0.24, 0, 0.24].forEach(px => line(g, [[px, -0.17], [px, 0.17]], '#8fc7ff', 0.055));
  g.restore();
}
function fish(g, cx, cy, rot) {
  g.save(); g.translate(cx, cy); g.rotate(rot);
  path(g, [[0.28, 0], [0.52, 0.18], [0.52, -0.18]], '#ff7a30', INK, 0.035); ell(g, 0, 0, 0.33, 0.17, '#ff9d3a', INK, 0.04);
  ell(g, -0.16, 0.04, 0.06, 0.06, '#fff', INK, 0.018); ell(g, -0.17, 0.04, 0.026, 0.026, INK); line(g, [[-0.32, -0.04], [-0.24, -0.06]], INK, 0.025);
  g.restore();
}
// ---------- screen-space effects ----------
function hearts(x, px, py, t, t0) {
  for (let i = 0; i < 5; i++) { const u = (t - t0 - i * 0.14) / 1.1; if (u <= 0 || u > 1) continue; const qx = px + Math.sin(i * 2.3 + u * 5) * 130 + (i - 2) * 60, qy = py - u * 420, r = 34 + i % 2 * 14;
    x.save(); x.translate(qx, qy); x.globalAlpha = 1 - u * u; x.beginPath(); x.moveTo(0, r * 0.9); x.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.7, -r * 1.2, 0, -r * 0.35); x.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.5, -r * 0.1, 0, r * 0.9); x.closePath(); x.fillStyle = '#ff5c8a'; x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); x.restore(); }
}
function keys(x, px, py, k, n = 16) {
  if (k <= 0 || k > 1.2) return;
  for (let i = 0; i < n; i++) { const a = Math.PI * (0.05 + rnd(i) * 0.9), v = 520 + rnd(i + 4) * 700; const qx = px + Math.cos(a) * v * k, qy = py - Math.sin(a) * v * k + 1000 * k * k;
    x.save(); x.translate(qx, qy); x.rotate(i + k * 14 * (rnd(i + 2) - 0.5)); x.fillStyle = i % 4 === 0 ? '#17131f' : '#fff'; x.beginPath(); x.roundRect(-17, -54, 34, 108, 8); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.restore(); }
}
function feathers(x, px, py, k) {
  if (k <= 0 || k > 1) return;
  for (let i = 0; i < 18; i++) { const a = rnd(i) * 6.283, v = 140 + rnd(i + 1) * 330; const qx = px + Math.cos(a) * v * k, qy = py + Math.sin(a) * v * k * 0.7 + 260 * k * k;
    ell(x, qx, qy, 30 * (1 - k * 0.4), 11, '#fff', INK, 3, i + k * 7); }
}
function drops(x, px, py, t, n = 14) {
  for (let i = 0; i < n; i++) { const u = (t * 1.6 + rnd(i)) % 1; ell(x, px + (rnd(i + 2) - 0.5) * 300, py + u * 380 * (0.6 + rnd(i + 3)), 9, 17, BLUE, INK, 3); }
}
function ripples(x, px, py, t) {
  for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; x.globalAlpha = 1 - u; ell(x, px, py, 80 + u * 240, 16 + u * 36, null, '#ffffff', 10); }
  x.globalAlpha = 1; ell(x, px, py + 4, 120, 22, 'rgba(235,250,255,.85)');
}
function water(x, px, py, k) { // the big splash
  if (k <= 0 || k > 1) return;
  splash(x, px, py, k, '#bfeaff'); splash(x, px + 40, py - 20, k * 0.8, '#ffffff');
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, h = (1 - Math.abs(u) * 0.5) * 420 * Math.sin(Math.min(1, k * 1.3) * Math.PI); line(x, [[px + u * 70, py], [px + u * 170, py - h * 0.6], [px + u * 240, py - h]], '#e6f8ff', 34 * (1 - k * 0.6)); }
}
function flag(x, m, mark, col, a1, a2, t, dr = 0, hgt = 2.7, sz = 1) {
  const p = mvAt(m, mark), q = at2(m, p, dr), a = proj(m.c, [q[0], p.y, q[1]]), b = proj(m.c, [q[0], p.y + hgt, q[1]]), h = a[1] - b[1]; if (h <= 0) return;
  line(x, [a, b], INK, h * 0.032 * sz); const fw = h * 0.72 * sz, fh = h * 0.34 * sz, wv = s => Math.sin(t * 7 + s * 2.4) * fh * 0.09;
  x.beginPath(); x.moveTo(b[0], b[1]); x.quadraticCurveTo(b[0] + fw * 0.5, b[1] + wv(1) * 2, b[0] + fw, b[1] + wv(2)); x.lineTo(b[0] + fw, b[1] + fh + wv(2)); x.quadraticCurveTo(b[0] + fw * 0.5, b[1] + fh + wv(1) * 2, b[0], b[1] + fh); x.closePath();
  x.fillStyle = col; x.fill(); x.lineWidth = h * 0.018 * sz; x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#fff'; x.font = `700 ${fh * 0.38}px P`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a1, b[0] + fw / 2, b[1] + fh * 0.3, fw * 0.9); x.fillText(a2, b[0] + fw / 2, b[1] + fh * 0.72, fw * 0.9); x.textBaseline = 'alphabetic';
  ell(x, b[0], b[1], h * 0.03, h * 0.03, '#ffd21f', INK, 5);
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
// the three things that might drop next
function cake(x, px, py, k) { if (k <= 0) return; x.save(); x.translate(px, py); const s = back(k); x.scale(s, s);
  [[-110, 10, 220, 90], [-80, -60, 160, 70]].forEach(([a, b, w, h]) => { x.fillStyle = '#ffb3cf'; x.beginPath(); x.roundRect(a, b, w, h, 18); x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); line(x, [[a + 14, b + 20], [a + w - 14, b + 20]], '#fff', 14); });
  line(x, [[0, -60], [0, -110]], '#4ff0e0', 18); ell(x, 0, -132, 14, 24, '#ffd21f', INK, 6); x.restore(); }
function whale(x, px, py, k) { if (k <= 0) return; x.save(); x.translate(px, py); const s = back(k); x.scale(s, s);
  path(x, [[80, 10], [175, -70], [160, 10], [185, 70]], '#3a7bff', INK, 9); ell(x, -10, 15, 120, 80, '#3a7bff', INK, 10); ell(x, -20, 58, 90, 30, '#cfe2ff'); ell(x, -75, -5, 18, 18, '#fff', INK, 6); ell(x, -78, -5, 7, 7, INK); line(x, [[-110, 30], [-60, 44]], INK, 7);
  [-24, 0, 24].forEach(a => line(x, [[-20, -66], [-20 + a, -110], [-20 + a * 2, -100]], '#8fd8ff', 11)); x.restore(); }
function cow(x, px, py, k) { if (k <= 0) return; x.save(); x.translate(px, py); const s = back(k); x.scale(s, s);
  [-1, 1].forEach(d => { path(x, [[d * 60, -70], [d * 105, -125], [d * 90, -55]], '#f2d9a0', INK, 7); ell(x, d * 108, -35, 40, 24, '#fff', INK, 8, d * 0.5); });
  ell(x, 0, -10, 90, 92, '#fff', INK, 10); ell(x, -45, -45, 34, 28, '#17131f'); ell(x, 0, 48, 72, 44, '#ffb3b3', INK, 9); ell(x, -25, 48, 9, 13, INK); ell(x, 25, 48, 9, 13, INK); [-1, 1].forEach(d => { ell(x, d * 32, -18, 17, 17, '#fff', INK, 6); ell(x, d * 32, -16, 8, 8, INK); }); x.restore(); }

// ---------- people ----------
const gioAt = (x, m, wx, wz, o, wy = 0) => actor(x, m.c, wx, wz, Object.assign({ style: 'buddy' }, o), wy);
const daveAt = (x, m, wx, wz, o, wy = 0) => actor(x, m.c, wx, wz, Object.assign({ style: 'dave' }, o), wy);
const OPEN = [[-0.62, 1.12, -0.98, 1.3], [0.62, 1.12, 0.98, 1.3]];
const HUGR = [[-0.1, 0.95, 0.35, 1.05], [0.5, 1.0, 0.72, 0.9]], HUGL = [[-0.5, 1.0, -0.72, 0.9], [0.1, 0.95, -0.35, 1.05]];

// Dave on his beach towel with a sandwich
function beachDave(x, m, t, o = {}) {
  const p = mvAt(m, 'dave');
  billboard(x, m.c, [p.x, p.y, p.z], g => {
    ell(g, 0, 0.03, 1.0, 0.2, '#16b8b0', INK, 0.035); ell(g, 0, 0.03, 0.78, 0.14, null, '#fff', 0.05);
    [[-1, 0], [1, 0]].forEach(([d]) => { line(g, [[d * 0.15, 0.2], [d * 0.45, 0.3], [d * 0.72, 0.1]], INK, 0.085); ell(g, d * 0.78, 0.1, 0.13, 0.08, INK); });
  });
  daveAt(x, m, p.x, p.z, Object.assign({ sit: true, noShadow: true, arms: [[-0.45, 0.85, -0.5, 0.62], [0.55, 0.95, 0.45, 1.2]], hold: (g, a) => { if (!o.noFood) sandwich(g, a[1][2] + 0.02, a[1][3] + 0.1, -0.2); } }, o), p.y - 0.42);
  return p;
}
const hookScene = (x, m, t, o = {}) => {
  flag(x, m, 'flagD', '#16b8b0', 'TEAM', 'DAVE', t, 0.05, 1.9); flag(x, m, 'flagG', '#7b5cf0', 'TEAM', 'GIO', t + 1, -1.0, 1.9);
  const b = mvAt(m, 'bags'); sandbags(x, m.c, b.x, b.z, 3);
  const p = beachDave(x, m, t, o.dave);
  rig(x, m, p.x, p.z - 0.05, o.bottom, t, { sw: o.sw, fray: o.fray });
  return p;
};
// Gio with the remote at his mark
function gioRemote(x, m, t, o = {}, mark = 'gio', dx = 0, dz = 0) {
  const p = mvAt(m, mark);
  gioAt(x, m, p.x + dx, p.z + dz, Object.assign({ mood: 'smug', look: [-0.8, 0], arms: [[-0.36, 0.88, -0.38, 0.62], [0.46, 0.92, 0.5, 1.12]], hold: (g, a) => remote(g, a[1][2], a[1][3], o.press || 0) }, o), p.y);
  return p;
}
// the two of them stuck in the fallen piano
function wreck(x, m, t, o = {}) {
  const p = mvAt(m, 'mid');
  shadow(x, m.c, p.x, p.z, 1.3);
  billboard(x, m.c, [p.x, p.y, p.z], g => {
    g.save(); g.rotate(o.tilt || 0); piano(g, true);
    const head = (dx, style, extra) => { g.save(); g.beginPath(); g.rect(dx - 0.9, 1.63, 2.0, 1.9); g.clip(); g.translate(dx, 0.5); guy(g, Object.assign({ style }, extra)); g.restore(); };
    head(-0.56, 'dave', Object.assign({ mood: 'dizzy', pose: 'idle' }, o.dave));
    head(0.56, 'buddy', Object.assign({ mood: 'dizzy', pose: 'idle' }, o.gio));
    // Gio's new teeth are piano keys
    box(g, 0.56 - 0.17, 1.8, 0.34, 0.14, 0.03, '#fff', 0.022); for (let i = 1; i < 5; i++) g.fillStyle = INK, g.fillRect(0.39 + i * 0.068 - 0.014, 1.86, 0.028, 0.08);
    g.restore();
  });
  return p;
}
const scr3 = (m, p, h = 0, dx = 0) => proj(m.c, [p.x + dx, p.y + h, p.z]);
// the water line of the fountain basin on screen: nothing below it is drawn, so Dave is inside the basin
function inPool(x, m, fn) { const r = mvAt(m, 'rim'), y = proj(m.c, [r.x, r.y + 0.86, r.z])[1]; x.save(); x.beginPath(); x.rect(-200, -400, 1500, y + 400); x.clip(); fn(); x.restore(); return y; }

// a shot: plate and overlay, with an optional punch zoom or shake applied to both
const SH = (name, from, f, o = {}) => ({ from, name, capY: o.capY, draw(t, lt, k) {
  const m = mv(name, k), z = o.zoom ? o.zoom(t, lt, k) : 1, q = o.shake ? o.shake(t, lt, k) : 0;
  const wrap = (x, fn) => { x.save(); const s = z + Math.abs(q) / 400; x.translate(540 + q * Math.sin(t * 83), 1000 + q * Math.cos(t * 71)); x.scale(s, s); x.translate(-540, -1000); fn(); x.restore(); };
  return { c: m.c, bg: x => wrap(x, () => mvPlate(x, m)), fg: x => wrap(x, () => f(x, m, t, lt, k)) };
} });

const punchIn = (t0, a = 0.08) => t => 1 + a * ease(clamp((t - t0) / 0.2));
const hit = (tFn, a = 34, d = 0.5) => t => { const u = (t - tFn()) / d; return u > 0 && u < 1 ? a * (1 - u) : 0; };
const fallT = () => at('Oh nooo') + 0.5; // the moment the piano lands

episode({
  title: 'WHOSE PIANO?!',
  titleEnd: 2.3,
  tail: 0.45,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: [['PIANO', '#ffe04d'], ['Team Gio', '#cdb4ff'], ['NEVER', '#ff6b6b'], ['HELMET', '#ffe04d'], ['It follows ME remember', '#7ff0e6'], ['Type your team on YouTube', '#7ff0e6'], ['Look up', '#ff6b6b']],
  shots: [
    // ----- beach: the war starts -----
    SH('hook', 0, (x, m, t, lt, k) => { const p = hookScene(x, m, t, { bottom: 2.3 + shake(t, 0.03, 5), sw: shake(t, 0.07, 3.6), fray: 0.3, dave: { mood: 'shock', look: [0.1, 0.9], bob: Math.abs(Math.sin(t * 13)) * 0.02 } }); }, { capY: 1610 }),
    SH('drop', WI('a piano'), (x, m, t, lt) => { const u = ease(clamp(lt / 0.22)); const p = hookScene(x, m, t, { bottom: lerp(2.35, 1.82, u) + shake(t, 0.03, 30) * (1 - clamp(lt)), sw: shake(t, 0.05, 6), fray: 0.55, dave: { mood: 'shock', pose: 'panic', arms: undefined, noFood: true, look: [0, 0.9] } }); const q = scr3(m, p, 1.3); if (lt > 0.02) { const fu = clamp(lt / 0.8); billboard(x, m.c, [p.x + 0.5 + fu * 1.0, 1.2 + Math.sin(fu * 3.14) * 1.3, p.z - 0.5], g => sandwich(g, 0, 0, t * 9, 1.4)); } burst(x, q[0] - 260, q[1] - 30, 'BOING', 0.6, clamp(lt / 0.8)); }, { shake: (t, lt) => lt < 0.35 ? 18 * (1 - lt / 0.35) : 0, capY: 1610 }),
    SH('gio', WI('Its war'), (x, m, t, lt, k) => { const u = clamp(lt / 1.0); const p = mvAt(m, 'gio'); flag(x, m, 'flagG', '#7b5cf0', 'TEAM', 'GIO', t, 0.55, 3.0, 0.62); const q = at2(m, p, lerp(1.3, 0, easeOut(u))); gioRemote(x, m, t, { walk: u < 1 ? t * 11 : undefined, mood: 'smug', look: [-0.6, 0] }, 'gio', q[0] - p.x, q[1] - p.z); txt(x, 'IT\'S WAR', 540, 400, 150, '#cdb4ff', pop(t, at('Its war') + 0.05), -0.04); }),
    SH('thumb', WI('Say Team'), (x, m, t, lt) => { const press = 0.5 + 0.5 * Math.sin(t * 10); gioRemote(x, m, t, { press, mood: 'smug', look: [0, 0.1], tilt: -0.05 }); card(x, 'SAY "TEAM GIO"', 540, 440, 84, '#7b5cf0', '#fff', pop(t, at('Say Team') + 0.05), -0.03); const g0 = mvAt(m, 'gio'); billboard(x, m.c, [g0.x, g0.y, g0.z], g => { for (let i = 0; i < 5; i++) { const a = -1.5 + i * 0.6 + Math.sin(t * 9) * 0.12; line(g, [[0.52 + Math.cos(a) * 0.23, 1.22 + Math.sin(a) * 0.23], [0.52 + Math.cos(a) * 0.33, 1.22 + Math.sin(a) * 0.33]], '#ff2f55', 0.042); } }); }),
    SH('fray', WI('or it'), (x, m, t, lt) => { const u = clamp(lt / 0.7); const p = mvAt(m, 'dave'); beachDave(x, m, t, { mood: 'shock', look: [0, 0.9], noFood: true, pose: 'panic', arms: undefined }); rig(x, m, p.x, p.z - 0.05, 2.2 - 0.25 * ease(u) + shake(t, 0.035, 40), t, { sw: shake(t, 0.06, 9), fray: 0.5 + 0.5 * u }); txt(x, 'SNAP?!', 540, 420, 150, '#ff6b6b', pop(t, at('or it') + 0.25), shake(t, 0.04, 24)); }),
    SH('never', WI('NEVER'), (x, m, t, lt) => { const u = clamp((lt - 0.06) / 0.22); const d = mvAt(m, 'dave'), g = mvAt(m, 'gio'); const up = Math.sin(clamp(lt / 0.55) * 3.14) * 0.45; gioRemote(x, m, t, u < 1 ? { mood: 'smug', look: [-1, 0] } : { mood: 'shock', look: [0, 0], tilt: shake(t, 0.08, 20), rot: -0.14 * clamp((t - at('NEVER') - 0.28) / 0.15) }); daveAt(x, m, d.x, d.z, { mood: 'angry', pose: lt < 0.12 ? 'wave' : 'point', look: [1, 0], tilt: -0.08 }, up); rig(x, m, d.x, d.z - 0.05, 2.45, t, { sw: shake(t, 0.05, 5), fray: 0.8 }); if (u < 1) billboard(x, m.c, [lerp(d.x + 0.4, g.x, u), 1.35 + Math.sin(u * 3.14) * 0.35 + up * (1 - u), lerp(d.z, g.z, u) + 0.1 * u], q => sandwich(q, 0, 0, t * 16, 1.5)); else { billboard(x, m.c, [g.x, g.y + 1.52, g.z + 0.05], q => sandwich(q, 0, 0, 0.5, 1.7)); const q = scr3(m, g, 1.55); burst(x, q[0] - 40, q[1] - 260, 'SPLAT', 0.75, clamp((t - at('NEVER') - 0.26) / 0.7)); } }),
    SH('army', WI('Army'), (x, m, t, lt) => { const d = mvAt(m, 'dave'), pa = mvAt(m, 'pa'); const u = clamp(lt / 0.62); const [px, pz] = at2(m, pa, lerp(-2.4, 0, easeOut(u))); daveAt(x, m, d.x, d.z, { mood: 'angry', pose: 'point', look: [-1, 0], flip: false }); gioRemote(x, m, t, { mood: 'smug', look: [-1, 0] }); if (u < 1) puffs(x, m.c, px - 0.3, 0.15, pz, t * 1.4, '225,200,160'); actor(x, m.c, px, pz, { style: 'grandpa', walk: u < 1 ? t * 17 : undefined, mood: 'effort', arms: [[-0.4, 1.3, -0.25, 1.95], [0.4, 1.3, 0.25, 1.95]], hold: g => pillow(g, 0, 2.16, shake(t, 0.08, 15)) }, pa.y); card(x, 'ARMY: 48 SUBS', 540, 430, 84, '#16b8b0', '#fff', pop(t, at('Army') + 0.05), -0.02); }),
    SH('slam', WI('me'), (x, m, t, lt) => { const d = mvAt(m, 'dave'), pa = mvAt(m, 'pa'); const u = ease(clamp((lt - 0.05) / 0.22)); actor(x, m.c, pa.x + 0.15, pa.z, { style: 'grandpa', mood: 'happy', arms: [[0.0, 1.45, 0.35, 1.95], [0.55, 1.35, 0.8, 1.85]] }, pa.y); daveAt(x, m, d.x, d.z, { mood: u >= 1 ? 'effort' : 'worried', pose: 'hips', crouch: u >= 1 ? Math.max(0, 0.22 - (lt - 0.27)) : 0, look: [-0.5, 0.6] }); const cr = u >= 1 ? Math.max(0, 0.22 - (lt - 0.27)) : 0; billboard(x, m.c, [lerp(d.x - 0.7, d.x, u), lerp(2.7, 2.14, u) - cr + d.y, d.z + 0.02], g => pillow(g, 0, 0, lerp(-0.6, 0.06, u), u >= 1 ? 0.82 + Math.min(0.18, (lt - 0.27) * 0.6) : 1)); const q = scr3(m, d, 2.2); feathers(x, q[0], q[1], clamp((lt - 0.27) / 0.8)); burst(x, q[0] + 250, q[1] - 90, 'FWUMP', 0.62, clamp((lt - 0.27) / 0.75)); }),
    SH('pillowq', WI('Is that'), (x, m, t, lt) => { const d = mvAt(m, 'dave'); daveAt(x, m, d.x, d.z, { mood: 'smug', pose: 'hips', look: [1, 0] }); billboard(x, m.c, [d.x, d.y + 2.14, d.z + 0.02], g => pillow(g, 0, 0, 0.06)); gioRemote(x, m, t, { mood: 'laugh', look: [-1, 0], tilt: shake(t, 0.14, 13), bob: Math.abs(Math.sin(t * 13)) * 0.09, pose: 'belly', arms: undefined }); const q = scr3(m, mvAt(m, 'gio'), 1.55); billboard(x, m.c, [mvAt(m, 'gio').x + 0.2, mvAt(m, 'gio').y + 1.15, mvAt(m, 'gio').z + 0.06], g => sandwich(g, 0, -((lt * 0.5)), 0.6 + lt, 1.0)); txt(x, 'HA HA HA', 540, 420, 130, '#ffe04d', pop(t, at('Is that') + 0.1), shake(t, 0.05, 18)); }),
    SH('helmet', WI('Its a helmet'), (x, m, t, lt) => { const d = mvAt(m, 'dave'), pa = mvAt(m, 'pa'); const b = clamp((lt - 0.38) / 0.16); const down = b > 0 && b < 1 ? Math.sin(b * 3.14) : 0; flag(x, m, 'flagD', '#16b8b0', 'TEAM', 'DAVE', t, 0.5); actor(x, m.c, pa.x, pa.z, { style: 'grandpa', mood: 'happy', pose: 'thumb', bob: Math.abs(Math.sin(t * 8)) * 0.05 }, pa.y); daveAt(x, m, d.x, d.z, { mood: down > 0.2 ? 'dizzy' : 'happy', pose: 'thumb', look: [0, 0.2], crouch: down * 0.18 }); billboard(x, m.c, [d.x, d.y + 2.14 - down * 0.18, d.z + 0.02], g => pillow(g, 0, 0, 0.05, 1 - down * 0.4)); rig(x, m, d.x, d.z - 0.04, 2.95 - 0.55 * (lt < 0.38 ? Math.pow(lt / 0.38, 2) : Math.max(0, 1 - (lt - 0.38) * 2.4)), t, { s: 0.72, rope: 0.6, sw: shake(t, 0.05, 6) }); const q = scr3(m, d, 2.4); if (b > 0) dizzyStars(x, q[0], q[1] + 40, 190, t); burst(x, q[0] + 270, q[1] - 40, 'BONK', 0.62, clamp((lt - 0.4) / 0.7)); }, { shake: (t, lt) => lt > 0.38 && lt < 0.65 ? 14 : 0 }),
    // ----- basketball court: the piano follows him -----
    SH('walk', WI('Fine'), (x, m, t, lt, k) => { const d = mvAt(m, 'dave'); const dx = lerp(-0.45, 0.85, k); const p = d; const a = at2(m, d, -dx); const b = at2(m, d, -dx + 0.55); daveAt(x, m, a[0], a[1], { walk: t * 9, mood: 'happy', look: [-1, 0.2], pose: 'idle', flip: true, bob: Math.abs(Math.sin(t * 9)) * 0.04 }); billboard(x, m.c, [a[0], p.y + 2.14, a[1] + 0.02], g => pillow(g, 0, 0, shake(t, 0.08, 9))); rig(x, m, b[0], b[1], 2.35 + shake(t, 0.05, 5), t, { s: 0.75, rope: 0.6, sw: 0.14 + shake(t, 0.05, 6) }); [0, 1, 2].forEach(i => { const u = (t * 1.1 + i / 3) % 1; const q = proj(m.c, [a[0], p.y + 1.7 + u * 0.7, a[1]]); txt(x, '♪', q[0] - 170 - i * 30, q[1], 90, '#fff', 0.9 - u * 0.4, Math.sin(t * 4 + i) * 0.3); }); }, { capY: 1630 }),
    SH('follow', WI('It follows'), (x, m, t, lt, k) => { const far = mvAt(m, 'far'); const R = [Math.cos(m.c.yaw), -Math.sin(m.c.yaw)]; const u = -0.75 + Math.sin(t * 2.6) * 0.75; const fx = far.x + R[0] * u, fz = far.z + R[1] * u; daveAt(x, m, fx, fz, { walk: t * 16, mood: 'worried', pose: 'panic', look: [0, 0.8] }); rig(x, m, fx, fz, 2.4, t, { s: 0.75, rope: 0.6, sw: -Math.cos(t * 2.6) * 0.18 }); gioRemote(x, m, t, { mood: 'laugh', look: [0, 0.2], tilt: shake(t, 0.1, 9), arms: [[-0.2, 0.9, 0.22 + shake(t, 0.08, 14), 1.15], [0.45, 0.92, 0.45 + shake(t, 0.06, 14), 1.14]], press: 0.5 + 0.5 * Math.sin(t * 13) }, 'gio', RT(m)[0] * 0.5, RT(m)[1] * 0.5); }),
    SH('run', WI('Aaaah'), (x, m, t, lt, k) => { const d = mvAt(m, 'dave'); const R = RT(m); const u = lerp(0.35, -0.75, clamp(lt / 0.7)); const a = at2(m, d, u), b = at2(m, d, u + 0.95, 0.3); speedLines(x, 0.85, t); puffs(x, m.c, a[0] + R[0] * 0.5, 0.1, a[1] + R[1] * 0.5, t * 2, '235,215,190'); rig(x, m, b[0], b[1], 1.55 + shake(t, 0.08, 9), t, { s: 0.8, rope: 0.7, sw: 0.3 + shake(t, 0.08, 11) }); daveAt(x, m, a[0], a[1], { walk: t * 24, mood: 'shock', pose: 'panic', look: [1, 0.6], lean: -0.12, tilt: -0.12 }, Math.abs(Math.sin(t * 24)) * 0.1); txt(x, 'AAAAH!', 540, 400, 170, '#ff6b6b', pop(t, at('Aaaah')), shake(t, 0.06, 30)); }, { shake: () => 8 }),
    // ----- the fountain -----
    SH('jump', WI('fountain'), (x, m, t, lt) => { const pool = mvAt(m, 'pool'), rim = mvAt(m, 'rim'); const u = clamp(lt / 0.62); const R = RT(m); const [sx, sz] = at2(m, pool, 1.7, -1.0); const wx = lerp(sx, pool.x, u), wz = lerp(sz, pool.z, u); const wy = 0.4 + Math.sin(u * 3.14) * 1.9 - u * u * 1.8; gioRemote(x, m, t, { mood: 'smug', look: [-1, 0] }, 'side'); rig(x, m, wx + R[0] * 1.1, wz + R[1] * 1.1, 2.6, t, { s: 0.8, rope: 0.6, sw: 0.22, noShadow: true }); const wl = inPool(x, m, () => daveAt(x, m, wx, wz, { rot: -u * 2.4, pose: 'fly', mood: 'shock', noShadow: true }, wy)); const q = proj(m.c, [pool.x, pool.y + 0.86, pool.z]); water(x, q[0], wl, clamp((lt - 0.55) / 0.55)); burst(x, q[0] - 60, wl - 440, 'SPLASH!', 0.8, clamp((lt - 0.6) / 0.6)); }, { shake: (t, lt) => lt > 0.55 && lt < 0.85 ? 16 : 0 }),
    SH('gone', WI('Is it gone'), (x, m, t, lt) => { const pool = mvAt(m, 'pool'); const u = ease(clamp(lt / 0.45)); const wl = proj(m.c, [pool.x, pool.y + 0.86, pool.z]); const y = inPool(x, m, () => { const wy = lerp(-1.4, -0.12, u) + shake(t, 0.03, 5); daveAt(x, m, pool.x, pool.z, { mood: 'worried', look: [Math.sin(t * 6), 0.1], noShadow: true, pose: 'idle' }, wy); billboard(x, m.c, [pool.x, pool.y + wy + 2.2, pool.z], g => fish(g, 0, 0.02, shake(t, 0.22, 11))); }); ripples(x, wl[0], y, t); drops(x, wl[0], y - 330, t, 7); }),
    SH('nope', WI('Nope'), (x, m, t, lt) => { const pool = mvAt(m, 'pool'); const wl = proj(m.c, [pool.x, pool.y + 0.86, pool.z]); gioRemote(x, m, t, { mood: 'laugh', look: [-1, 0.2], bob: Math.abs(Math.sin(t * 12)) * 0.1, press: 0.5 + 0.5 * Math.sin(t * 16) }, 'side'); const y = inPool(x, m, () => { daveAt(x, m, pool.x, pool.z, { mood: 'shock', look: [0, 0.9], noShadow: true }, -0.12); billboard(x, m.c, [pool.x, pool.y + 2.08, pool.z], g => fish(g, 0, 0.02, shake(t, 0.25, 14))); }); rig(x, m, pool.x, pool.z + 0.05, lerp(3.6, 2.45, ease(clamp(lt / 0.3))) + shake(t, 0.03, 6), t, { s: 0.9, rope: 0.6, sw: shake(t, 0.05, 4), noShadow: true }); ripples(x, wl[0], y, t); txt(x, 'NOPE!', 800, 1000, 130, '#cdb4ff', pop(t, at('Nope')), -0.1); }, { capY: 1650 }),
    SH('win', WI('Okay you'), (x, m, t, lt) => { const pool = mvAt(m, 'pool'), side = mvAt(m, 'side'); const u = clamp(lt / 0.6); const R = [Math.cos(m.c.yaw), -Math.sin(m.c.yaw)]; const ex = side.x - R[0] * 1.3, ez = side.z - R[1] * 1.3; const wx = lerp(pool.x, ex, u), wz = lerp(pool.z, ez, u), wy = u < 1 ? lerp(-0.1, 0, u) + Math.sin(u * 3.14) * 1.5 : 0; gioRemote(x, m, t, { mood: u >= 1 ? 'happy' : 'smug', look: [-1, 0] }, 'side'); const paint = () => { daveAt(x, m, wx, wz, { mood: u >= 1 ? 'worried' : 'effort', pose: u >= 1 ? 'idle' : 'fly', look: [1, -0.2], rot: u < 1 ? shake(u, 0.3, 6) : 0, noShadow: u < 1 }, wy); billboard(x, m.c, [wx, wy + 2.1, wz], g => fish(g, 0, 0.02, shake(t, 0.25, 9))); }; if (u < 0.45) inPool(x, m, paint); else paint(); const q = proj(m.c, [wx, wy + 1.5, wz]); drops(x, q[0], q[1], t); if (u >= 1) { const fq = proj(m.c, [wx, 0, wz]); ell(x, fq[0], fq[1], 210, 42, 'rgba(120,200,255,.6)', '#fff', 8); } txt(x, 'YOU WIN...', 540, 420, 120, '#fff', pop(t, at('you win')), -0.03); }),
    SH('hug', WI('Come here'), (x, m, t, lt) => { const d = mvAt(m, 'dave'); daveAt(x, m, d.x, d.z, { mood: 'happy', arms: OPEN, look: [1, 0], tilt: 0.06, bob: Math.abs(Math.sin(t * 7)) * 0.04 }); billboard(x, m.c, [d.x, d.y + 2.1, d.z + 0.02], g => fish(g, 0, 0.02, shake(t, 0.18, 8))); const q = scr3(m, d, 1.4); drops(x, q[0], q[1], t, 8); txt(x, 'HUG?', 540, 420, 170, '#ff9ac0', pop(t, at('Hug')), 0.04); hearts(x, q[0] + 60, q[1] - 200, t, at('Hug') - 0.2); }),
    SH('aww', WI('Aww'), (x, m, t, lt) => { const d = mvAt(m, 'dave'), g = mvAt(m, 'gio'), mid = mvAt(m, 'mid'); const u = ease(clamp(lt / 0.65)); daveAt(x, m, d.x, d.z, { mood: 'happy', arms: u < 1 ? OPEN : HUGR, look: [1, 0] }); billboard(x, m.c, [d.x, d.y + 2.1, d.z + 0.02], q => fish(q, 0, 0.02, shake(t, 0.18, 8))); const R = [Math.cos(m.c.yaw), -Math.sin(m.c.yaw)]; const gx = d.x + R[0] * lerp(2.6, 0.78, u), gz = d.z + R[1] * lerp(2.6, 0.78, u); gioAt(x, m, gx, gz, { walk: u < 1 ? t * 14 : undefined, mood: 'laugh', arms: u < 1 ? OPEN : HUGL, tilt: u >= 1 ? -0.1 : 0 }); const q = proj(m.c, [(d.x + gx) / 2, 2.0, (d.z + gz) / 2]); hearts(x, q[0], q[1], t, at('Aww')); txt(x, 'AWW!', 540, 420, 150, '#cdb4ff', pop(t, at('Aww') + 0.1), -0.05); }),
    SH('glide', WI('It follows', 2), (x, m, t, lt) => { const d = mvAt(m, 'dave'), mid = mvAt(m, 'mid'); const R = [Math.cos(m.c.yaw), -Math.sin(m.c.yaw)]; const gx = d.x + R[0] * 0.78, gz = d.z + R[1] * 0.78; const u = ease(clamp(lt / 0.42)); const cx = (d.x + gx) / 2, cz = (d.z + gz) / 2; daveAt(x, m, d.x, d.z, { mood: 'smug', arms: HUGR, look: [0.3, 0.6] }); billboard(x, m.c, [d.x, d.y + 2.1, d.z + 0.02], q => fish(q, 0, 0.02, 0.1)); gioAt(x, m, gx, gz, { mood: 'laugh', arms: HUGL, tilt: -0.1 }); rig(x, m, cx + R[0] * lerp(-2.0, 0, u), cz + R[1] * lerp(-2.0, 0, u), 2.55 + shake(t, 0.03, 8), t, { s: 0.85, rope: 0.6, sw: -0.2 * (1 - u) + shake(t, 0.03, 5), noShadow: u < 0.8 }); }, { capY: 1650 }),
    SH('me', WI('ME remember'), (x, m, t, lt) => { const d = mvAt(m, 'dave'); daveAt(x, m, d.x, d.z, { mood: 'smug', arms: HUGR, look: [0, 0], shades: clamp(lt / 0.3), tilt: -0.06 }); billboard(x, m.c, [d.x, d.y + 2.1, d.z + 0.02], q => fish(q, 0, 0.02, 0.1 + shake(t, 0.1, 9))); const R = [Math.cos(m.c.yaw), -Math.sin(m.c.yaw)]; gioAt(x, m, d.x + R[0] * 0.95, d.z + R[1] * 0.95, { mood: t > at('remember') ? 'shock' : 'laugh', arms: HUGL, look: [0, t > at('remember') ? 0.9 : 0] }); txt(x, 'IT FOLLOWS ME', 540, 370, 110, '#7ff0e6', pop(t, at('ME remember') + 0.05), -0.02); const q = scr3(m, d, 2.0); sparkle(x, q[0] + 170, q[1] + 60, 40, t); }, { zoom: punchIn(0, 0) }),
    SH('fall', WI('Oh nooo'), (x, m, t, lt) => { const d = mvAt(m, 'dave'), mid = mvAt(m, 'mid'); const R = [Math.cos(m.c.yaw), -Math.sin(m.c.yaw)]; const gx = d.x + R[0] * 0.95, gz = d.z + R[1] * 0.95; const u = clamp((t - at('Oh nooo') - 0.12) / 0.38), land = t >= fallT(); const cx = (d.x + gx) / 2, cz = (d.z + gz) / 2; if (!land) { daveAt(x, m, d.x, d.z, { mood: 'shock', arms: HUGR, look: [0.2, 0.9], shades: 1 }); gioAt(x, m, gx, gz, { mood: 'shock', pose: 'panic', look: [0, 0.9] }); rig(x, m, cx, cz + 0.06, lerp(2.55, 0.35, u * u), t, { s: 0.95, noRope: true, noDrone: true }); billboard(x, m.c, [cx, 5.0, cz], g => { drone(g, 0, 0, t); line(g, [[0, -0.15], [0.06, -0.6], [-0.04, -0.85]], '#96693d', 0.07); }); txt(x, 'SNAP!', 540, 420, 160, '#ff6b6b', pop(t, at('Oh nooo'), 0.1), -0.06); } else { wreck(x, m, t, { dave: { mood: 'dizzy' }, gio: { mood: 'dizzy' } }); const s = t - fallT(); const q = scr3(m, mid, 0.9); puffs(x, m.c, mid.x + 0.7, 0.2, mid.z + 0.25, s * 1.3 + 0.1, '240,225,205'); puffs(x, m.c, mid.x - 0.2, 0.15, mid.z + 0.3, s * 1.5 + 0.3, '240,225,205'); keys(x, q[0], q[1], s / 0.9); burst(x, 540, 470, 'CRASH!', 1.25, clamp(s / 1.0 + 0.04)); } }, { shake: hit(() => fallT(), 42, 0.55) }),
    // ----- the three steps, over the wreck -----
    SH('sub', WI('Subscribe'), (x, m, t, lt) => { wreck(x, m, t, { dave: { mood: 'dizzy', tilt: shake(t, 0.1, 6) }, gio: { mood: 'dizzy', tilt: shake(t, 0.1, 7) } }); const q = scr3(m, mvAt(m, 'mid'), 2.45); dizzyStars(x, q[0] - 170, q[1], 130, t); dizzyStars(x, q[0] + 170, q[1], 130, t + 1); step(x, 1, 'SUBSCRIBE', '', pop(t, at('Subscribe'))); subscribe(x, clamp((t - at('Subscribe') - 0.12) / 0.8, 0.01, 1), 540, 660); }),
    SH('team', WI('Type your'), (x, m, t, lt) => { flag(x, m, 'mid', '#16b8b0', 'TEAM', 'DAVE', t, -1.65, 3.35, 0.36); flag(x, m, 'mid', '#7b5cf0', 'TEAM', 'GIO', t + 1, 0.95, 3.35, 0.36); wreck(x, m, t, { dave: { mood: 'angry', look: [1, 0], pose: 'point' }, gio: { mood: 'angry', look: [-1, 0] } }); step(x, 2, 'TYPE ON YOUTUBE', 'YOUR TEAM', pop(t, at('Type your'))); commentBox(x, typed(t < at('Type your') + 1.0 ? 'TEAM DAVE' : 'TEAM GIO', t, t < at('Type your') + 1.0 ? at('Type your') + 0.2 : at('Type your') + 1.0, 0.5), pop(t, at('Type your') + 0.1), t, 680); card(x, 'WAR: DECEMBER 23', 540, 1640, 70, '#ffd21f', INK, pop(t, at('YouTube')), 0.02); }),
    SH('send', WI('Send this'), (x, m, t, lt) => { wreck(x, m, t, { dave: { mood: 'happy', pose: 'thumb' }, gio: { mood: 'worried', pose: 'wave', hold: (g, a) => { line(g, [[a[1][2], a[1][3]], [a[1][2] + 0.05, a[1][3] + 0.55]], '#7a5230', 0.05); path(g, [[a[1][2] + 0.05, a[1][3] + 0.58], [a[1][2] - 0.55 + shake(t, 0.05, 9), a[1][3] + 0.5], [a[1][2] + 0.05, a[1][3] + 0.24]], '#fff', INK, 0.035); } } }); step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('Send this'))); const u = clamp((t - at('Send this') - 0.2) / 0.8); plane(x, lerp(220, 900, ease(u)), lerp(850, 720, u) - Math.sin(u * 3.1416) * 120, 0.7, -0.22 + u * 0.5); }),
    SH('next', WI('What do'), (x, m, t, lt) => { wreck(x, m, t, { dave: { mood: 'smug', pose: 'point', look: [0, 0] }, gio: { mood: 'worried', look: [-0.8, 0.5] } }); card(x, 'DROP ON GIO NEXT?', 540, 380, 82, '#ffd21f', INK, pop(t, at('What do')), -0.02); cake(x, 220, 640, pop(t, at('do we') + 0.1)); whale(x, 540, 640, pop(t, at('drop on'))); cow(x, 870, 640, pop(t, at('on Gio') + 0.15)); }),
    // ----- the loop: a new piano, the first frame again -----
    SH('look', WI('Dave Look'), (x, m, t, lt, k) => { const u = ease(clamp(lt / 0.8)); hookScene(x, m, t, { bottom: lerp(4.6, 2.3, u) + shake(t, 0.03, 5), sw: shake(t, 0.07, 3.6), fray: 0.3, dave: { mood: u > 0.6 ? 'shock' : 'happy', look: [0.1, u > 0.4 ? 0.9 : 0] } }); const g0 = mvAt(m, 'gio'), [gx, gz] = at2(m, g0, -0.45); gioAt(x, m, gx, gz, { pose: 'point', mood: 'worried', look: [-1, 0.6] }, g0.y); }, { capY: 1610 }),
  ],
  sfx: () => [
    ['siren', 0.0], ['boing', at('a PIANO') + 0.02], ['whoosh', at('Its war')], ['click', at('Say Team') + 0.5], ['creak', at('or it') + 0.05],
    ['splat', at('NEVER') + 0.28], ['horn', at('Army')], ['thud', at('me') + 0.22], ['pop', at('Is that')], ['bonk', at('Its a helmet') + 0.4],
    ['ding', at('Fine')], ['rev', at('Aaaah')], ['splash', at('fountain') + 0.55], ['pop', at('Is it gone') + 0.2], ['bonk', at('Nope')],
    ['whoosh', at('Okay you')], ['ding', at('Hug')], ['ooh', at('It follows', 2)], ['piano', fallT()], ['boom', fallT()],
    ['click', at('Subscribe') + 0.7], ['pop', at('Type your')], ['whoosh', at('Send this') + 0.3], ['pop', at('drop on')],
  ],
});
