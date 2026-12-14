// Episode 004: SUB WAR part 2, "Dave needs the boys" (owner, 14 December 2026: 1:10, full of facts, jumping from one thing
// to the next, and it has to hold people). Voices: narrator, Dave, Gio (one dialogue track). Loops back to the emus.
// All art is our own. The only name on screen is a real Team Dave commenter from part 1; nobody gets a line put in their mouth.

STYLES.aus = { shirt: '#b89a5a', shade: '#8f763f', hat: 'straw', hatCol: '#8d7b46' };
STYLES.teamD = { shirt: '#ff7a59', shade: '#e2553b', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.teamG = { shirt: '#7b5cf0', shade: '#5a3fc4', hat: 'helmet', hatCol: '#ffc62b' };
STYLES.fan1 = { shirt: '#35c27a', shade: '#259a5f', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.zoo = { shirt: '#c8364a', shade: '#97243a', hat: 'curls', hatCol: '#1d1620' };
const FAN = '@jasonwible645'; // commented TEAM DAVE under part 1 (read from YouTube, 14 December)
const SUBSCRIBERS = 17;       // read from YouTube the same day

// ---------- helpers ----------
const WORLD = () => cam({ x: 0, y: 1.7, z: 0.3, pitch: -0.03, f: 1100, cy: 1040 });
const view = (o = {}) => cam(Object.assign({ x: 0, y: 1.7, z: 0.3, pitch: -0.03, f: 1100, cy: 1040 }, o));
const blurBg = fn => x => fn(x, WORLD());
const dim = (x, a) => { x.fillStyle = `rgba(14,4,34,${a})`; x.fillRect(0, 0, W, H); };
const pop = (t, t0, d = 0.18) => clamp((t - t0) / d);
const dave = (x, c, px, pz, o, py) => actor(x, c, px, pz, Object.assign({ style: 'dave' }, o), py);
const gio = (x, c, px, pz, o, py) => actor(x, c, px, pz, Object.assign({ style: 'buddy' }, o), py);
function txt(x, s, px, py, size, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > 960) x.scale(960 / w, 960 / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); x.textBaseline = 'alphabetic';
}
// a name tag above somebody standing at (px, pz)
const tag = (x, c, px, pz, h, s, bg, k = 1, size = 40) => { const p = proj(c, [px, h, pz]); card(x, s, clamp(p[0], 230, 850), p[1], size, bg, '#fff', k); };

// ---------- the emus ----------
function emuShape(g, t, o = {}) {
  const run = o.run ? t * 13 + (o.ph || 0) : null;
  [0, Math.PI].forEach((ph, i) => {
    const s = run === null ? (i ? 0.14 : -0.14) : Math.sin(run + ph) * 0.46;
    const lift = run === null ? 0 : Math.max(0, Math.cos(run + ph)) * 0.26;
    const hip = [i ? 0.12 : -0.14, 0.84], knee = [hip[0] + s * 0.4 - 0.16, 0.45 + lift * 0.5], foot = [hip[0] + s, 0.05 + lift];
    line(g, [hip, knee, foot], INK, 0.12); line(g, [hip, knee, foot], '#b99a78', 0.06);
    [[0.22, -0.03], [0.15, 0.07], [-0.11, -0.02]].forEach(([dx, dy]) => line(g, [foot, [foot[0] + dx, foot[1] + dy]], INK, 0.055));
  });
  const bob = run === null ? Math.sin(t * 3 + (o.ph || 0)) * 0.012 : Math.abs(Math.sin(run)) * 0.06;
  g.save(); g.translate(0, bob);
  for (let i = 0; i < 6; i++) line(g, [[-0.4, 1.08], [-0.82 - (i % 2) * 0.09, 1.2 - i * 0.09]], i % 2 ? '#4a3524' : '#6e5138', 0.09);
  ell(g, -0.02, 1.02, 0.58, 0.41, '#6e5138', INK, 0.05);
  for (let i = 0; i < 16; i++) { const a = rnd(i + 40) * 6.28, r = Math.sqrt(rnd(i + 41)), px = -0.02 + Math.cos(a) * r * 0.46, py = 1.02 + Math.sin(a) * r * 0.3; line(g, [[px, py], [px - 0.14, py - 0.06]], i % 2 ? '#9a7a58' : '#4a3524', 0.035); }
  const neck = () => { g.beginPath(); g.moveTo(0.36, 1.16); g.bezierCurveTo(0.74, 1.22, 0.5, 1.6, 0.66, 1.86); };
  g.lineCap = 'round'; neck(); g.strokeStyle = INK; g.lineWidth = 0.23; g.stroke(); neck(); g.strokeStyle = '#8fa6bb'; g.lineWidth = 0.14; g.stroke();
  ell(g, 0.7, 1.94, 0.21, 0.18, '#5a4634', INK, 0.045);
  [-0.12, -0.03, 0.06].forEach((d, i) => line(g, [[0.66 + d, 2.08], [0.6 + d * 1.6, 2.2 + (i % 2) * 0.04]], '#2e2118', 0.03));
  const honk = o.honk ? 0.07 : 0;
  path(g, [[0.84, 2.0], [1.17, 1.9 + honk], [0.84, 1.9]], '#453b34', INK, 0.028);
  path(g, [[0.84, 1.89], [1.08, 1.84 - honk], [0.83, 1.82]], '#342c27', INK, 0.022);
  ell(g, 0.74, 1.99, 0.095, 0.095, '#fff', INK, 0.026); ell(g, 0.77, 1.98, 0.045, 0.048, INK); ell(g, 0.755, 2.0, 0.014, 0.014, '#fff');
  if (o.smug) { g.fillStyle = '#5a4634'; g.fillRect(0.635, 1.995, 0.21, 0.1); line(g, [[0.64, 2.0], [0.84, 2.0]], INK, 0.032); }
  else line(g, [[0.62, 2.12], [0.86, 2.03]], INK, 0.055);
  g.restore();
}
function emu(x, c, px, pz, t, o = {}) {
  const s = o.s || 1;
  shadow(x, c, px, pz, 0.6 * s);
  billboard(x, c, [px, o.y || 0, pz], g => { g.scale((o.dir || 1) * s, s); emuShape(g, t, o); });
}
const EMUS = [0, 1, 2, 3].map(i => makeSprite(g => emuShape(g, 0, { run: true, ph: i * 1.6 }), 120, 2.9, 2.6));
function emuHorde(x, t, o = {}) {
  const hz = o.hz === undefined ? 700 : o.hz, h = o.h || 3.6, f = o.f || 1400, gap = 1.35, rows = [];
  for (let z = o.near || 6, i = 0; z < (o.far || 95); z += Math.max(1.05, z * 0.06), i++) rows.push([z, i]);
  for (let r = rows.length - 1; r >= 0; r--) {
    const [z, i] = rows[r], s = f / z, y = hz + f * h / z, half = (W / 2 + 190) / s;
    for (let j = -Math.ceil(half / gap); j <= Math.ceil(half / gap); j++) {
      const wx = j * gap + (i % 2) * gap * 0.5 + (rnd(i * 31 + j) - 0.5) * 0.4;
      stamp(x, EMUS[((i * 3 + j) % 4 + 4) % 4], W / 2 + wx * s, y - Math.abs(Math.sin(t * 8 + i * 1.7 + j)) * 0.09 * s, s);
    }
  }
}

// ---------- an Australian wheat field, 1932 (our own world) ----------
function field(x, c, t) {
  const { hz, vx } = horizonOf(c);
  skyFill(x, hz, ['#1b62c4', '#4aa6e8', '#b4e2f6', '#ffe7ac'], 1300);
  const sx = vx + 300, sy = hz - 620; rays(x, sx, sy, '#fff2b8', t, 12, 1300, '22'); glow(x, sx, sy, 380, '#ffe9a0'); x.fillStyle = '#fff8d2'; x.beginPath(); x.arc(sx, sy, 96, 0, 7); x.fill();
  [[120, 700, 66], [640, 930, 52], [930, 420, 74]].forEach(([px, up, s], i) => cloud(x, ((px + t * (8 + i * 3) + 300) % 1700) - 300, hz - up, s, '#ffffff', '#eaf6ff', '#b4d6f4'));
  [['#c97a45', 130, 0], ['#a95f34', 74, 2.1]].forEach(([col, tall, ph]) => { x.beginPath(); x.moveTo(-60, hz + 4); for (let px = -60; px <= W + 60; px += 40) x.lineTo(px, hz - tall * (0.45 + 0.55 * Math.abs(Math.sin(px * 0.0042 + ph)))); x.lineTo(W + 60, hz + 4); x.closePath(); x.fillStyle = col; x.fill(); });
  ground(x, c, -400, 400, -20, 420, ['#f0c468', '#dd9f46', '#a8692c']);
  billboard(x, c, [-9, 0, 34], g => { [-1.1, 1.1].forEach(w => line(g, [[w, 0], [w * 0.15, 6]], '#5a4632', 0.16)); [1.5, 3, 4.5].forEach(y => line(g, [[-1.1 * (1 - y / 6.6), y], [1.1 * (1 - y / 6.6), y]], '#5a4632', 0.1)); for (let k = 0; k < 8; k++) { const a = k * 0.785 + t * 1.6; path(g, [[0, 6], [Math.cos(a) * 1.5, 6 + Math.sin(a) * 1.5], [Math.cos(a + 0.35) * 1.5, 6 + Math.sin(a + 0.35) * 1.5]], '#e8e2d2', INK, 0.05); } });
  [[8, 28, 1], [13, 44, 0.8], [-15, 52, 0.9], [4, 60, 0.7]].forEach(([px, pz, s]) => billboard(x, c, [px, 0, pz], g => { g.scale(s, s); line(g, [[0, 0], [0.1, 2.2], [-0.9, 3.6]], '#6a4326', 0.28); line(g, [[0.1, 2.2], [1.1, 3.4]], '#6a4326', 0.2); ell(g, -1.0, 3.9, 1.1, 0.6, '#6f8f3c', INK, 0.08); ell(g, 1.2, 3.7, 0.95, 0.55, '#7fa046', INK, 0.08); }));
  for (let i = 260; i > 0; i--) { const pz = 2.6 + Math.pow(i / 260, 1.6) * 42, px = (rnd(i + 1) - 0.5) * (5 + pz * 1.1); billboard(x, c, [px, 0, pz], g => { for (let k = 0; k < 5; k++) { const lean = (k - 2) * 0.07 + Math.sin(t * 2.4 + i) * 0.04, tall = 0.17 + rnd(i + k) * 0.22; line(g, [[0, 0], [lean, tall]], ['#ffe08a', '#c8913a', '#f7d06a'][k % 3], 0.024); ell(g, lean, tall, 0.02, 0.05, '#ffe9a6'); } }); }
  LIGHT = { x: sx, y: sy, col: [255, 232, 180], rays: 0.18, bloom: 0.12, top: '#2f7fd8', bot: '#ffc45a' };
  RIM = '#ffd27a';
}
// the soldier running for his life with the birds behind him: first frame, and again at the very end
function chase(x, c, t) {
  emu(x, c, -1.55, 7.4, t, { run: true, ph: 2.1, s: 0.95 }); emu(x, c, 0.35, 8.4, t, { run: true, ph: 4, s: 0.95 }); emu(x, c, 1.9, 6.6, t, { run: true, ph: 1, dir: -1 });
  emu(x, c, 0.72, 4.35, t, { run: true, s: 1.12, dir: -1, honk: Math.sin(t * 9) > 0 });
  actor(x, c, -0.56, 3.75, { style: 'aus', pose: 'panic', mood: 'shock', walk: t * 14, lean: -0.1, rot: -0.09, look: [1, 0.2] });
  puffs(x, c, 0.0, 0.15, 3.8, t, '240,205,140'); puffs(x, c, 1.5, 0.15, 4.4, t + 0.4, '240,205,140');
}

// ---------- zoo ----------
function zoo(x, c, t) {
  const { hz } = horizonOf(c);
  skyFill(x, hz, ['#2f86e0', '#7cc8f2', '#d8f3ff'], 1200);
  [[200, 560, 70], [820, 760, 56]].forEach(([px, up, s], i) => cloud(x, ((px + t * (10 + i * 4) + 300) % 1700) - 300, hz - up, s, '#ffffff', '#eaf6ff', '#b4d6f4'));
  for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#3f9a4c' : '#4fae58'; x.beginPath(); x.arc(i * 90 - 30, hz - 20, 90 + rnd(i) * 60, 0, 7); x.fill(); }
  ground(x, c, -400, 400, -20, 420, ['#9fd66a', '#74bc4e', '#4c8f36']);
  disc(x, c, 0, 7, 4.2, 3.2, '#d9b276', 0.008, '#8a6a3a', 0.06);
  for (let px = -7; px <= 7; px += 1.0) { gline(x, c, [[px, 0, 9.4], [px, 1.5, 9.4]], '#7a5232', 0.16); }
  [0.6, 1.25].forEach(y => gline(x, c, [[-7, y, 9.4], [7, y, 9.4]], '#9a6c42', 0.11));
  billboard(x, c, [-2.2, 0, 9.0], g => { line(g, [[0, 0], [0, 2.6]], '#7a5232', 0.16); rbox(g, -0.95, 2.3, 1.9, 0.85, 0.15, '#2f7d46', INK, 0.07); label(g, 'ZOO', 0, 2.72, 56, '#fff'); });
  LIGHT = { x: 820, y: hz - 600, col: [255, 236, 190], rays: 0.16, bloom: 0.1, top: '#3a7fd0', bot: '#bfe0a0' };
  RIM = '#ffe2a0';
}
function elephant(x, c, px, pz, t) {
  shadow(x, c, px, pz, 1.6);
  billboard(x, c, [px, 0, pz], g => {
    const col = '#adabc8', dk = '#8886a8';
    [[-0.85, dk], [0.2, dk], [-0.5, col], [0.55, col]].forEach(([lx, cc]) => { rbox(g, lx - 0.21, 0, 0.42, 1.1, 0.14, cc, INK, 0.05); [-0.11, 0.03, 0.17].forEach(d => ell(g, lx + d, 0.06, 0.055, 0.045, '#f0e8d8')); });
    line(g, [[-1.15, 1.65], [-1.45, 1.1 + Math.sin(t * 3) * 0.12]], INK, 0.09);
    ell(g, -0.12, 1.48, 1.18, 0.82, col, INK, 0.06);
    ell(g, 0.98, 1.86, 0.64, 0.62, col, INK, 0.06);
    const sway = Math.sin(t * 2.2) * 0.18;
    const trunk = () => { g.beginPath(); g.moveTo(1.4, 1.76); g.bezierCurveTo(2.0, 1.6, 1.6, 0.95, 2.0 + sway, 0.9 + sway * 0.6); };
    g.lineCap = 'round'; trunk(); g.strokeStyle = INK; g.lineWidth = 0.38; g.stroke(); trunk(); g.strokeStyle = col; g.lineWidth = 0.28; g.stroke();
    g.save(); g.translate(0.62, 1.9); g.rotate(Math.sin(t * 4) * 0.09); ell(g, -0.12, -0.03, 0.46, 0.62, dk, INK, 0.06); ell(g, -0.1, -0.05, 0.28, 0.42, '#c79ab4'); g.restore();
    ell(g, 1.26, 2.02, 0.1, 0.115, '#fff', INK, 0.03); ell(g, 1.29, 2.01, 0.048, 0.056, INK); ell(g, 1.27, 2.04, 0.016, 0.016, '#fff');
    path(g, [[1.3, 1.58], [1.74, 1.38], [1.36, 1.4]], '#fff6e0', INK, 0.03);
  });
}
// our own plain video player frame (no logo of any site)
function player(x, sec, k) {
  x.save(); const sc = back(k); x.translate(540, 500); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.92)'; x.beginPath(); x.roundRect(-430, -150, 860, 300, 40); x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#fff'; x.font = '700 54px P'; x.fillText('YOUTUBE VIDEO NO. 1', 0, -80);
  x.fillStyle = '#ffe04d'; x.font = '700 104px P'; x.fillText(`0:${String(sec).padStart(2, '0')}`, 0, 25);
  x.fillStyle = '#4a4560'; x.fillRect(-370, 104, 740, 16); x.fillStyle = '#ff2f55'; x.fillRect(-370, 104, 740 * clamp(sec / 19), 16); ell(x, -370 + 740 * clamp(sec / 19), 112, 20, 20, '#ff2f55');
  x.restore(); x.textBaseline = 'alphabetic';
}

// ---------- the recruiting props ----------
function hugSign(x, c, px, pz, t) {
  billboard(x, c, [px, 0, pz], g => {
    line(g, [[0.62, 0], [0.62, 2.2]], '#8a5a30', 0.09);
    g.save(); g.translate(0.62, 2.42 + Math.sin(t * 3) * 0.02); g.rotate(-0.07); rbox(g, -0.72, -0.36, 1.44, 0.72, 0.08, '#fff6ea', INK, 0.05); label(g, 'FREE', 0, 0.15, 30, '#e8263f'); label(g, 'HUGS', 0, -0.17, 30, '#e8263f'); g.restore();
  });
}
function tumbleweed(x, c, t, t0) {
  const px = -3.2 + (t - t0) * 3.4;
  billboard(x, c, [px, 0.32 + Math.abs(Math.sin((t - t0) * 6)) * 0.28, 3.9], g => { g.rotate(-(t - t0) * 6); for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 0.22 + rnd(i) * 0.1; g.beginPath(); g.arc(Math.cos(a) * 0.05, Math.sin(a) * 0.05, r, a, a + 3.6); g.strokeStyle = i % 2 ? '#8a6a3a' : '#c49a54'; g.lineWidth = 0.028; g.stroke(); } });
}
function pigeon(x, c, px, py, pz, t, o = {}) {
  billboard(x, c, [px, py, pz], g => {
    g.scale((o.dir || 1) * (o.s || 1), o.s || 1);
    const flap = o.fly ? Math.sin(t * 22) : 0;
    [[-0.06, 0], [0.09, 0]].forEach(([fx]) => { if (!o.fly) line(g, [[fx, -0.16], [fx, -0.32]], '#ff8c5a', 0.035); });
    path(g, [[-0.2, 0.06], [-0.55, 0.14], [-0.5, -0.04], [-0.2, -0.1]], '#6f7890', INK, 0.03);
    ell(g, 0, 0, 0.3, 0.2, '#9aa3bd', INK, 0.035);
    ell(g, 0.2, 0.22, 0.14, 0.14, '#aab3cc', INK, 0.032);
    path(g, [[0.31, 0.25], [0.46, 0.2], [0.31, 0.17]], '#ffb02e', INK, 0.018);
    ell(g, 0.24, 0.24, 0.045, 0.048, '#fff', INK, 0.014); ell(g, 0.25, 0.235, 0.022, 0.024, INK);
    g.beginPath(); g.arc(0.19, 0.3, 0.16, 0.05, Math.PI - 0.05); g.closePath(); g.fillStyle = '#16b8b0'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.03; g.stroke();
    line(g, [[-0.02, 0.12], [0.02, -0.06]], '#ffd34d', 0.035); ell(g, 0.02, -0.08, 0.045, 0.045, '#ffd34d', INK, 0.012);
    path(g, [[-0.16, 0.04], [0.1, 0.06], [-0.14, 0.06 + (o.fly ? flap * 0.42 : -0.16)]], '#7c86a4', INK, 0.03);
  });
}
// a banner under three party balloons; Dave hangs on to it
function banner(x, c, px, y, pz, t) {
  billboard(x, c, [px + Math.sin(t * 2) * 0.08, y, pz], g => {
    g.rotate(Math.sin(t * 2.4) * 0.06);
    [[-1.05, 3.9, '#ff4f6d'], [0, 4.25, '#ffd34d'], [1.05, 3.85, '#4fe3d8']].forEach(([bx, by, col], i) => { line(g, [[(i - 1) * 0.9, 3.0], [bx, by - 0.55]], '#f4f0ff', 0.02); ell(g, bx, by, 0.46, 0.57, col, INK, 0.045); ell(g, bx - 0.16, by + 0.2, 0.09, 0.14, 'rgba(255,255,255,.7)', null, 0, 0.5); path(g, [[bx - 0.06, by - 0.62], [bx + 0.06, by - 0.62], [bx, by - 0.53]], col, INK, 0.018); });
    rbox(g, -1.4, 2.25, 2.8, 0.8, 0.1, '#16b8b0', INK, 0.055); label(g, 'JOIN TEAM DAVE', 0, 2.65, 32, '#fff', INK);
    line(g, [[-0.5, 2.25], [-0.35, 1.75]], '#f4f0ff', 0.022); line(g, [[0.5, 2.25], [0.35, 1.75]], '#f4f0ff', 0.022);
  });
}
// the chicken (rubber in part 1; today it wakes up its ancestors)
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
const holdChicken = ang => (g, arms) => { g.save(); g.translate(arms[1][2], arms[1][3]); g.rotate(ang); chickenShape(g); g.restore(); };
function dinoChicken(x, c, px, pz, t, s, roar) {
  shadow(x, c, px, pz, 0.5 * s);
  billboard(x, c, [px, 0, pz], g => {
    g.scale(-s, s); g.translate(0, 0.14);
    if (s > 1.6) { g.beginPath(); g.moveTo(-0.12, 0.62); g.quadraticCurveTo(-0.55, 0.52 + Math.sin(t * 5) * 0.06, -0.86, 0.86); g.quadraticCurveTo(-0.5, 0.24, -0.08, 0.34); g.closePath(); g.fillStyle = '#e8b62f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.022; g.stroke(); for (let i = 0; i < 6; i++) { const u = i / 6; path(g, [[-0.19 + u * 0.14, 0.42 + u * 0.46], [-0.33 + u * 0.14, 0.55 + u * 0.46], [-0.13 + u * 0.14, 0.53 + u * 0.46]], '#e8262f', INK, 0.013); } }
    chickenShape(g);
    if (s > 1.6) { line(g, [[0.09, 1.13], [0.27, 1.09]], INK, 0.03); if (roar) { path(g, [[0.27, 1.02], [0.52, 0.99], [0.27, 0.86]], '#8a1c35', INK, 0.018); for (let i = 0; i < 4; i++) path(g, [[0.3 + i * 0.045, 1.0], [0.33 + i * 0.045, 1.0], [0.315 + i * 0.045, 0.945]], '#fff', INK, 0.006); } }
  });
}

// ---------- cards ----------
function step(x, n, s1, s2, k) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, 430); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-470, -175, 940, 350, 50); x.fill(); x.lineWidth = 13; x.strokeStyle = '#ffd21f'; x.stroke();
  ell(x, -325, 0, 108, 108, '#ffd21f', INK, 12);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = INK; x.font = '700 140px P'; x.fillText(String(n), -325, 10);
  x.fillStyle = '#fff'; x.font = '700 88px P'; x.fillText(s1, 120, s2 ? -55 : 4, 610);
  if (s2) { x.fillStyle = '#4ff0e0'; x.fillText(s2, 120, 62, 610); }
  x.restore(); x.textBaseline = 'alphabetic';
}
function commentBox(x, typed, k, t) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, 800); x.scale(sc, sc);
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-440, -110, 880, 220, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  ell(x, -330, 0, 62, 62, '#ff7a59', INK, 8); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 60px P'; x.fillText('?', -330, 4);
  x.textAlign = 'left'; x.fillStyle = typed ? INK : '#9a96a8'; x.font = '700 76px P'; const s = typed || 'Add a comment...'; x.fillText(s, -240, 6, 640);
  if (Math.sin(t * 9) > 0) { const w = Math.min(640, x.measureText(typed).width); x.fillStyle = '#2f6fe0'; x.fillRect(-232 + w, -44, 8, 88); }
  x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}
function plane(x, px, py, s, rot) {
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s);
  path(x, [[-150, 10], [160, -90], [30, 120], [-10, 40]], '#ffffff', INK, 12); path(x, [[-10, 40], [160, -90], [-30, 90]], '#cfe2ff', INK, 9);
  x.restore();
}
// the sign-up sheet: only real names; the other places are open
function sheet(x, k) {
  if (k < 0) return;
  [[60, '#ff7a59', 'TEAM DAVE', [FAN, 'you?', 'you?', 'you?']], [550, '#7b5cf0', 'TEAM GIO', ['you?', 'you?', 'you?', 'you?']]].forEach(([px, col, head, list], side) => {
    const a = back(clamp((k - side * 0.12) / 0.22)); if (a <= 0) return;
    x.save(); x.translate(px + 235, 480); x.scale(a, a);
    x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-235, -250, 470, 500, 36); x.fill(); x.lineWidth = 11; x.strokeStyle = col; x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.font = '700 56px P'; x.fillText(head, 0, -190);
    list.forEach((n, i) => { x.fillStyle = n === 'you?' ? '#77728c' : '#7dff9a'; x.font = '700 46px P'; x.fillText(`${i + 1}. ${n}`, 0, -100 + i * 76, 430); });
    x.fillStyle = '#c9c2e8'; x.font = '700 36px P'; x.fillText('... up to 20', 0, 204);
    x.restore(); x.textBaseline = 'alphabetic';
  });
}
function row(x, c, t, t0, style, x0, x1, z, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const k = clamp((t - t0 - i * 0.07) / 0.22); if (k <= 0) continue;
    const px = lerp(x0, x1, n === 1 ? 0.5 : i / (n - 1));
    actor(x, c, px, z, { style, pose: ['wave', 'panic', 'hips', 'thumb'][(i + (o.shift || 0)) % 4], mood: ['angry', 'laugh', 'effort', 'happy'][(i + (o.shift || 0)) % 4], flip: !!o.flip, bob: Math.max(0, Math.sin(t * 7 + i + z)) * 0.07 }, (1 - back(k)) * -1.2);
  }
}

episode({
  title: 'AUSTRALIA LOST\nTO BIRDS?!',
  titleEnd: 2.7,
  tail: 0.55,
  maxWords: 2,
  maxChars: 14,
  text: 'In 1932, Australia went to war with birds. And lost. So why is Dave scared of one man called Gio? Because he has an army. I have one guy. Cute guy. The first YouTube video ever? A man talking about elephants for nineteen seconds. He didn\'t even try. Dave started a whole war and has 17 subscribers. So he recruits. Free hugs? Nobody. A pigeon in a uniform? Gone. A giant balloon banner? Also gone. With Dave on it. Then that one guy brings a weapon. A chicken. Gio laughs. Big mistake. Birds are living dinosaurs. He brought a dinosaur. But here\'s my problem. In February, it gets way harder for new channels to get paid on YouTube. For Shorts: a thousand subscribers and twenty million views in ninety days. I can\'t do that alone. Those birds were emus. Twenty thousand of them. The army gave up. Boys, be my emus. One: subscribe. Two: type TEAM DAVE under this video. Three: send this to one friend. The first twenty of each team fight in the next battle. Or type TEAM GIO. Your funeral. And never forget:',
  colors: [['Because he has an army I have one guy', '#7ff0e6'], ['Cute guy', '#cdb4ff'],
    ['But here\'s my problem In February it gets way harder for new channels to get paid on YouTube For Shorts a thousand subscribers and twenty million views in ninety days I can\'t do that alone Those birds were emus Twenty thousand of them The army gave up Boys be my emus One subscribe Two type TEAM DAVE under this video Three send this to one friend The first twenty of each team fight in the next battle Or type TEAM GIO Your funeral', '#7ff0e6']],
  shots: [
    // ----- 1. the hook: a war against birds -----
    { from: 0, name: 'chase', draw(t, lt, k) { const c = view({ z: 0.3 + 0.3 * ease(k), sx: Math.sin(t * 31) * 5, sy: Math.cos(t * 27) * 4 }); return { c, bg: x => field(x, c, t), fg: x => chase(x, c, t) }; } },
    { from: 'And lost', name: 'birdsWin', blur: 6, draw(t, lt, k) { const c = closeCam(0.55, 4.6, { dist: 1.7 - 0.2 * ease(k), y: 1.72, cy: 880 }); return { c, bg: blurBg((x, w) => field(x, w, t)), fg: x => { emu(x, c, 0, 4.6, t, { smug: true }); txt(x, 'BIRDS 1', 300, 460, 110, '#7dff9a', pop(t, at('And lost')), -0.08); txt(x, 'ARMY 0', 760, 600, 110, '#ff5c5c', pop(t, at('lost')), 0.08); } }; } },
    // ----- 2. Gio -----
    { from: 'So why', name: 'scared', blur: 5, draw(t, lt, k) { const c = closeCam(-0.1, 4.4, { dist: 2.35 - 0.35 * ease(k), y: 1.5, cy: 960 }); return { c, bg: blurBg((x, w) => { bayou3d(x, w, t); actor(x, w, 1.02, 3.7, { style: 'buddy', pose: 'hips', mood: 'smug', look: [-1, 0], noShadow: true }, 0.95); }), fg: x => { dave(x, c, -0.45, 4.4, { mood: 'worried', pose: 'panic', look: [1, 0.4], tilt: Math.sin(t * 26) * 0.025, noShadow: true }); if (t > at('Gio')) card(x, 'GIO', 810, 540, 92, '#7b5cf0', '#fff', pop(t, at('Gio')), 0.07); } }; } },
    { from: 'Because he', name: 'gioArmy', blur: 2, draw(t, lt, k) { const c = view({ y: lerp(1.7, 3.1, ease(k)), z: lerp(0.3, -0.8, ease(k)), pitch: lerp(-0.1, -0.28, ease(k)), sx: jolt(t, at('army'), 26) }); return { c, bg: x => bayou3d(x, c, t), fg: x => { [[9.4, 7], [7.9, 6], [6.6, 5]].forEach(([z, n], i) => row(x, c, t, at('Because he') + i * 0.14, 'teamG', -2.7, 2.7, z, n, { shift: i })); gio(x, c, 0, 4.7, { pose: 'present', mood: 'smug', look: [0, 0] }); txt(x, 'HIS ARMY', 540, 450, 120, '#cdb4ff', pop(t, at('army') - 0.1), -0.05); } }; } },
    { from: 'I have', name: 'oneGuy', blur: 1, draw(t, lt, k) { const c = view({ z: lerp(1.3, 0.2, ease(k / 0.7)), y: 1.65 }); return { c, bg: x => bayou3d(x, c, t), fg: x => { dave(x, c, -0.55, 4.5, { pose: 'present', mood: 'happy', flip: true, look: [1, 0] }); actor(x, c, 0.62, 4.6, { style: 'fan1', pose: 'wave', mood: 'happy', bob: Math.abs(Math.sin(t * 6)) * 0.06 }); tag(x, c, 0.62, 4.6, 2.45, FAN, '#16b8b0', pop(t, at('one guy') - 0.2), 50); txt(x, 'MY ARMY:', 540, 440, 96, '#fff', pop(t, at('I have'))); txt(x, '1 GUY', 540, 600, 170, '#ffe04d', pop(t, at('one guy'))); bayouFront(x, t); } }; } },
    { from: 'Cute guy', name: 'cute', blur: 8, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 1.8 - 0.2 * ease(k), y: 1.48, cy: 930 }); return { c, bg: blurBg((x, w) => bayou3d(x, w, t)), fg: x => gio(x, c, 0, 4.6, { mood: 'smug', pose: 'present', tilt: 0.13, noShadow: true }) }; } },
    // ----- 3. the first video on YouTube -----
    { from: 'The first YouTube', name: 'zoo', draw(t, lt, k) { const c = view({ x: lerp(0.5, 0.0, ease(k)), z: lerp(-0.3, 0.3, ease(k)) }); return { c, bg: x => zoo(x, c, t), fg: x => { elephant(x, c, -0.9, 6.4, t); actor(x, c, 0.95, 4.4, { style: 'zoo', pose: 'present', mood: Math.sin(t * 11) > 0 ? 'happy' : 'neutral', look: [-0.4, 0] }); player(x, Math.floor(clamp((t - at('The first YouTube')) / 1.6) * 2), pop(t, at('video') - 0.1)); } }; } },
    { from: 'A man', name: 'trunks', blur: 4, draw(t, lt, k) { const c = view({ x: -0.55, y: 1.85, z: lerp(2.0, 2.7, ease(k)), pitch: -0.01 }); return { c, bg: x => zoo(x, c, t), fg: x => { elephant(x, c, -1.1, 6.2, t); actor(x, c, 0.45, 5.2, { style: 'zoo', pose: 'point', flip: true, mood: 'happy', look: [1, 0] }); player(x, Math.round(clamp((t - at('A man')) / (at('seconds') - at('A man'))) * 17) + 2, 1); } }; } },
    { from: 'He didn\'t', name: 'noEffort', blur: 9, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 2.1 - 0.2 * ease(k), y: 1.45, cy: 940 }); return { c, bg: blurBg((x, w) => { zoo(x, w, t); elephant(x, w, -0.6, 6.4, t); }), fg: x => { actor(x, c, 0, 4.6, { style: 'zoo', pose: 'present', mood: 'smug', tilt: 0.1, noShadow: true }); card(x, 'ZERO EFFORT', 540, 450, 80, '#14101f', '#7dff9a', pop(t, at('even') - 0.1), -0.05); } }; } },
    { from: 'Dave started', name: 'seventeen', blur: 3, draw(t, lt, k) { const c = view({ z: lerp(0.2, 0.6, ease(k)) }); return { c, bg: x => winter3d(x, c, t), fg: x => { dave(x, c, 0, 4.3, { mood: t > at('17') ? 'worried' : 'smug', pose: t > at('17') ? 'panic' : 'hips', look: [0, 0] }); txt(x, 'A WHOLE WAR...', 540, 330, 82, '#fff', pop(t, at('war', 2) - 0.1), -0.03); subCounter(x, t - at('has 17') + 0.1, t > at('17') - 0.05 ? SUBSCRIBERS : '...', 560); } }; } },
    // ----- 4. recruiting -----
    { from: 'So he', name: 'recruit', blur: 2, draw(t, lt, k) { const c = view({ z: lerp(-0.2, 0.5, ease(k)), sx: jolt(t, at('So he'), 24) }); return { c, bg: x => winter3d(x, c, t), fg: x => { dave(x, c, 0, 4.2, { mood: 'laugh', pose: 'wave', bob: Math.abs(Math.sin(t * 9)) * 0.1 }); card(x, 'RECRUITING!', 540, 450, 100, '#ffd21f', INK, pop(t, at('So he') + 0.1), -0.06); winterFront(x, t); } }; } },
    { from: 'Free hugs', name: 'hugs', blur: 2, draw(t, lt, k) { const c = view({ z: lerp(0.5, 0.8, ease(k)) }); return { c, bg: x => winter3d(x, c, t), fg: x => { hugSign(x, c, 0, 4.3, t); dave(x, c, -0.25, 4.3, { mood: 'happy', arms: [[-0.62, 1.2, -0.95, 1.4], [0.5, 1.0, 0.86, 1.15]] }); winterFront(x, t); txt(x, 'TRY 1', 230, 330, 72, '#ffe04d', pop(t, at('Free hugs')), -0.1); } }; } },
    { from: 'Nobody', name: 'nobody', draw(t, lt, k) { const c = view({ y: 2.4, z: -1.2, pitch: -0.1 }); return { c, bg: x => winter3d(x, c, t), fg: x => { hugSign(x, c, 0.1, 4.4, t); dave(x, c, -0.15, 4.4, { mood: 'worried', pose: 'idle', tilt: 0.12, look: [-1, -0.3] }); tumbleweed(x, c, t, at('Nobody') - 0.3); txt(x, 'NOBODY.', 540, 470, 130, '#ff5c5c', pop(t, at('Nobody'))); } }; } },
    { from: 'A pigeon', name: 'pigeon', blur: 6, draw(t, lt, k) { const c = closeCam(0.1, 4.6, { dist: 3.2 - 0.3 * ease(k), y: 1.35, cy: 940 }); return { c, bg: blurBg((x, w) => rooftop3d(x, w, t)), fg: x => { dave(x, c, -0.45, 4.6, { mood: 'happy', flip: false, arms: [[-0.36, 0.88, -0.38, 0.62], [0.5, 1.02, 0.84, 1.22]], look: [1, 0], noShadow: true }); pigeon(x, c, 0.62, 1.4, 4.55, t, { s: 1.0, dir: -1 }); card(x, 'PRIVATE PIGEON', 540, 430, 68, '#16b8b0', '#fff', pop(t, at('uniform') - 0.2), -0.05); txt(x, 'TRY 2', 230, 300, 72, '#ffe04d', pop(t, at('A pigeon')), -0.1); } }; } },
    { from: 'Gone', name: 'pigeonGone', blur: 4, draw(t, lt, k) { const c = closeCam(0.1, 4.6, { dist: 2.95, y: 1.35, cy: 940 }); const u = easeOut(lt / 0.7); return { c, bg: blurBg((x, w) => rooftop3d(x, w, t)), fg: x => { dave(x, c, -0.45, 4.6, { mood: 'shock', pose: 'panic', look: [1, 1], noShadow: true }); pigeon(x, c, 0.62 + u * 1.2, 1.5 + u * 1.1, 4.55, t, { s: 1.0, fly: true }); txt(x, 'GONE.', 540, 430, 140, '#ff5c5c', pop(t, at('Gone'))); } }; } },
    { from: 'A giant', name: 'banner', draw(t, lt, k) { const c = view({ y: 0.9, z: lerp(-1.1, -0.7, ease(k)), pitch: 0.1 }); return { c, bg: x => beach3d(x, c, t), fg: x => { banner(x, c, 0, 0, 4.6, t); dave(x, c, 0, 4.55, { mood: 'happy', pose: 'panic' }); beachFront(x, t); txt(x, 'TRY 3', 250, 320, 80, '#ffe04d', pop(t, at('A giant')), -0.1); } }; } },
    { from: 'Also gone', name: 'lift', draw(t, lt, k) { const c = view({ y: 0.9, z: -0.7, pitch: 0.11 }); const u = ease(lt / 1.2) * 2.3; return { c, bg: x => beach3d(x, c, t * 2), fg: x => { banner(x, c, 0, u, 4.6, t * 1.6); dave(x, c, 0, 4.55, { mood: 'shock', pose: 'panic', rot: Math.sin(t * 6) * 0.12, noShadow: true }, u); gale(x, t, 0.5); } }; } },
    { from: 'With Dave', name: 'skyDave', draw(t, lt, k) { const c = cam({ x: 0, y: 1.7, z: 0, f: 1100, cy: 1060, noBoost: true }); return { c, bg: x => { skyFull(x, t, { sink: 200 * ease(k) }); LIGHT = { x: 790, y: 1420, col: [255, 210, 140], rays: 0.3, bloom: 0.2, top: '#2a2fb0', bot: '#ff8a4a' }; }, fg: x => { const y = -0.9 + 1.5 * ease(k); banner(x, c, 0.1, y, 6.2, t * 1.4); dave(x, c, 0.1, 6.15, { mood: 'shock', pose: 'panic', rot: Math.sin(t * 5) * 0.2, noShadow: true }, y); txt(x, 'BYE, DAVE', 540, 1470, 96, '#fff', pop(t, at('on it') - 0.1), 0.05); } }; } },
    // ----- 5. the chicken -----
    { from: 'Then that', name: 'hero', blur: 4, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 3.2 - 0.7 * ease(k), y: 1.4, cy: 960 }); return { c, bg: blurBg((x, w) => bayou3d(x, w, t)), fg: x => { speedLines(x, 0.4 * clamp(1 - lt), t); actor(x, c, lerp(1.7, 0, easeOut(lt / 0.7)), 4.6, { style: 'fan1', pose: 'hips', mood: 'smug', shades: clamp((lt - 0.5) / 0.3), walk: lt < 0.7 ? t * 12 : undefined }); tag(x, c, 0, 4.6, 2.42, FAN, '#16b8b0', pop(t, at('one guy brings')), 46); } }; } },
    { from: 'A chicken', name: 'chicken', blur: 12, draw(t, lt, k) { const c = closeCam(0.15, 4.6, { dist: 1.55 - 0.15 * ease(k), y: 1.55, cy: 940 }); return { c, bg: blurBg((x, w) => bayou3d(x, w, t)), fg: x => { billboard(x, c, [0.05, 0.85, 4.6], g => { g.rotate(Math.sin(t * 7) * 0.05); chickenShape(g); }); txt(x, 'A CHICKEN.', 540, 300, 120, '#ffe04d', pop(t, at('A chicken'))); } }; } },
    { from: 'Gio laughs', name: 'laugh', blur: 7, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 2.0 - 0.2 * ease(k), y: 1.45, cy: 950 }); return { c, bg: blurBg((x, w) => bayou3d(x, w, t)), fg: x => { gio(x, c, 0, 4.6, { pose: 'belly', mood: 'laugh', tilt: 0.1 + Math.sin(t * 13) * 0.07, bob: Math.abs(Math.sin(t * 13)) * 0.05, noShadow: true }); txt(x, 'HA HA HA!', 640, 420 + Math.sin(t * 13) * 14, 110, '#fff', pop(t, at('Gio laughs') + 0.1), 0.1); } }; } },
    { from: 'Big mistake', name: 'mistake', blur: 14, draw(t, lt, k) { const c = closeCam(0.17, 4.6, { dist: 1.35 - 0.6 * ease(k), y: 1.86, cy: 920 }); c.sx = Math.sin(t * 50) * 10 * k; return { c, bg: blurBg((x, w) => bayou3d(x, w, t)), fg: x => { dim(x, 0.35 * ease(k * 2)); billboard(x, c, [0, 0.85, 4.6], g => { chickenShape(g); line(g, [[0.12, 1.15], [0.27, 1.09]], INK, 0.026); ell(g, 0.2, 1.07, 0.016, 0.016, '#ff2f55'); }); txt(x, 'BIG MISTAKE.', 540, 360, 108, '#ff5c5c', pop(t, at('Big mistake'))); } }; } },
    { from: 'Birds are', name: 'grow', blur: 2, draw(t, lt, k) { const e = ease(lt / 1.4); const c = view({ y: lerp(1.3, 1.5, e), z: lerp(0.8, -1.4, e), pitch: lerp(0, 0.14, e), sx: Math.sin(t * 45) * 16 * e, sy: Math.cos(t * 39) * 10 * e }); return { c, bg: x => bayou3d(x, c, t), fg: x => { gio(x, c, -1.15, 4.3, { pose: 'panic', mood: 'shock', look: [1, 1] }); dinoChicken(x, c, 0.55, 5.4, t, lerp(1.1, 4.2, e), false); card(x, 'BIRDS = DINOSAURS', 540, 330, 70, '#14101f', '#7dff9a', pop(t, at('living') - 0.1), -0.04); } }; } },
    { from: 'He brought', name: 'roar', draw(t, lt, k) { const go = at('dinosaur'), c = view({ y: 1.5, z: -1.4, pitch: 0.12, sx: jolt(t, go, 40, 0.6), sy: jolt(t, go, 24, 0.6) }); return { c, bg: x => bayou3d(x, c, t), fg: x => { const u = clamp((t - go) / 0.8); dinoChicken(x, c, 0.55, 5.4, t, 4.2 + 0.2 * Math.sin(t * 8), t > go - 0.1); if (u < 1) actor(x, c, -1.15 - u * 1.6, 4.3, { style: 'buddy', pose: u > 0 ? 'fly' : 'panic', mood: u > 0 ? 'dizzy' : 'shock', rot: -u * 6, noShadow: u > 0 }, u * 2.6); burst(x, 320, 560, 'ROAR!', 1.15, (t - go) / 1.1); bayouFront(x, t); } }; } },
    // ----- 6. the real part -----
    { from: 'But here\'s', name: 'real', blur: 11, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 2.3 - 0.45 * ease(k), y: 1.48, cy: 960 }); return { c, bg: blurBg((x, w) => rooftop3d(x, w, t)), fg: x => { dim(x, 0.28); dave(x, c, 0, 4.6, { mood: 'worried', pose: 'idle', look: [0, 0], noShadow: true }); card(x, 'REAL TALK', 540, 430, 90, '#fff6ea', INK, pop(t, at('But')), -0.04); } }; } },
    { from: 'In February', name: 'feb', blur: 9, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 3.8, y: 1.35, cy: 1190 }); return { c, bg: blurBg((x, w) => rooftop3d(x, w, t)), fg: x => { dim(x, 0.3); dave(x, c, 0, 4.6, { mood: 'worried', pose: 'present', noShadow: true }); const a = back(pop(t, at('February') - 0.1, 0.25)); if (a > 0) { x.save(); x.translate(540, 480); x.scale(a, a); x.rotate(-0.03); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-330, -240, 660, 480, 40); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#e8263f'; x.beginPath(); x.roundRect(-330, -240, 660, 140, [40, 40, 0, 0]); x.fill(); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 76px P'; x.fillText('FEBRUARY 2027', 0, -166, 600); x.fillStyle = INK; x.font = '700 250px P'; x.fillText('1', 0, 70); x.restore(); x.textBaseline = 'alphabetic'; } if (t > at('harder')) txt(x, 'WAY HARDER', 540, 835, 100, '#ff5c5c', pop(t, at('harder')), -0.05); } }; } },
    { from: 'For Shorts', name: 'rules', blur: 10, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 4.2 - 0.3 * ease(k), y: 1.35, cy: 1185 }); return { c, bg: blurBg((x, w) => rooftop3d(x, w, t)), fg: x => { dim(x, 0.45); dave(x, c, 0, 4.6, { mood: t > at('twenty') ? 'shock' : 'worried', pose: t > at('twenty') ? 'panic' : 'idle', noShadow: true }); txt(x, 'NEW CHANNELS NEED', 540, 240, 70, '#fff', pop(t, at('For Shorts'))); card(x, '1,000 SUBS', 540, 385, 104, '#16b8b0', '#fff', pop(t, at('thousand') - 0.1), -0.03); txt(x, '+', 540, 515, 100, '#ffe04d', pop(t, at('and twenty'))); card(x, '20 MILLION VIEWS', 540, 645, 88, '#ff2f55', '#fff', pop(t, at('twenty') - 0.1), 0.03); card(x, 'IN 90 DAYS', 540, 820, 78, '#ffd21f', INK, pop(t, at('ninety') - 0.1), -0.02); } }; } },
    { from: 'I can\'t', name: 'alone', draw(t, lt, k) { const c = view({ y: lerp(2.0, 3.6, ease(k)), z: lerp(0.2, -2.4, ease(k)), pitch: lerp(-0.2, -0.36, ease(k)) }); return { c, bg: x => winter3d(x, c, t), fg: x => { dave(x, c, 0, 4.4, { mood: 'worried', pose: 'idle', tilt: 0.1 }); txt(x, 'ME. ALONE.', 540, 430, 110, '#fff', pop(t, at('alone') - 0.1)); } }; } },
    { from: 'Those birds', name: 'emus', draw(t, lt, k) { const c = view({ z: lerp(0.2, 0.7, ease(k)) }); return { c, bg: x => field(x, c, t), fg: x => { [[-1.5, 6.4], [1.6, 6.0], [0.3, 7.4], [-2.4, 8.6], [2.6, 8.2]].forEach(([px, pz], i) => emu(x, c, px, pz, t, { ph: i * 1.3 })); emu(x, c, -0.4, 4.3, t, { honk: Math.sin(t * 8) > 0 }); card(x, 'EMUS', 540, 450, 150, '#14101f', '#ffe04d', pop(t, at('emus') - 0.1), -0.05); } }; } },
    { from: 'Twenty thousand', name: 'horde', draw(t, lt, k) { return { c: WORLD(), bg: x => { field(x, view({ y: 3.4, pitch: -0.06 }), t); emuHorde(x, t, { hz: 700 - 40 * ease(k), h: 3.6 + ease(k), near: 6.5 }); }, fg: x => { card(x, '20,000 EMUS', 540, 440, 110, '#14101f', '#ffe04d', pop(t, at('Twenty thousand') + 0.05), -0.04); } }; } },
    { from: 'The army', name: 'gaveUp', blur: 4, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 3.3 - 0.3 * ease(k), y: 1.45, cy: 980 }); return { c, bg: blurBg((x, w) => field(x, w, t)), fg: x => { emu(x, c, 1.45, 4.9, t, { smug: true, dir: -1 }); actor(x, c, -0.4, 4.6, { style: 'aus', pose: 'wave', mood: 'worried' }); billboard(x, c, [0.34, 0, 4.55], g => { line(g, [[0, 1.55], [0, 2.55]], '#8a5a30', 0.06); const w = Math.sin(t * 9) * 0.06; path(g, [[0, 2.55], [0.7, 2.5 + w], [0.66, 2.1 + w], [0, 2.14]], '#fff', INK, 0.035); }); txt(x, 'WE GIVE UP', 540, 330, 100, '#fff', pop(t, at('gave') - 0.1), -0.05); } }; } },
    { from: 'Boys be', name: 'boys', blur: 1, draw(t, lt, k) { const c = view({ y: lerp(1.7, 3.0, ease(k)), z: lerp(0.4, -0.9, ease(k)), pitch: lerp(-0.1, -0.26, ease(k)), sx: jolt(t, at('emus', 2), 28) }); return { c, bg: x => field(x, c, t), fg: x => { [[9.2, 7], [7.6, 6], [6.2, 5]].forEach(([z, n], i) => row(x, c, t, at('Boys be') + 0.1 + i * 0.16, 'teamD', -2.8, 2.8, z, n, { shift: i })); dave(x, c, 0, 4.4, { mood: 'laugh', pose: 'panic', bob: Math.abs(Math.sin(t * 7)) * 0.08 }); txt(x, 'BOYS,', 540, 380, 130, '#fff', pop(t, at('Boys be')), -0.04); txt(x, 'BE MY EMUS', 540, 540, 120, '#ffe04d', pop(t, at('be my') - 0.05), 0.03); } }; } },
    // ----- 7. the three steps -----
    { from: 'One subscribe', name: 'step1', blur: 6, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 3.2, y: 1.4, cy: 1150 }); return { c, bg: blurBg((x, w) => beach3d(x, w, t)), fg: x => { dave(x, c, -0.1, 4.6, { mood: 'happy', pose: 'point', noShadow: true }); step(x, 1, 'SUBSCRIBE', '', pop(t, at('One subscribe'))); subscribe(x, clamp((t - at('One subscribe') - 0.15) / 1.0, 0.01, 1), 540, 750); } }; } },
    { from: 'Two type', name: 'step2', blur: 6, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 3.2, y: 1.4, cy: 1190 }); const full = 'TEAM DAVE', n = Math.floor(clamp((t - at('TEAM DAVE') + 0.05) / 0.7) * full.length); return { c, bg: blurBg((x, w) => beach3d(x, w, t)), fg: x => { dave(x, c, 0, 4.6, { mood: 'laugh', pose: 'thumb', noShadow: true }); step(x, 2, 'COMMENT', 'TEAM DAVE', pop(t, at('Two type'))); commentBox(x, full.slice(0, n), pop(t, at('type')), t); } }; } },
    { from: 'Three send', name: 'step3', blur: 6, draw(t, lt, k) { const c = closeCam(-0.2, 4.6, { dist: 3.2, y: 1.4, cy: 1150 }); const u = clamp((t - at('send') - 0.3) / 0.9); return { c, bg: blurBg((x, w) => beach3d(x, w, t)), fg: x => { dave(x, c, -0.68, 4.6, { mood: 'happy', pose: 'wave', noShadow: true }); actor(x, c, 0.62, 5.0, { style: 'grandpa', mood: u > 0.9 ? 'shock' : 'neutral', pose: u > 0.9 ? 'panic' : 'idle' }); step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('Three send'))); plane(x, lerp(330, 830, ease(u)), lerp(1000, 940, u) - Math.sin(u * 3.1416) * 260, 0.75, -0.25 + u * 0.6); } }; } },
    { from: 'The first twenty', name: 'signUp', blur: 3, draw(t, lt, k) { const c = view({ y: lerp(2.3, 2.6, ease(k)), z: -0.6, pitch: -0.11 }); return { c, bg: x => bayou3d(x, c, t), fg: x => { row(x, c, t, 0, 'teamD', -2.4, -0.55, 6.4, 3); row(x, c, t, 0, 'teamG', 0.55, 2.4, 6.4, 3, { flip: true, shift: 2 }); sheet(x, t - at('The first twenty')); card(x, 'FIRST 20 PER TEAM', 540, 835, 72, '#ffd21f', INK, pop(t, at('twenty', 3) - 0.1), -0.03); card(x, 'NEXT BATTLE: DEC 23', 540, 975, 64, '#ff2f55', '#fff', pop(t, at('next') - 0.1), 0.03); } }; } },
    { from: 'Or type', name: 'orGio', blur: 7, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 2.7 - 0.3 * ease(k), y: 1.4, cy: 980 }); return { c, bg: blurBg((x, w) => bayou3d(x, w, t)), fg: x => { gio(x, c, 0, 4.6, { mood: 'smug', pose: 'hips', noShadow: true }); card(x, 'OR: TEAM GIO', 540, 430, 100, '#7b5cf0', '#fff', pop(t, at('TEAM GIO') - 0.1), 0.05); } }; } },
    { from: 'Your funeral', name: 'funeral', blur: 9, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 2.4, y: 1.5, cy: 960 }); return { c, bg: blurBg((x, w) => bayou3d(x, w, t)), fg: x => { dim(x, 0.22); dave(x, c, -0.05, 4.6, { mood: 'smug', pose: 'thumb', shades: clamp(lt / 0.3), tilt: -0.08, noShadow: true }); txt(x, 'YOUR FUNERAL.', 540, 420, 104, '#4ff0e0', pop(t, at('Your funeral')), -0.05); } }; } },
    // ----- 8. back to 1932 (the loop) -----
    { from: 'And never', name: 'loop', draw(t, lt, k) { const tt = t - DUR; const c = view({ sx: Math.sin(tt * 31) * 5, sy: Math.cos(tt * 27) * 4 }); return { c, bg: x => field(x, c, tt), fg: x => chase(x, c, tt) }; } },
  ],
  sfx: () => [
    ['war', 0.05], ['bonk', at('And lost')], ['ooh', at('So why')], ['boom', at('army') - 0.05], ['pop', at('one guy')], ['horn', at('elephants')],
    ['click', at('nineteen')], ['slide', at('So he')], ['pop', at('Free hugs')], ['squawk', at('Gone')], ['whoosh', at('Also gone')], ['slide', at('With Dave')],
    ['squawk', at('A chicken') + 0.1], ['ooh', at('Gio laughs')], ['boom', at('Big mistake')], ['war', at('Birds are')], ['crash', at('dinosaur')], ['slide', at('In February')],
    ['bell', at('Twenty thousand')], ['horn', at('Boys be')], ['click', at('One subscribe') + 0.7], ['ding', at('TEAM DAVE') + 0.6], ['whoosh', at('send') + 0.3], ['bonk', at('Your funeral')],
  ],
});
