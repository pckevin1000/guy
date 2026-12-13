// Episode 003: SUB WAR, Dave vs Gio. The owner's race to 100K subscribers against his mate's channel (13 December 2026).
// Voice: Liam. The street is beautiful until Gio declares war, then it is a cartoon war zone; the loop turns it back.
// Cartoon fight only (foam-style hammer, rubber chicken): nobody gets hurt. All drawings are our own.

STYLES.teamD = { shirt: '#ff7a59', shade: '#e2553b', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.teamG = { shirt: '#7b5cf0', shade: '#5a3fc4', hat: 'helmet', hatCol: '#ffc62b' };

// ---------- text ----------
function txt(x, s, px, py, size, col, o = {}) {
  x.save(); x.translate(px, py); if (o.rot) x.rotate(o.rot); const k = o.k === undefined ? 1 : back(o.k); x.scale(k, k);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > (o.max || 960)) x.scale((o.max || 960) / w, (o.max || 960) / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore();
}
function pill(x, s, px, py, size, bg, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = Math.min(980, x.measureText(s).width + size * 1.1);
  x.fillStyle = bg; x.beginPath(); x.roundRect(-w / 2, -size * 0.85, w, size * 1.7, size * 0.45); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, size * 0.06, w - size * 0.6); x.restore();
}
const pop = (t, t0, d = 0.18) => clamp((t - t0) / d);
const shake = (t, t0, amp = 30, len = 0.45) => { const u = t - t0; return u > 0 && u < len ? Math.sin(u * 85) * amp * (1 - u / len) : 0; };

// ---------- the world, and the moment it breaks ----------
// p = 0 peaceful, 1 war; in between a shockwave grows out of screen point (ox, oy)
function world(x, c, t, p, ox = 540, oy = 1400) {
  if (p >= 1) return vice3d(x, c, t, { war: true });
  vice3d(x, c, t, {});
  if (p <= 0) return;
  const r = 40 + Math.pow(p, 1.4) * 2200;
  x.save(); x.beginPath(); x.arc(ox, oy, r, 0, 7); x.clip(); vice3d(x, c, t, { war: true }); x.restore();
  x.save(); x.strokeStyle = 'rgba(255,170,60,.85)'; x.lineWidth = 60 * (1 - p) + 14; x.beginPath(); x.arc(ox, oy, r, 0, 7); x.stroke(); x.strokeStyle = '#fff6d0'; x.lineWidth = 14 * (1 - p) + 4; x.stroke(); x.restore();
}
const war = t => x => c => vice3d(x, c, t, { war: true });

// ---------- props ----------
// war flag on a pole, standing on the ground at (px, pz), lifted by py
function flag(x, c, px, pz, col, label, t, py = 0, s = 1, dir = 1) {
  billboard(x, c, [px, py, pz], g => {
    g.scale(s, s);
    line(g, [[0, 0], [0, 2.75]], INK, 0.11); line(g, [[0, 0], [0, 2.75]], '#d9b074', 0.055); ell(g, 0, 2.8, 0.08, 0.08, '#ffd34d', INK, 0.03);
    const w = i => Math.sin(t * 7 - i * 1.4) * 0.06 * (i / 4);
    g.beginPath(); g.moveTo(dir * 0.03, 2.68); for (let i = 1; i <= 4; i++) g.lineTo(dir * (0.03 + i * 0.3), 2.68 + w(i)); for (let i = 4; i >= 1; i--) g.lineTo(dir * (0.03 + i * 0.3), 1.92 + w(i)); g.lineTo(dir * 0.03, 1.92); g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.045; g.stroke();
    g.save(); g.translate(dir * 0.63, 2.3); g.scale(0.01, -0.01); g.font = '700 34px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = INK; g.strokeText(label, 0, 0, 100); g.fillStyle = '#fff'; g.fillText(label, 0, 0, 100); g.restore();
  });
}
// Dave's weapon: a giant red SUB hammer
const hammer = ang => (g, arms) => {
  g.save(); g.translate(arms[1][2], arms[1][3]); g.rotate(ang);
  line(g, [[0, -0.2], [0, 0.72]], INK, 0.13); line(g, [[0, -0.2], [0, 0.72]], '#c98a4a', 0.065);
  g.beginPath(); g.roundRect(-0.42, 0.6, 0.84, 0.46, 0.12); g.fillStyle = '#e8262f'; g.fill(); g.lineWidth = 0.045; g.strokeStyle = INK; g.stroke();
  g.save(); g.translate(0, 0.83); g.scale(0.01, -0.01); g.font = '700 30px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('SUB', 0, 2); g.restore();
  g.restore();
};
function chickenShape(g) {
  line(g, [[0, -0.14], [0, 0.26]], INK, 0.1); line(g, [[0, -0.14], [0, 0.26]], '#f28c1f', 0.05);
  ell(g, 0, 0.5, 0.2, 0.31, '#ffd94a', INK, 0.04);
  line(g, [[-0.12, 0.52], [-0.34, 0.66]], INK, 0.11); line(g, [[-0.12, 0.52], [-0.34, 0.66]], '#ffd94a', 0.06);
  line(g, [[0.02, 0.74], [0.14, 0.98]], INK, 0.17); line(g, [[0.02, 0.74], [0.14, 0.98]], '#ffd94a', 0.1);
  ell(g, 0.17, 1.03, 0.13, 0.12, '#ffd94a', INK, 0.035);
  path(g, [[0.28, 1.08], [0.47, 1.02], [0.28, 0.96]], '#f28c1f', INK, 0.025);
  ell(g, 0.2, 1.07, 0.028, 0.028, INK);
  path(g, [[0.06, 1.12], [0.1, 1.27], [0.16, 1.16], [0.21, 1.28], [0.25, 1.13]], '#e8262f', INK, 0.025);
}
// Gio's weapon: a rubber chicken
const chicken = ang => (g, arms) => { g.save(); g.translate(arms[1][2], arms[1][3]); g.rotate(ang); chickenShape(g); g.restore(); };
// a cartoon alligator with a purple bandana (team Gio). dir 1 faces right, -1 left
function gator(x, c, px, pz, t, o = {}) {
  const s = o.s || 0.8;
  shadow(x, c, px, pz, 1.2 * s);
  billboard(x, c, [px, o.y || 0, pz], g => {
    g.scale((o.dir || 1) * s, s);
    const sw = Math.sin(t * 6 + px) * 0.07;
    g.beginPath(); g.moveTo(-0.65, 0.62); g.quadraticCurveTo(-1.15, 0.5, -1.55, 0.3 + sw * 2); g.quadraticCurveTo(-1.1, 0.14, -0.65, 0.18); g.closePath(); g.fillStyle = '#3f9238'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.05; g.stroke();
    [-0.55, 0.3].forEach((lx, i) => { const st = o.walk ? Math.sin(t * 12 + i * 3) * 0.1 : 0; path(g, [[lx, 0.34], [lx + 0.24, 0.34], [lx + 0.3 + st, 0.0], [lx - 0.02 + st, 0.0]], '#3f9238', INK, 0.04); [0.06, 0.16, 0.26].forEach(q => path(g, [[lx + q - 0.04 + st, 0.02], [lx + q + 0.04 + st, 0.02], [lx + q + st, -0.05]], '#fff6e0', INK, 0.015)); });
    for (let i = 0; i < 6; i++) { const u = -0.72 + i * 0.22, h = 0.72 + Math.sin((i + 0.6) / 6 * Math.PI) * 0.09; path(g, [[u, h - 0.08], [u + 0.11, h + 0.18], [u + 0.22, h - 0.06]], '#2b6e2a', INK, 0.03); }
    ell(g, -0.1, 0.46, 0.76, 0.34, '#52b047', INK, 0.05);
    ell(g, -0.05, 0.3, 0.55, 0.13, '#f0e6a4');
    [[-0.35, 0.56], [-0.05, 0.66], [0.2, 0.5], [-0.5, 0.42]].forEach(p => ell(g, p[0], p[1], 0.06, 0.045, '#3f9238'));
    const a = o.open || 0;
    g.save(); g.translate(0.52, 0.54);
    g.save(); g.rotate(-a * 0.55); path(g, [[0, -0.02], [1.02, -0.05], [1.05, -0.17], [0.4, -0.25], [-0.02, -0.22]], '#3f9238', INK, 0.045); for (let i = 0; i < 5; i++) path(g, [[0.35 + i * 0.14, -0.035], [0.45 + i * 0.14, -0.037], [0.4 + i * 0.14, 0.07]], '#fff', INK, 0.016); g.restore();
    if (a > 0.1) ell(g, 0.45, -0.02, 0.4, a * 0.14, '#8a1c35');
    g.save(); g.rotate(a * 0.55); for (let i = 0; i < 6; i++) path(g, [[0.3 + i * 0.13, 0.03], [0.4 + i * 0.13, 0.028], [0.35 + i * 0.13, -0.08]], '#fff', INK, 0.016); path(g, [[-0.06, 0.24], [0.36, 0.22], [0.86, 0.16], [1.1, 0.2], [1.12, 0.03], [0, 0.0]], '#52b047', INK, 0.045); ell(g, 0.99, 0.16, 0.035, 0.028, INK); g.restore();
    g.restore();
    [[0.52, 0.86], [0.8, 0.88]].forEach(([ex, ey]) => { ell(g, ex, ey, 0.14, 0.14, '#52b047', INK, 0.038); ell(g, ex + 0.02, ey + 0.02, 0.085, 0.085, '#fff', INK, 0.02); ell(g, ex + 0.05, ey + 0.02, 0.032, 0.058, INK); });
    line(g, [[0.38, 1.04], [0.92, 0.96]], INK, 0.055);
    path(g, [[0.3, 0.78], [0.54, 0.74], [0.56, 0.24], [0.36, 0.2]], '#7b5cf0', INK, 0.038);
    path(g, [[0.32, 0.3], [0.12, 0.1], [0.42, 0.22]], '#7b5cf0', INK, 0.03);
  });
}
function rider(x, c, bx, pz, t, i) {
  scooter(x, c, bx + 0.1, pz, {});
  billboard(x, c, [bx + 0.3, 0.28, pz - 0.05], g => {
    line(g, [[-0.05, 0.62], [-0.45, 0.66], [-0.52, 0.12]], INK, 0.085); ell(g, -0.58, 0.12, 0.13, 0.07, INK);
    guy(g, { style: 'teamD', sit: true, pose: 'wheel', flip: true, mood: i === 1 ? 'laugh' : 'angry', look: [-1, 0], bob: Math.abs(Math.sin(t * 14 + i)) * 0.03 });
  });
  puffs(x, c, bx + 1.5, 0.25, pz, t + i * 0.3, '190,150,150');
}
// feathers flying around a screen point
function feathers(x, t, px, py, n, spread) {
  for (let i = 0; i < n; i++) { const a = rnd(i) * 7 + t * (1 + rnd(i + 1)), r = spread * (0.3 + rnd(i + 2) * 0.9); x.save(); x.translate(px + Math.cos(a) * r, py + Math.sin(a * 1.3) * r * 0.6 + Math.sin(t * 3 + i) * 20); x.rotate(t * 3 + i); ell(x, 0, 0, 26, 9, '#ffe277', INK, 3); x.restore(); }
}
// the classic cartoon fight cloud, in screen pixels
function brawl(x, t, px, py, s) {
  const blobs = []; for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2 + t * 2.2, r = (150 + Math.sin(t * 17 + i * 3) * 34) * s; blobs.push([px + Math.cos(a) * r * 1.25, py + Math.sin(a) * r * 0.85, (95 + rnd(i) * 45 + Math.sin(t * 23 + i) * 14) * s]); }
  blobs.push([px, py, 210 * s]);
  // limbs and weapons poking out, behind the cloud edge
  const poke = (a, len, fn) => { x.save(); x.translate(px, py); x.rotate(a); x.translate(len * s, 0); fn(); x.restore(); };
  const arm = col => () => { x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = 36 * s; x.beginPath(); x.moveTo(-90 * s, 0); x.lineTo(90 * s, 0); x.stroke(); x.strokeStyle = col; x.lineWidth = 16 * s; x.stroke(); ell(x, 100 * s, 0, 34 * s, 34 * s, '#fff', INK, 12 * s); };
  const foot = () => { x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = 34 * s; x.beginPath(); x.moveTo(-90 * s, 0); x.lineTo(70 * s, 0); x.stroke(); ell(x, 92 * s, 0, 52 * s, 30 * s, INK); ell(x, 108 * s, -8 * s, 18 * s, 7 * s, 'rgba(255,255,255,.7)'); };
  poke(-2.5 + Math.sin(t * 11) * 0.35, 260, arm('#ff7a59'));
  poke(-0.5 + Math.sin(t * 13 + 1) * 0.35, 270, arm('#7b5cf0'));
  poke(2.5 + Math.sin(t * 12 + 2) * 0.3, 250, foot);
  poke(0.55 + Math.sin(t * 10 + 3) * 0.3, 250, foot);
  poke(-1.95 + Math.sin(t * 9) * 0.4, 250, () => { x.rotate(Math.PI / 2); x.scale(250 * s, -250 * s); line(x, [[0, -0.2], [0, 0.72]], INK, 0.13); line(x, [[0, -0.2], [0, 0.72]], '#c98a4a', 0.065); x.beginPath(); x.roundRect(-0.42, 0.6, 0.84, 0.46, 0.12); x.fillStyle = '#e8262f'; x.fill(); x.lineWidth = 0.045; x.strokeStyle = INK; x.stroke(); });
  poke(-1.0 + Math.sin(t * 8 + 2) * 0.4, 210, () => { x.rotate(Math.PI / 2); x.scale(230 * s, -230 * s); chickenShape(x); });
  blobs.forEach(([bx, by, r]) => { x.beginPath(); x.arc(bx, by, r, 0, 7); x.lineWidth = 22 * s; x.strokeStyle = INK; x.stroke(); });
  blobs.forEach(([bx, by, r]) => { x.beginPath(); x.arc(bx, by, r - 1, 0, 7); x.fillStyle = '#e9d8c8'; x.fill(); });
  blobs.forEach(([bx, by, r], i) => { x.beginPath(); x.arc(bx - r * 0.2, by - r * 0.2, r * 0.55, 0, 7); x.fillStyle = i % 2 ? '#f6ebe0' : '#dcc5b4'; x.fill(); });
  x.strokeStyle = INK; x.lineWidth = 10 * s; for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 9, r = (40 + rnd(i) * 120) * s; x.beginPath(); x.arc(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.7, 40 * s, a, a + 2.1); x.stroke(); }
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 6, r = (240 + Math.sin(t * 8 + i) * 40) * s; x.save(); x.translate(px + Math.cos(a) * r * 1.3, py + Math.sin(a) * r * 0.9); star(x, 0, 0, (24 + rnd(i) * 18) * s, '#ffe04d', INK, 5, t * 5 + i); x.restore(); }
}
// a row of soldiers that pop up one after another
function army(x, c, t, t0, style, x0, x1, rows, z0, o = {}) {
  const all = [];
  for (let r = rows - 1; r >= 0; r--) { const z = z0 + r * 1.35, n = o.n || 4; for (let i = 0; i < n; i++) { const px = lerp(x0, x1, (i + (r % 2) * 0.5) / Math.max(1, n - 0.5)); all.push([px, z, r, i]); } }
  all.forEach(([px, z, r, i]) => {
    const k = clamp((t - t0 - r * 0.12 - i * 0.07) / 0.22); if (k <= 0) return;
    const j = r * 7 + i, hop = Math.max(0, Math.sin(t * 7 + j)) * 0.07;
    actor(x, c, px, z, { style, pose: ['wave', 'panic', 'hips', 'thumb'][(j + (o.shift || 0)) % 4], mood: ['angry', 'laugh', 'effort', 'smug'][j % 4], flip: !!o.flip, bob: hop, look: o.look || [0, 0] }, (1 - back(k)) * -1.2);
  });
}

// ---------- hook (also the last frames, so the video loops) ----------
const hookCam = (t, k) => cam({ x: 0, y: 1.35, z: lerp(-0.25, 0.15, k), f: 1100, sx: shake(t, at('WAR'), 36, 0.55), sy: 95 + shake(t, at('WAR'), 22, 0.55) });
const FLAG = [1.45, 3.95];
function hookCast(x, c, t) {
  const W0 = at('WAR'), before = t < W0 - 0.02;
  const lift = t < W0 - 0.14 ? 0.5 + Math.sin(t * 5) * 0.06 : 0.5 * (1 - clamp((t - W0 + 0.14) / 0.14));
  actor(x, c, -0.88, 4.15, { pose: before ? 'idle' : 'panic', mood: before ? (t < at('declared') ? 'happy' : 'worried') : 'shock', look: [1, before ? 0 : 0.3], bob: before ? Math.abs(Math.sin(t * 4)) * 0.03 : Math.max(0, Math.sin((t - W0) * 9)) * 0.35 * clamp(1 - (t - W0) / 0.6) });
  flag(x, c, FLAG[0], FLAG[1], '#7b5cf0', 'WAR', t, lift, 1, -1);
  actor(x, c, 0.78, 3.92, { style: 'buddy', pose: 'push', mood: before ? 'smug' : 'laugh', look: [-1, 0], bob: lift * 0.45, tilt: before ? -0.05 : 0.08 });
  if (!before) { const p = proj(c, [FLAG[0], 0.05, FLAG[1]]); burst(x, 290, 800, 'BOOM!', 0.72, (t - W0) / 0.8); }
  pill(x, 'DAVE', proj(c, [-0.88, 0, 4.15])[0], proj(c, [-0.88, 0, 4.15])[1] + 80, 54, '#16b8b0', '#fff', 1);
  pill(x, 'GIO', proj(c, [0.78, 0, 3.92])[0], proj(c, [0.78, 0, 3.92])[1] + 80, 54, '#7b5cf0', '#fff', 1);
}

episode({
  title: 'SUB WAR\nDAVE vs GIO',
  tail: 0.8,
  text: 'My mate Gio just declared WAR! A subscriber war. First to 100K wins. I have two subscribers. Two! Gio says: you\'ll never beat me. So I recruit all of Vice City. Gio brings an alligator. I bring the bikers. He brings two alligators! Now it\'s me versus Gio. Round one... FIGHT! Then a cop shows up: who started this? We both point. Pick your side: comment Team Dave or Team Gio on YouTube. First 20 of each team fight in Part 2 Thursday. Subscribe so Gio loses!',
  shots: [
  { from: 0, name: 'hook', blur: 0, draw(t, lt, k) {
    const c = hookCam(t, k), p = clamp((t - at('WAR') + 0.04) / 0.6);
    return { c, bg: x => { const o = proj(c, [FLAG[0], 0, FLAG[1]]); world(x, c, t, p, o[0], o[1]); }, fg: x => hookCast(x, c, t) };
  } },
  { from: 'A subscriber', name: 'subwar', blur: 0, draw(t, lt, k) {
    const e = ease(k), R = lerp(5.4, 4.5, e), yaw = lerp(-0.4, 0.12, e);
    const c = cam({ x: -R * Math.sin(yaw), z: 6.5 - R * Math.cos(yaw), yaw, y: lerp(3.0, 1.95, e), pitch: lerp(-0.2, -0.11, e), f: 1100 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      const L = [[-1.15, 6.5, { pose: 'push', mood: 'angry', look: [1, 0], hold: hammer(-0.55) }], [1.15, 6.5, { style: 'buddy', pose: 'push', flip: true, mood: 'angry', look: [1, 0], hold: chicken(-0.55) }]];
      L.sort((a, b) => depth(c, [b[0], 1, b[1]]) - depth(c, [a[0], 1, a[1]])).forEach(f => actor(x, c, f[0], f[1], f[2]));
      pill(x, 'SUBSCRIBER WAR', 540, 790, 86, '#ff2f55', '#fff', pop(t, at('subscriber')), -0.05);
    } };
  } },
  { from: 'First to', name: 'race', blur: 1, draw(t, lt, k) {
    const c = cam({ x: 0, y: 1.6, z: lerp(-0.7, 0.25, ease(k)), pitch: -0.055, f: 1100 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      [-2.95, 2.95].forEach(px => billboard(x, c, [px, 0, 8.4], g => { line(g, [[0, 0], [0, 4.5]], INK, 0.24); line(g, [[0, 0], [0, 4.5]], '#d9b074', 0.14); }));
      billboard(x, c, [0, 0, 8.4], g => {
        const sag = Math.sin(t * 4) * 0.05;
        path(g, [[-2.95, 4.45], [2.95, 4.45], [2.95, 3.0 + sag], [0, 2.9 - sag], [-2.95, 3.0 + sag]], '#fff6ea', INK, 0.07);
        for (let i = 0; i < 20; i++) { g.fillStyle = INK; g.fillRect(-2.9 + i * 0.29, i % 2 ? 4.29 : 4.15, 0.29, 0.14); }
        g.save(); g.translate(0, 3.58); g.scale(0.01, -0.01); g.font = '700 112px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = INK; g.strokeText('100K', 0, 0); g.fillStyle = '#ffd21f'; g.fillText('100K', 0, 0); g.restore();
      });
      const go = t > at('wins');
      actor(x, c, -0.95, 4.3, { pose: go ? 'wave' : 'sneak', mood: go ? 'happy' : 'effort', look: [1, 0], crouch: go ? 0 : 0.18, lean: go ? 0 : 0.08 });
      actor(x, c, 0.95, 4.3, { style: 'buddy', pose: go ? 'wave' : 'sneak', flip: true, mood: go ? 'smug' : 'effort', look: [1, 0], crouch: go ? 0 : 0.18, lean: go ? 0 : 0.08 });
      txt(x, 'RACE TO', 540, 470, 90, '#ffffff', { k: pop(t, at('First to')), rot: -0.05 });
    } };
  } },
  { from: 'I have', name: 'two', blur: 3, draw(t, lt, k) {
    const c = cam({ x: 0, y: 1.35, z: lerp(-0.05, 0.45, ease(k)), f: 1100 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      actor(x, c, 0, 4.0, { pose: 'present', mood: t > at('two') ? 'worried' : 'happy', look: [t > at('two') ? 0 : -1, 0] });
      [[-1.05, 'grandpa', 'GO DAVE'], [1.05, 'teamD', 'FAN #2']].forEach(([px, style, sign], i) => {
        billboard(x, c, [px, 0, 3.75], g => { g.scale(0.62, 0.62); guy(g, { style, pose: 'wave', mood: 'happy', flip: i === 0, bob: Math.abs(Math.sin(t * 6 + i * 2)) * 0.07, look: [0, 0] }); });
        const p = proj(c, [px, 1.55, 3.75]); pill(x, sign, p[0], p[1] - 30, 40, '#ffffff', INK, pop(t, at('I have') + 0.15 + i * 0.2), i ? 0.08 : -0.08);
      });
      const n = pop(t, at('two'), 0.2);
      x.save(); x.fillStyle = 'rgba(20,8,30,.82)'; x.beginPath(); x.roundRect(230, 420, 620, 340, 50); x.fill(); x.lineWidth = 12; x.strokeStyle = '#ff2f55'; x.stroke(); x.restore();
      txt(x, 'SUBSCRIBERS', 540, 500, 70, '#ffffff');
      txt(x, n > 0 ? '2' : '...', 540, 650, 210, '#ffe04d', { k: n > 0 ? n : 1 });
    } };
  } },
  { from: 'Two Gio', name: 'close', blur: 9, draw(t, lt, k) {
    const s = shake(t, at('Two Gio'), 34, 0.5);
    const c = cam({ x: 0, y: 1.42, z: lerp(2.15, 2.3, ease(k)), f: 1100, sx: s, sy: s * 0.5 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      actor(x, c, 0, 4.1, { pose: 'panic', mood: 'shock', look: [Math.sin(t * 30) * 0.3, 0], tilt: Math.sin(t * 40) * 0.03, noShadow: true });
      burst(x, 830, 560, '2?!', 1.0, (t - at('Two Gio')) / 1.1);
    } };
  } },
  { from: 'Gio says', name: 'laugh', blur: 6, draw(t, lt, k) {
    const c = cam({ x: lerp(-0.1, 0.08, k), y: 1.42, z: lerp(1.3, 1.55, k), f: 1100 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      const lf = Math.abs(Math.sin(t * 13)) * 0.05;
      actor(x, c, 0.22, 4.0, { style: 'buddy', pose: 'belly', mood: 'laugh', tilt: 0.1 + Math.sin(t * 13) * 0.07, bob: lf, noShadow: true });
      txt(x, 'HA HA HA!', 700, 600 + Math.sin(t * 13) * 16, 104, '#ffffff', { k: pop(t, at('Gio says') + 0.1), rot: 0.12 });
      pill(x, 'GIO', 230, 660, 70, '#7b5cf0', '#fff', pop(t, at('Gio says')), -0.08);
      if (t > at('never')) txt(x, 'NEVER!', 320, 430 + Math.sin(t * 17) * 8, 120, '#ff5c7a', { k: pop(t, at('never')), rot: -0.14 });
    } };
  } },
  { from: 'So I', name: 'army', blur: 1, draw(t, lt, k) {
    const e = ease(k);
    const c = cam({ x: lerp(0.3, -0.2, e), y: lerp(1.4, 2.6, e), z: lerp(0.5, -0.7, e), pitch: lerp(0, -0.13, e), f: 1100 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      flag(x, c, -2.7, 7.0, '#16b8b0', 'DAVE', t); flag(x, c, 2.0, 7.4, '#16b8b0', 'DAVE', t + 1);
      army(x, c, t, at('recruit'), 'teamD', -2.5, 2.6, 4, 6.2, { n: 5 });
      actor(x, c, 0, 4.1, { pose: 'hips', mood: 'smug', look: [0, 0], shades: (t - at('all of')) / 0.3 });
      pill(x, 'ALL OF VICE CITY!', 540, 520, 76, '#ffd21f', INK, pop(t, at('Vice')), -0.04);
    } };
  } },
  { from: 'Gio brings', name: 'gator', blur: 3, draw(t, lt, k) {
    const t0 = at('Gio brings'), bite = at('alligator');
    const c = cam({ x: 0, y: 1.3, z: lerp(-0.1, 0.35, ease(k)), f: 1100, sx: shake(t, bite, 24), sy: -175 + shake(t, bite, 14) });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      actor(x, c, 0.95, 4.5, { style: 'buddy', pose: 'present', mood: 'smug', look: [-1, -0.3] });
      const e = easeOut((t - t0) / 0.6);
      gator(x, c, lerp(-2.8, -0.55, e), 3.95, t, { s: 0.9, walk: e < 0.98, open: t > bite - 0.25 ? (t < bite + 0.05 ? 0.9 : 0.5 * Math.abs(Math.sin((t - bite) * 9))) : 0.15 });
      burst(x, 540, 520, 'CHOMP!', 1.0, (t - bite) / 0.75);
    } };
  } },
  { from: 'I bring', name: 'bikers', blur: 2, draw(t, lt, k) {
    const t0 = at('I bring');
    const c = cam({ x: lerp(0.25, -0.15, ease(k)), y: 1.5, z: 0, f: 1100, sy: -70 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      speedLines(x, 0.35 * clamp(1 - (t - t0) / 1.0), t);
      actor(x, c, -1.55, 6.3, { pose: 'thumb', mood: 'happy', shades: 1 });
      [2, 1, 0].forEach(i => rider(x, c, lerp(3.6 + i * 1.6, -1.35 + i * 1.05, easeOut((t - t0 - i * 0.1) / 0.75)), 4.3 + i * 0.75, t, i));
      txt(x, 'VROOOM!', 640, 540, 120, '#4ff0e0', { k: pop(t, at('bikers') - 0.15), rot: -0.1 });
    } };
  } },
  { from: 'He brings', name: 'gators', blur: 3, draw(t, lt, k) {
    const two = at('two alligators');
    const c = cam({ x: 0, y: 1.3, z: lerp(-0.1, 0.2, ease(k)), f: 1100, sx: shake(t, two, 30), sy: -175 + shake(t, two, 18) });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      actor(x, c, 0, 5.3, { style: 'buddy', pose: 'panic', mood: 'laugh', bob: Math.abs(Math.sin(t * 9)) * 0.08 });
      const e = easeOut((t - two + 0.15) / 0.4);
      gator(x, c, -1.0, 4.0, t, { s: 0.68, open: 0.45 + 0.4 * Math.sin(t * 11) });
      gator(x, c, lerp(3.2, 1.0, e), 4.05, t, { s: 0.68, dir: -1, walk: e < 0.98, open: 0.45 + 0.4 * Math.cos(t * 11) });
      burst(x, 540, 460, 'x2!', 1.15, (t - two) / 1.1);
    } };
  } },
  { from: "Now it's", name: 'versus', blur: 1, draw(t, lt, k) {
    const vs = at('versus'), r1 = at('Round'), e = ease(k);
    const c = cam({ x: 0, y: lerp(1.2, 1.4, e), z: lerp(-1.1, 0.15, e), f: 1100, sx: shake(t, vs, 26) });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      flag(x, c, -2.6, 8.0, '#16b8b0', 'DAVE', t); flag(x, c, 1.6, 8.0, '#7b5cf0', 'GIO', t + 1);
      army(x, c, t, 0, 'teamD', -2.8, -0.9, 3, 7.2, { n: 3, look: [1, 0] });
      army(x, c, t, 0, 'teamG', 0.9, 2.8, 3, 7.2, { n: 3, look: [-1, 0], shift: 1 });
      actor(x, c, -1.2, 4.2, { pose: 'push', mood: 'angry', look: [1, 0], lean: 0.05 + Math.sin(t * 5) * 0.02, hold: hammer(-0.5 + Math.sin(t * 5) * 0.1) });
      actor(x, c, 1.2, 4.2, { style: 'buddy', pose: 'push', flip: true, mood: 'angry', look: [1, 0], lean: 0.05 - Math.sin(t * 5) * 0.02, hold: chicken(-0.5 - Math.sin(t * 5) * 0.1) });
      if (t > vs) txt(x, 'VS', 540, 700, 250, '#ffe04d', { k: pop(t, vs), rot: -0.08 });
      pill(x, 'ROUND 1', 540, 470, 100, '#ffffff', '#d11149', pop(t, r1), -0.04);
    } };
  } },
  { from: 'FIGHT', name: 'fight', blur: 2, draw(t, lt, k) {
    const go = at('FIGHT'), cop = at('Then a'), meet = go + 0.28;
    const c = cam({ x: 0, y: 1.35, z: lerp(0.2, -0.35, ease(k)), f: 1100, sx: t > meet ? Math.sin(t * 61) * 11 : shake(t, go, 20), sy: t > meet ? Math.cos(t * 53) * 8 : 0 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      if (t > cop) { const e = easeOut((t - cop) / 0.9); car(x, c, { x: lerp(7.5, 1.6, e), z: 7.6, h: Math.PI - 0.12, barAt: -0.95, col: '#f4f4fa', dark: '#23233a', stripe: '#2f4f9e', spin: t * 14 * (1 - e), lights: t, driver: { style: 'cop', mood: 'angry', look: [1, 0] } }); }
      if (t < meet) {
        const u = clamp((t - go) / 0.28);
        actor(x, c, lerp(-1.2, -0.35, u), 4.2, { pose: 'push', mood: 'effort', look: [1, 0], walk: u * 9, lean: 0.14, hold: hammer(-0.9) });
        actor(x, c, lerp(1.2, 0.35, u), 4.2, { style: 'buddy', pose: 'push', flip: true, mood: 'effort', look: [1, 0], walk: u * 9, lean: 0.14, hold: chicken(-0.9) });
      } else {
        const p = proj(c, [Math.sin(t * 9) * 0.18, 0.95, 4.2]); shadow(x, c, 0, 4.2, 1.3);
        brawl(x, t, p[0], p[1], 0.92 * back(clamp((t - meet) / 0.18) * 0.6 + 0.4));
        feathers(x, t, p[0], p[1] - 80, 12, 380);
        const hits = [['BONK!', 250, 640, meet + 0.05], ['SQUAWK!', 800, 610, meet + 0.55], ['POW!', 280, 700, meet + 1.1]];
        hits.forEach(([w, px, py, at0]) => burst(x, px, py, w, 0.78, (t - at0) / 0.62));
      }
      burst(x, 540, 640, 'FIGHT!', 1.35, (t - go) / 0.55);
    } };
  } },
  { from: 'Who started', name: 'cop', blur: 3, draw(t, lt, k) {
    const c = cam({ x: lerp(0.12, -0.05, k), y: 1.42, z: lerp(1.2, 1.55, ease(k)), f: 1100, sx: shake(t, at('Who'), 18) });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      car(x, c, { x: 1.0, z: 7.6, h: Math.PI - 0.12, barAt: -0.95, col: '#f4f4fa', dark: '#23233a', stripe: '#2f4f9e', lights: t });
      actor(x, c, 0, 4.0, { style: 'cop', pose: 'hips', mood: 'angry', look: [Math.sin(t * 5) * 0.7, 0], tilt: Math.sin(t * 5) * 0.04, noShadow: true });
      pill(x, 'WHO STARTED THIS?!', 540, 540, 76, '#ffffff', '#1d3f9e', pop(t, at('Who')), -0.04);
    } };
  } },
  { from: 'We both', name: 'point', blur: 3, draw(t, lt, k) {
    const c = cam({ x: 0, y: 1.35, z: lerp(0.15, 0.45, ease(k)), f: 1100 });
    const he = at('point') - 0.05;
    return { c, bg: x => war(t)(x)(c), fg: x => {
      actor(x, c, 0, 5.4, { style: 'cop', pose: 'hips', mood: t > he ? 'worried' : 'angry', look: [Math.sign(Math.sin(t * 9)), 0] });
      actor(x, c, -1.05, 4.1, { pose: 'point', flip: true, mood: 'angry', look: [1, 0], tilt: -0.05 });
      actor(x, c, 1.05, 4.1, { style: 'buddy', pose: 'point', mood: 'angry', look: [-1, 0], tilt: 0.05 });
      const a = proj(c, [-1.05, 2.2, 4.1]), b = proj(c, [1.05, 2.2, 4.1]); feathers(x, t, a[0], a[1] + 40, 3, 90); feathers(x, t + 2, b[0], b[1] + 40, 3, 90);
      if (t > he) { txt(x, 'HE DID!', 280, 600, 96, '#4ff0e0', { k: pop(t, he), rot: -0.1 }); txt(x, 'HE DID!', 800, 700, 96, '#c7a6ff', { k: pop(t, he + 0.1), rot: 0.1 }); }
    } };
  } },
  { from: 'Pick your', name: 'sides', blur: 4, draw(t, lt, k) {
    const d = at('Dave'), g2 = at('Team Gio') + 0.2;
    const c = cam({ x: 0, y: 1.4, z: lerp(-0.25, 0.25, ease(k)), f: 1100 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      flag(x, c, -2.0, 5.2, '#16b8b0', 'DAVE', t); flag(x, c, 0.95, 5.2, '#7b5cf0', 'GIO', t + 1);
      const up = (t0) => t > t0 && t < t0 + 0.7;
      actor(x, c, -0.82, 3.9, { pose: up(d) ? 'panic' : 'push', mood: up(d) ? 'laugh' : 'smug', look: [0, 0], bob: up(d) ? Math.abs(Math.sin((t - d) * 10)) * 0.15 : 0, hold: up(d) ? null : hammer(-0.45) });
      actor(x, c, 0.82, 3.9, { style: 'buddy', pose: up(g2) ? 'panic' : 'push', flip: true, mood: up(g2) ? 'laugh' : 'smug', look: [0, 0], bob: up(g2) ? Math.abs(Math.sin((t - g2) * 10)) * 0.15 : 0, hold: up(g2) ? null : chicken(-0.45) });
      pill(x, 'COMMENT YOUR TEAM', 540, 400, 66, '#ffd21f', INK, pop(t, at('comment')), -0.02);
      pill(x, 'TEAM DAVE', 285, 550, up(d) ? 76 : 66, '#16b8b0', '#fff', pop(t, at('Team Dave')), -0.06);
      pill(x, 'TEAM GIO', 795, 550, up(g2) ? 76 : 66, '#7b5cf0', '#fff', pop(t, at('Team Gio')), 0.06);
      if (t > at('YouTube') - 0.1) { pill(x, 'ON YOUTUBE', 540, 690, 66, '#e8262f', '#fff', pop(t, at('YouTube') - 0.1)); }
    } };
  } },
  { from: 'First 20', name: 'twenty', blur: 0, draw(t, lt, k) {
    const e = ease(k);
    const c = cam({ x: 0, y: lerp(2.0, 3.0, e), z: lerp(-0.2, -1.3, e), pitch: lerp(-0.1, -0.16, e), f: 1100 });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      flag(x, c, -2.9, 7.6, '#16b8b0', 'DAVE', t); flag(x, c, 2.0, 7.6, '#7b5cf0', 'GIO', t + 1);
      army(x, c, t, at('First 20'), 'teamD', -2.5, -0.55, 4, 5.4, { n: 3 });
      army(x, c, t, at('First 20') + 0.05, 'teamG', 0.55, 2.5, 4, 5.4, { n: 3, shift: 2 });
      [[-2.5, 0], [-1.56, 1], [0.55, 2], [1.49, 3]].forEach(([px, i]) => { const p = proj(c, [px, 2.3 + Math.sin(t * 6 + i) * 0.05, 5.4]); pill(x, 'YOU?', p[0], p[1], 46, '#ffffff', INK, pop(t, at('First 20') + 0.35 + i * 0.12), (i % 2 ? 1 : -1) * 0.08); });
      pill(x, 'FIRST 20 PER TEAM', 540, 470, 76, '#ffd21f', INK, pop(t, at('First 20')), -0.03);
      pill(x, 'PART 2: THURSDAY', 540, 660, 76, '#ff2f55', '#fff', pop(t, at('Part') - 0.1), 0.03);
    } };
  } },
  { from: 'Subscribe so', name: 'sub', blur: 3, draw(t, lt, k) {
    const loses = at('loses'), hit = loses + 0.05, back0 = DUR - 0.62;
    if (t > back0) {
      const c = hookCam(0, 0), q = clamp((t - back0) / 0.34);
      return { c, bg: x => { const o = proj(c, [FLAG[0], 0, FLAG[1]]); world(x, c, t, 1 - q, o[0], o[1]); }, fg: x => hookCast(x, c, Math.max(0, t - (DUR - 0.2)) * 0.2) };
    }
    const tau = t - hit;
    const c = cam({ x: lerp(0.05, -0.05, k), y: 1.35, z: lerp(-0.2, 0.15, ease(k)), f: 1100, sx: shake(t, hit, 36), sy: shake(t, hit, 22) });
    return { c, bg: x => war(t)(x)(c), fg: x => {
      const swing = t < hit - 0.3 ? 0.45 : lerp(0.45, -1.5, ease((t - hit + 0.3) / 0.3));
      actor(x, c, -0.5, 3.9, { pose: 'push', mood: tau > 0 ? 'laugh' : 'angry', look: [1, 0], lean: tau > -0.2 ? 0.12 : -0.04, hold: hammer(swing) });
      const f = clamp(tau / 0.8);
      const gx = 0.65 + f * 0.55, gy = tau > 0 ? Math.sin(f * Math.PI * 0.62) * 1.3 : 0;
      if (tau > 0) shadow(x, c, gx, 3.95, 0.4);
      actor(x, c, gx, 3.95, { style: 'buddy', pose: tau < 0 ? 'push' : 'fly', flip: tau < 0, mood: tau < 0 ? 'smug' : 'dizzy', look: [tau < 0 ? 1 : 0, 0], rot: tau > 0 ? -f * 5.5 : 0, hold: tau < 0 ? chicken(0.3) : null, noShadow: tau > 0 }, gy);
      if (tau > 0) { const p = proj(c, [gx, gy + 1.7, 3.95]); dizzyStars(x, clamp(p[0], 160, 920), p[1], 100, t); feathers(x, t, p[0], p[1] + 120, 7, 200); }
      burst(x, 700, 760, 'BONK!', 1.1, tau / 0.9);
      subscribe(x, t > at('Subscribe so') ? t - at('Subscribe so') : 0.01, 540, 520);
    } };
  } },
  ],
  sfx: () => [
    ['war', at('WAR') + 0.1], ['thud', at('WAR') - 0.02], ['boom', at('WAR') + 0.02], ['bell', at('wins') - 0.1], ['pop', at('two') + 0.02], ['ooh', at('Two Gio') - 0.05],
    ['war', at('So I')], ['squawk', at('never') - 0.2], ['punch', at('alligator')], ['engine', at('I bring')], ['boom', at('two alligators') - 0.05],
    ['bell', at('Round') - 0.05], ['horn', at('FIGHT') - 0.03], ['punch', at('FIGHT') + 0.33], ['squawk', at('FIGHT') + 0.83], ['punch', at('FIGHT') + 1.38],
    ['siren', at('Then a') - 0.1], ['whoosh', at('We both') - 0.08], ['war', at('Pick your') + 0.3], ['pop', at('Team Dave')], ['pop', at('Team Gio')],
    ['bonk', at('loses') + 0.05], ['ding', at('Subscribe so') + 0.55], ['whoosh', DUR - 0.62],
  ],
});
