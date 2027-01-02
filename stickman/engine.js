// Engine of the channel's own 2.5D stickman Shorts. All characters, art and sound are our own.
// An episode file calls episode({...}) at the end; see README.md.
// Own 2.5D stick-figure renderer (original characters, no third-party art).
const W = 1080, H = 1920;
const cv = document.getElementById('c');
const main = cv.getContext('2d');
const layer = document.createElement('canvas'); layer.width = W; layer.height = H;
const lx = layer.getContext('2d');
const INK = '#171219';
let LIGHT = null; // a world may set this: {x, y, col:[r,g,b], rays, bloom, top, bot} for the light shader (worlds.js)
let RIM = null; // a world may set this: a coloured edge light on every character in that frame

// ---------- words and timing ----------
let WORDS = [], DUR = 0, SHOTS = [], CHUNKS = [];
const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
// idx('Dave did') = index of the first word of that phrase (n = which occurrence)
function idx(p, n = 1) {
  if (typeof p === 'number') return p;
  const q = p.split(' ').map(norm).filter(Boolean);
  for (let i = 0; i + q.length <= WORDS.length; i++) if (q.every((w, j) => norm(WORDS[i + j].w) === w) && --n === 0) return i;
  throw new Error('phrase not found in text: ' + p);
}
const at = (p, n) => WORDS[idx(p, n)].s;
const lastEnd = () => WORDS[WORDS.length - 1].e;
function buildWords(text) {
  let t = 0.15;
  const words = text.split(/\s+/).map(w => {
    const len = norm(w).length;
    const s = t; t += 0.11 + 0.043 * len; const e = t;
    if (/[.!?]"?$/.test(w)) t += 0.3; else if (/[,:]"?$/.test(w)) t += 0.14;
    return { w, s, e };
  });
  if (window.TIMINGS) {
    if (window.TIMINGS.length !== words.length) throw new Error('timings count ' + window.TIMINGS.length + ' != words ' + words.length);
    words.forEach((o, i) => { o.s = window.TIMINGS[i][0]; o.e = window.TIMINGS[i][1]; });
  }
  return words;
}

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const back = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function rnd(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

// ---------- camera ----------
function cam(o) { const c = Object.assign({ x: 0, y: 1.6, z: -3, yaw: 0, pitch: 0, f: 1500, cy: 1000, sx: 0, sy: 0 }, o); if (!o.noBoost) { c.f *= 1.11; c.cy += 85; } return c; }
function toCam(c, p) {
  const dx = p[0] - c.x, dy = p[1] - c.y, dz = p[2] - c.z;
  const cw = Math.cos(c.yaw), sw = Math.sin(c.yaw);
  const x = cw * dx - sw * dz; let z = sw * dx + cw * dz;
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  const y = cp * dy - sp * z; z = sp * dy + cp * z;
  return [x, y, z];
}
const scr = (c, v) => [W / 2 + c.sx + c.f * v[0] / v[2], c.cy + c.sy - c.f * v[1] / v[2]];
const proj = (c, p) => scr(c, toCam(c, p));
const depth = (c, p) => toCam(c, p)[2];
function clipNear(vs, near = 0.25) {
  const out = [];
  for (let i = 0; i < vs.length; i++) {
    const a = vs[i], b = vs[(i + 1) % vs.length];
    const ai = a[2] >= near, bi = b[2] >= near;
    if (ai) out.push(a);
    if (ai !== bi) { const t = (near - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), near]); }
  }
  return out;
}
function poly(x, c, pts, fill, stroke, lw) {
  const v = clipNear(pts.map(p => toCam(c, p)));
  if (v.length < 3) return;
  x.beginPath();
  v.forEach((q, i) => { const s = scr(c, q); i ? x.lineTo(s[0], s[1]) : x.moveTo(s[0], s[1]); });
  x.closePath();
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) {
    const d = v.reduce((a, q) => a + q[2], 0) / v.length;
    x.strokeStyle = stroke; x.lineWidth = Math.max(1, (lw || 0.03) * c.f / d); x.lineJoin = 'round'; x.stroke();
  }
}
function billboard(x, c, pos, fn) {
  const v = toCam(c, pos); if (v[2] < 0.35) return;
  const s = c.f / v[2], p = scr(c, v);
  x.save(); x.translate(p[0], p[1]); x.scale(s, -s); fn(x, s); x.restore();
}

// ---------- 2d shape helpers (world units, y up) ----------
function ell(x, cx, cy, rx, ry, fill, stroke, lw, rot = 0) {
  x.beginPath(); x.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2);
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
function line(x, pts, col, lw) {
  x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) x.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  else for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
  x.stroke();
}
function path(x, pts, fill, stroke, lw) {
  x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath();
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); }
}

// ---------- characters ----------
const STYLES = {
  dave: { shirt: '#ff7a59', shade: '#e2553b', hat: 'cap', hatCol: '#16b8b0', print: true },
  buddy: { shirt: '#7b5cf0', shade: '#5a3fc4', hat: 'curls', hatCol: '#7a4a24', phones: true },
  cop: { shirt: '#2f4f9e', shade: '#213a78', hat: 'police', hatCol: '#22376f', badge: true },
  biker: { shirt: '#2c2c36', shade: '#1a1a22', hat: 'helmet', hatCol: '#ffc62b' },
  grandpa: { shirt: '#7c9a63', shade: '#58734a', hat: 'old', hatCol: '#f4f4f7', specs: true },
};
const POSES = {
  idle: [[-0.36, 0.88, -0.38, 0.62], [0.36, 0.88, 0.38, 0.62]],
  hips: [[-0.52, 0.9, -0.24, 0.7], [0.52, 0.9, 0.24, 0.7]],
  present: [[-0.5, 0.95, -0.82, 1.12], [0.36, 0.86, 0.34, 0.66]],
  point: [[-0.45, 1.0, -0.86, 1.2], [0.4, 0.8, 0.26, 0.64]],
  belly: [[-0.46, 0.96, -0.86, 1.22], [0.42, 0.78, 0.1, 0.72]],
  wheel: [[-0.1, 0.82, 0.3, 0.98], [0.42, 0.86, 0.56, 1.04]],
  panic: [[-0.6, 1.3, -0.56, 1.72], [0.6, 1.3, 0.56, 1.72]],
  thumb: [[-0.34, 0.84, -0.36, 0.6], [0.56, 0.84, 0.6, 1.16]],
  push: [[0.12, 0.92, 0.62, 1.02], [0.3, 0.8, 0.66, 0.86]],
  wave: [[-0.34, 0.84, -0.36, 0.6], [0.66, 1.2, 0.72, 1.68]],
  fly: [[-0.62, 1.2, -0.9, 1.45], [0.6, 0.9, 0.92, 0.72]],
  sneak: [[-0.44, 1.02, -0.2, 1.16], [0.44, 1.02, 0.2, 1.16]],
  stop: [[-0.34, 0.84, -0.36, 0.6], [0.62, 1.02, 0.82, 1.3]],
};
function mix(a, b, t) { return a.map((arm, i) => arm.map((v, j) => lerp(v, b[i][j], t))); }

function face(x, o) {
  const m = o.mood || 'neutral', look = o.look || [0, 0];
  const hy = 1.56, ex = 0.155, ey = hy + 0.035, mx = look[0] * 0.05;
  const eyes = (open, pr = 0.043) => [-1, 1].forEach(s => {
    ell(x, s * ex + mx, ey, 0.093, 0.105 * open, '#fff', INK, 0.024);
    ell(x, s * ex + mx + look[0] * 0.035, ey + look[1] * 0.03, pr, pr * Math.min(1, open * 1.3), INK);
    ell(x, s * ex + mx + look[0] * 0.035 - 0.014, ey + look[1] * 0.03 + 0.015, 0.012, 0.012, '#fff');
  });
  const arcEyes = () => [-1, 1].forEach(s => line(x, [[s * ex - 0.085, ey - 0.02], [s * ex, ey + 0.085], [s * ex + 0.085, ey - 0.02]], INK, 0.042));
  const brow = (s, inner, outer) => line(x, [[s * 0.07 + mx, ey + inner], [s * 0.25 + mx, ey + outer]], INK, 0.042);
  const openMouth = (w, h) => {
    x.save(); x.beginPath(); x.moveTo(mx - w, hy - 0.14);
    x.quadraticCurveTo(mx, hy - 0.11, mx + w, hy - 0.14);
    x.quadraticCurveTo(mx, hy - 0.14 - h * 2, mx - w, hy - 0.14); x.closePath();
    x.fillStyle = '#4a0f1c'; x.fill(); x.clip();
    ell(x, mx, hy - 0.14 - h, w * 0.6, h * 0.45, '#ff6b7d');
    x.fillStyle = '#fff'; x.fillRect(mx - w, hy - 0.152, w * 2, 0.04);
    x.restore();
    x.beginPath(); x.moveTo(mx - w, hy - 0.14); x.quadraticCurveTo(mx, hy - 0.11, mx + w, hy - 0.14);
    x.quadraticCurveTo(mx, hy - 0.14 - h * 2, mx - w, hy - 0.14); x.strokeStyle = INK; x.lineWidth = 0.028; x.stroke();
  };
  ell(x, mx - 0.27, hy - 0.08, 0.06, 0.036, 'rgba(255,110,140,.45)');
  ell(x, mx + 0.27, hy - 0.08, 0.06, 0.036, 'rgba(255,110,140,.45)');
  if (m === 'sleep') { [-1, 1].forEach(s => line(x, [[s * ex - 0.08, ey], [s * ex, ey - 0.055], [s * ex + 0.08, ey]], INK, 0.038)); ell(x, mx, hy - 0.2, 0.045, 0.055, '#4a0f1c', INK, 0.022); }
  if (m === 'stare') { eyes(1.25, 0.024); line(x, [[mx - 0.12, hy - 0.18], [mx, hy - 0.195], [mx + 0.12, hy - 0.18]], INK, 0.03); }
  if (m === 'neutral') { eyes(1); brow(-1, 0.15, 0.15); brow(1, 0.15, 0.15); line(x, [[mx - 0.07, hy - 0.17], [mx + 0.07, hy - 0.17]], INK, 0.034); }
  if (m === 'happy') { eyes(1); brow(-1, 0.18, 0.17); brow(1, 0.18, 0.17); openMouth(0.13, 0.09); }
  if (m === 'smug') {
    eyes(1);
    [-1, 1].forEach(s => { x.fillStyle = '#f1eef4'; x.fillRect(s * ex + mx - 0.105, ey + 0.02, 0.21, 0.1); line(x, [[s * ex + mx - 0.095, ey + 0.022], [s * ex + mx + 0.095, ey + 0.022]], INK, 0.03); });
    brow(-1, 0.11, 0.11); brow(1, 0.17, 0.2);
    line(x, [[mx - 0.1, hy - 0.18], [mx + 0.02, hy - 0.23], [mx + 0.14, hy - 0.12]], INK, 0.036);
  }
  if (m === 'shock') { eyes(1.2, 0.028); brow(-1, 0.22, 0.2); brow(1, 0.22, 0.2); ell(x, mx, hy - 0.22, 0.085, 0.11, '#4a0f1c', INK, 0.03); }
  if (m === 'worried') { eyes(1.05, 0.034); brow(-1, 0.21, 0.13); brow(1, 0.21, 0.13); line(x, [[mx - 0.11, hy - 0.21], [mx - 0.04, hy - 0.17], [mx + 0.03, hy - 0.21], [mx + 0.11, hy - 0.17]], INK, 0.03);
    path(x, [[0.34, hy + 0.2], [0.39, hy + 0.07], [0.345, hy + 0.03], [0.3, hy + 0.07]], '#7fd4ff', INK, 0.018); }
  if (m === 'angry') { eyes(0.85); brow(-1, 0.09, 0.18); brow(1, 0.09, 0.18); line(x, [[mx - 0.09, hy - 0.22], [mx, hy - 0.15], [mx + 0.09, hy - 0.22]], INK, 0.034); }
  if (m === 'laugh') { arcEyes(); brow(-1, 0.18, 0.15); brow(1, 0.18, 0.15); openMouth(0.19, 0.15);
    ell(x, -0.31, hy - 0.01, 0.028, 0.045, '#7fd4ff'); ell(x, 0.31, hy - 0.01, 0.028, 0.045, '#7fd4ff'); }
  if (m === 'effort') { [-1, 1].forEach(s => line(x, [[s * ex + s * 0.07, ey + 0.07], [s * ex - s * 0.05, ey], [s * ex + s * 0.07, ey - 0.07]], INK, 0.042)); brow(-1, 0.1, 0.17); brow(1, 0.1, 0.17);
    path(x, [[mx - 0.14, hy - 0.14], [mx + 0.14, hy - 0.14], [mx + 0.11, hy - 0.24], [mx - 0.11, hy - 0.24]], '#fff', INK, 0.028); line(x, [[mx - 0.12, hy - 0.19], [mx + 0.12, hy - 0.19]], INK, 0.018); }
  if (m === 'proud') { [-1, 1].forEach(s => line(x, [[s * ex - 0.085, ey + 0.015], [s * ex, ey - 0.045], [s * ex + 0.085, ey + 0.015]], INK, 0.042)); brow(-1, 0.2, 0.18); brow(1, 0.2, 0.18); line(x, [[mx - 0.1, hy - 0.17], [mx, hy - 0.23], [mx + 0.1, hy - 0.17]], INK, 0.036); }
  if (m === 'dizzy') { [-1, 1].forEach(s => { line(x, [[s * ex - 0.06, ey - 0.06], [s * ex + 0.06, ey + 0.06]], INK, 0.04); line(x, [[s * ex - 0.06, ey + 0.06], [s * ex + 0.06, ey - 0.06]], INK, 0.04); });
    line(x, [[mx - 0.11, hy - 0.19], [mx - 0.04, hy - 0.23], [mx + 0.04, hy - 0.17], [mx + 0.11, hy - 0.21]], INK, 0.03); }
  if (o.talk !== undefined && o.talk !== null) {   // talking mouth (episode 015b): wipe the mood's mouth, draw an open mouth of size o.talk (0..1); only for moods with a small mouth
    const mo = clamp(o.talk), cy = hy - 0.2, h = 0.016 + 0.09 * mo, w = 0.075 + 0.05 * mo;
    x.save(); const pg = x.createRadialGradient(mx, cy, 0.03, mx, cy, 0.21); pg.addColorStop(0, 'rgba(236,232,241,1)'); pg.addColorStop(0.75, 'rgba(236,232,241,1)'); pg.addColorStop(1, 'rgba(236,232,241,0)'); x.fillStyle = pg; x.beginPath(); x.ellipse(mx, cy, 0.21, 0.13, 0, 0, 7); x.fill(); x.restore();
    ell(x, mx, cy + 0.02 - h * 0.35, w, h, '#4a0f1c', INK, 0.028);
    if (mo > 0.35) ell(x, mx, cy + 0.02 - h * 0.35 - h * 0.45, w * 0.62, h * 0.38, '#ff6b7d');
  }
}

function hat(x, st) {
  const hy = 1.56;
  if (st.hat === 'cap') {
    x.beginPath(); x.moveTo(-0.39, hy + 0.21); x.bezierCurveTo(-0.34, hy + 0.57, 0.34, hy + 0.57, 0.39, hy + 0.21);
    x.quadraticCurveTo(0, hy + 0.3, -0.39, hy + 0.21); x.fillStyle = st.hatCol; x.fill(); x.strokeStyle = INK; x.lineWidth = 0.034; x.stroke();
    path(x, [[0.33, hy + 0.24], [0.6, hy + 0.2], [0.58, hy + 0.14], [0.34, hy + 0.19]], st.hatCol, INK, 0.028);
    ell(x, 0, hy + 0.49, 0.035, 0.022, '#fff', INK, 0.018);
  }
  if (st.hat === 'police') {
    path(x, [[-0.45, hy + 0.3], [-0.5, hy + 0.52], [0, hy + 0.6], [0.5, hy + 0.52], [0.45, hy + 0.3]], st.hatCol, INK, 0.034);
    path(x, [[-0.45, hy + 0.3], [0.45, hy + 0.3], [0.4, hy + 0.21], [-0.4, hy + 0.21]], '#141c38', INK, 0.028);
    star(x, 0, hy + 0.42, 0.085, '#ffd34d', INK, 0.016);
  }
  if (st.hat === 'pirate') {
    path(x, [[-0.62, hy + 0.27], [-0.3, hy + 0.66], [0, hy + 0.5], [0.3, hy + 0.66], [0.62, hy + 0.27], [0, hy + 0.2]], st.hatCol, INK, 0.036);
    path(x, [[-0.62, hy + 0.27], [0, hy + 0.2], [0.62, hy + 0.27], [0.5, hy + 0.34], [-0.5, hy + 0.34]], '#2a2230', INK, 0.026);
    ell(x, 0, hy + 0.42, 0.075, 0.07, '#f4efe2', INK, 0.016); line(x, [[-0.09, hy + 0.3], [0.09, hy + 0.37]], '#f4efe2', 0.02); line(x, [[0.09, hy + 0.3], [-0.09, hy + 0.37]], '#f4efe2', 0.02);
  }
  if (st.hat === 'helmet') {
    x.beginPath(); x.arc(0, hy + 0.04, 0.47, 0.08, Math.PI - 0.08); x.quadraticCurveTo(0, hy + 0.34, 0.468, hy + 0.077);
    x.fillStyle = st.hatCol; x.fill(); x.strokeStyle = INK; x.lineWidth = 0.038; x.stroke();
    line(x, [[-0.2, hy + 0.44], [0, hy + 0.5], [0.2, hy + 0.44]], 'rgba(255,255,255,.8)', 0.04);
  }
  if (st.hat === 'old') {
    [-1, 1].forEach(s => { [[0.36, 0.14], [0.4, 0.02], [0.33, 0.25]].forEach(p => ell(x, s * p[0], hy + p[1], 0.1, 0.09, st.hatCol, INK, 0.026)); });
    line(x, [[-0.06, hy + 0.39], [0.02, hy + 0.53], [0.12, hy + 0.47]], st.hatCol, 0.045);
  }
  if (st.hat === 'straw') {
    ell(x, 0, hy + 0.29, 0.62, 0.115, st.hatCol, INK, 0.032);
    x.beginPath(); x.moveTo(-0.3, hy + 0.31); x.bezierCurveTo(-0.3, hy + 0.62, 0.3, hy + 0.62, 0.3, hy + 0.31); x.quadraticCurveTo(0, hy + 0.25, -0.3, hy + 0.31); x.fillStyle = st.hatCol; x.fill(); x.strokeStyle = INK; x.lineWidth = 0.032; x.stroke();
    line(x, [[-0.29, hy + 0.36], [0, hy + 0.31], [0.29, hy + 0.36]], '#c8243a', 0.075);
  }
  if (st.mustache) [-1, 1].forEach(s => { x.beginPath(); x.moveTo(0, hy - 0.095); x.quadraticCurveTo(s * 0.11, hy - 0.07, s * 0.2, hy - 0.1); x.quadraticCurveTo(s * 0.27, hy - 0.12, s * 0.31, hy - 0.05); x.quadraticCurveTo(s * 0.29, hy - 0.16, s * 0.17, hy - 0.145); x.quadraticCurveTo(s * 0.08, hy - 0.135, 0, hy - 0.12); x.closePath(); x.fillStyle = '#5a3a20'; x.fill(); x.strokeStyle = INK; x.lineWidth = 0.014; x.stroke(); });
  if (st.specs) {
    const ey = hy + 0.035;
    [-1, 1].forEach(s => ell(x, s * 0.155, ey, 0.125, 0.125, 'rgba(190,230,255,.18)', INK, 0.028));
    line(x, [[-0.035, ey + 0.02], [0.035, ey + 0.02]], INK, 0.028);
    [-1, 1].forEach(s => ell(x, s * 0.075, hy - 0.1, 0.095, 0.042, st.hatCol, INK, 0.022, s * -0.35));
  }
  if (st.hat === 'curls') {
    for (let i = 0; i < 9; i++) { const a = 0.35 + i * (Math.PI - 0.7) / 8; ell(x, Math.cos(a) * 0.36, hy + Math.sin(a) * 0.36, 0.13, 0.13, st.hatCol, INK, 0.028); }
    for (let i = 0; i < 7; i++) { const a = 0.55 + i * (Math.PI - 1.1) / 6; ell(x, Math.cos(a) * 0.34, hy + Math.sin(a) * 0.34, 0.1, 0.1, st.hatCol); }
  }
}
// the same head seen from behind (o.back in guy(): no face, ears, the hat from the back) - episode 015b, couch shots from behind
function hatBack(x, st) {
  const hy = 1.56;
  [-1, 1].forEach(s => ell(x, s * 0.415, hy - 0.03, 0.055, 0.09, '#ebe7ef', INK, 0.026));
  if (st.hat === 'cap') {
    x.beginPath(); x.moveTo(-0.405, hy + 0.0); x.bezierCurveTo(-0.46, hy + 0.62, 0.46, hy + 0.62, 0.405, hy + 0.0); x.quadraticCurveTo(0, hy + 0.07, -0.405, hy + 0.0); x.fillStyle = st.hatCol; x.fill(); x.strokeStyle = INK; x.lineWidth = 0.034; x.stroke();
    line(x, [[0, hy + 0.5], [0, hy + 0.06]], 'rgba(23,18,25,.28)', 0.022); line(x, [[-0.3, hy + 0.36], [-0.1, hy + 0.05]], 'rgba(23,18,25,.18)', 0.02); line(x, [[0.3, hy + 0.36], [0.1, hy + 0.05]], 'rgba(23,18,25,.18)', 0.02);
    path(x, [[-0.1, hy + 0.0], [0.1, hy + 0.0], [0.1, hy + 0.045], [-0.1, hy + 0.045]], '#0f6f6a', INK, 0.018); ell(x, 0, hy + 0.5, 0.035, 0.022, '#fff', INK, 0.018);
  }
  if (st.hat === 'curls') {
    ell(x, 0, hy + 0.04, 0.4, 0.37, st.hatCol, INK, 0.03);
    for (let i = 0; i < 16; i++) { const a = i * Math.PI * 2 / 16 + 0.2, rr = 0.33 + (i % 2) * 0.03; ell(x, Math.cos(a) * rr, hy + 0.03 + Math.sin(a) * rr * 0.95, 0.13, 0.13, st.hatCol, INK, 0.026); }
    for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9; ell(x, Math.cos(a) * 0.18, hy + 0.04 + Math.sin(a) * 0.17, 0.115, 0.115, st.hatCol); }
    ell(x, 0.12, hy + 0.2, 0.09, 0.05, 'rgba(255,255,255,.16)', null, 0, -0.5);
  }
}
function star(x, cx, cy, r, fill, stroke, lw, rot = 0, n = 5) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) { const a = rot + Math.PI / 2 + i * Math.PI / n; const rr = i % 2 ? r * 0.45 : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  path(x, pts, fill, stroke, lw);
}

// o: {style, pose, arms, mood, look, walk, rot, flip, sit, lean, tilt, crouch}
function guy(x, o) {
  const st = STYLES[o.style || 'dave'];
  x.save();
  if (o.rot) { x.translate(0, 1.0); x.rotate(o.rot); x.translate(0, -1.0); }
  if (o.flip) x.scale(-1, 1);
  const bob = o.bob || 0, lean = o.lean || 0, cr = o.crouch || 0;
  // legs
  if (!o.sit) {
    let legs = [[[-0.14, 0.62], [-0.2, 0.32], [-0.22, 0.05]], [[0.14, 0.62], [0.2, 0.32], [0.22, 0.05]]];
    if (o.walk !== undefined) legs = [0, Math.PI].map((ph, i) => { const s = Math.sin(o.walk + ph), l = Math.max(0, Math.cos(o.walk + ph)); const hx = i ? 0.1 : -0.1; return [[hx, 0.62], [hx + s * 0.2 + 0.04, 0.34 + l * 0.08], [hx + s * 0.4, 0.05 + l * 0.14]]; });
    if (cr) legs = legs.map((l, i) => [[l[0][0], 0.62 - cr], [l[1][0] + (i ? 0.2 : -0.2), 0.3 - cr * 0.4], l[2]]);
    legs.forEach((l, i) => {
      line(x, l, INK, 0.085);
      ell(x, l[2][0] + (i ? 0.05 : -0.05), l[2][1], 0.13, 0.07, INK);
      ell(x, l[2][0] + (i ? 0.08 : -0.08), l[2][1] + 0.025, 0.045, 0.018, 'rgba(255,255,255,.7)');
    });
  }
  x.translate(lean, bob - cr);
  const arms = o.arms || POSES[o.pose || 'idle'];
  const sh = [[-0.19, 1.07], [0.19, 1.07]];
  const drawArm = i => { const a = arms[i]; line(x, [sh[i], [a[0], a[1]], [a[2], a[3]]], INK, 0.078); ell(x, a[2], a[3], 0.082, 0.082, '#fff', INK, 0.034); };
  // torso
  x.beginPath();
  x.moveTo(-0.22, 1.17); x.quadraticCurveTo(0, 1.22, 0.22, 1.17);
  x.bezierCurveTo(0.33, 1.05, 0.31, 0.75, 0.29, 0.56);
  x.quadraticCurveTo(0, 0.5, -0.29, 0.56);
  x.bezierCurveTo(-0.31, 0.75, -0.33, 1.05, -0.22, 1.17); x.closePath();
  const gr = x.createLinearGradient(-0.3, 0, 0.3, 0); gr.addColorStop(0, st.shade); gr.addColorStop(0.45, st.shirt); gr.addColorStop(1, st.shirt);
  x.fillStyle = gr; x.fill(); x.strokeStyle = INK; x.lineWidth = 0.04; x.stroke();
  x.save(); x.clip(); ell(x, 0, 1.17, 0.25, 0.085, 'rgba(30,8,45,.3)'); ell(x, 0.02, 0.53, 0.4, 0.11, 'rgba(30,8,45,.24)'); ell(x, -0.3, 0.82, 0.12, 0.42, 'rgba(30,8,45,.18)'); ell(x, 0.17, 0.93, 0.055, 0.2, 'rgba(255,255,255,.2)', null, 0, 0.12); x.restore();
  if (RIM) { x.save(); x.globalAlpha = 0.75; line(x, [[0.25, 1.11], [0.285, 0.86], [0.255, 0.6]], RIM, 0.04); line(x, [[-0.21, 1.14], [-0.05, 1.19], [0.19, 1.15]], RIM, 0.022); x.restore(); }
  if (st.print && !o.back) { [[-0.14, 0.96], [0.15, 0.86], [-0.08, 0.68], [0.13, 0.66]].forEach((p, i) => { for (let k = 0; k < 4; k++) ell(x, p[0] + Math.cos(k * 1.57 + i) * 0.035, p[1] + Math.sin(k * 1.57 + i) * 0.035, 0.042, 0.016, '#fff4d6', null, 0, k * 1.57 + i); });
    line(x, [[-0.1, 1.18], [0, 1.02], [0.1, 1.18]], INK, 0.026); }
  if (st.stripes) { x.save(); x.beginPath(); x.rect(-0.27, 0.56, 0.54, 0.6); x.clip(); for (let px = -0.24; px < 0.3; px += 0.11) line(x, [[px, 0.54], [px, 1.2]], '#fff6ea', 0.036); x.restore(); [1.02, 0.88, 0.74].forEach(y => ell(x, 0, y, 0.02, 0.02, '#ffd34d', INK, 0.01)); }
  if (st.badge) { star(x, -0.12, 0.96, 0.07, '#ffd34d', INK, 0.014); x.fillStyle = '#141c38'; x.fillRect(-0.29, 0.62, 0.58, 0.07); x.fillStyle = '#ffd34d'; x.fillRect(-0.05, 0.62, 0.1, 0.07); }
  if (st.phones) { line(x, [[-0.2, 1.17], [0, 1.0], [0.2, 1.17]], '#222', 0.045); ell(x, -0.2, 1.13, 0.07, 0.085, '#ffdb4d', INK, 0.024); ell(x, 0.2, 1.13, 0.07, 0.085, '#ffdb4d', INK, 0.024); }
  if (o.style === 'biker') line(x, [[0, 1.16], [0, 0.56]], '#cfd3dd', 0.022);
  drawArm(0);
  // head
  x.save();
  if (o.tilt) { x.translate(0, 1.2); x.rotate(o.tilt); x.translate(0, -1.2); }
  const hg = x.createRadialGradient(-0.12, 1.7, 0.05, 0, 1.56, 0.48); hg.addColorStop(0, '#ffffff'); hg.addColorStop(1, '#e4dfe9');
  ell(x, 0, 1.56, 0.42, 0.405, hg, INK, 0.052);
  x.save(); x.beginPath(); x.ellipse(0, 1.56, 0.42, 0.405, 0, 0, 7); x.clip(); x.beginPath(); x.rect(-1, 0.6, 2, 2); x.ellipse(0.085, 1.625, 0.43, 0.415, 0, 0, 7); x.fillStyle = 'rgba(104,80,170,.22)'; x.fill('evenodd'); ell(x, 0.2, 1.83, 0.095, 0.05, 'rgba(255,255,255,.95)', null, 0, -0.6); ell(x, 0.08, 1.9, 0.028, 0.02, 'rgba(255,255,255,.9)'); x.restore();
  if (RIM) { x.save(); x.beginPath(); x.ellipse(0, 1.56, 0.42, 0.405, 0, 0, 7); x.clip(); x.globalAlpha = 0.7; x.strokeStyle = RIM; x.lineWidth = 0.1; x.beginPath(); x.ellipse(-0.07, 1.6, 0.42, 0.405, 0, -1.1, 1.0); x.stroke(); x.restore(); }
  if (!o.back) face(x, o);
  if (o.shades !== undefined) { const dy = (1 - easeOut(o.shades)) * 0.45; [-1, 1].forEach(s => { path(x, [[s * 0.05, 1.67 + dy], [s * 0.3, 1.68 + dy], [s * 0.26, 1.52 + dy], [s * 0.09, 1.52 + dy]], '#14141c', INK, 0.022); line(x, [[s * 0.11, 1.64 + dy], [s * 0.17, 1.58 + dy]], 'rgba(255,255,255,.7)', 0.022); }); line(x, [[-0.06, 1.65 + dy], [0.06, 1.65 + dy]], INK, 0.03); }
  if (o.back) hatBack(x, st); else hat(x, st);
  x.restore();
  drawArm(1);
  if (o.hold) o.hold(x, arms);
  x.restore();
}

// ---------- environment ----------
function sky(x, c, pal) {
  const hz = c.cy + c.sy + c.f * Math.tan(c.pitch);
  const g = x.createLinearGradient(0, hz - 1100, 0, hz);
  pal.forEach((col, i) => g.addColorStop(i / (pal.length - 1), col));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const sx = 760 - c.x * 6 - c.yaw * c.f, sy = hz - 330;
  const sg = x.createRadialGradient(sx, sy, 10, sx, sy, 420); sg.addColorStop(0, 'rgba(255,240,190,.95)'); sg.addColorStop(0.22, 'rgba(255,190,110,.45)'); sg.addColorStop(1, 'rgba(255,150,120,0)');
  x.fillStyle = sg; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff1c4'; x.beginPath(); x.arc(sx, sy, 95, 0, 7); x.fill();
  for (let i = 0; i < 6; i++) {
    const cx = ((rnd(i) * 1600 - c.x * 9) % 1600 + 1600) % 1600 - 260, cy = hz - 520 - rnd(i + 9) * 420;
    x.fillStyle = 'rgba(255,220,225,.5)';
    for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + k * 46 - 90, cy + Math.sin(k * 2) * 10, 70, 24 + rnd(i * 7 + k) * 18, 0, 0, 7); x.fill(); }
  }
}
function palm(x, c, px, pz, h, seed) {
  billboard(x, c, [px, 0, pz], g => {
    line(g, [[0, 0], [0.25 * (rnd(seed) - 0.5) * 3, h * 0.5], [0.15, h]], '#5d3a2a', 0.24);
    for (let k = 1; k < 9; k++) line(g, [[-0.09 + 0.02 * k, h * k / 9], [0.11 + 0.01 * k, h * k / 9 + 0.04]], '#3d2418', 0.04);
    for (let i = 0; i < 7; i++) {
      const a = -0.5 + i * 0.66 + rnd(seed + i) * 0.2, L = 1.4 + rnd(seed + i * 3) * 0.5;
      const ex = 0.15 + Math.cos(a) * L, ey = h + Math.sin(a) * L * 0.6 - 0.3;
      g.beginPath(); g.moveTo(0.15, h); g.quadraticCurveTo(0.15 + Math.cos(a) * L * 0.5, h + Math.sin(a) * L * 0.6 + 0.5, ex, ey);
      g.quadraticCurveTo(0.15 + Math.cos(a) * L * 0.5, h + Math.sin(a) * L * 0.4 + 0.05, 0.15, h);
      g.fillStyle = i % 2 ? '#1f7a5a' : '#2a9a68'; g.fill(); g.strokeStyle = '#124434'; g.lineWidth = 0.035; g.stroke();
    }
    ell(g, 0.1, h - 0.15, 0.14, 0.14, '#7a4a24'); ell(g, 0.3, h - 0.1, 0.12, 0.12, '#8a5a2c');
  });
}
const BCOL = ['#ff9ec4', '#8fe3d8', '#ffd58a', '#c7a6ff', '#ffb197', '#9fd0ff'];
function street(x, c) {
  sky(x, c, ['#3b2a78', '#8a47a8', '#f2688f', '#ffb37a']);
  // far skyline
  for (let i = -14; i < 15; i++) {
    const bx = i * 7 + Math.round(c.x / 7) * 7, k = Math.round(bx / 7);
    const h = 5 + rnd(k) * 11;
    poly(x, c, [[bx, 0, 70], [bx + 5, 0, 70], [bx + 5, h, 70], [bx, h, 70]], '#7a3f86');
    for (let r = 1; r < h - 1; r += 1.6) for (let q = 0.6; q < 4.5; q += 1.3) if (rnd(k * 31 + r * 7 + q) > 0.55) poly(x, c, [[bx + q, r, 69.9], [bx + q + 0.6, r, 69.9], [bx + q + 0.6, r + 0.7, 69.9], [bx + q, r + 0.7, 69.9]], '#ffd08a');
  }
  const X0 = c.x - 60, X1 = c.x + 60;
  const flat = (z0, z1, col, y = 0) => poly(x, c, [[X0, y, z0], [X1, y, z0], [X1, y, z1], [X0, y, z1]], col);
  flat(14, 70, '#b9789a'); flat(10, 14, '#eab6b0'); flat(3, 10, '#4a4258'); flat(-20, 3, '#e9b9a8');
  // sidewalk tiles
  for (let i = -30; i < 31; i++) { const tx = Math.round(c.x) + i * 1.4; poly(x, c, [[tx, 0.001, -8], [tx + 0.03, 0.001, -8], [tx + 0.03, 0.001, 3], [tx, 0.001, 3]], 'rgba(120,60,80,.28)'); }
  [-4, -1.5, 1].forEach(z => flat(z, z + 0.03, 'rgba(120,60,80,.28)', 0.002));
  flat(2.85, 3.05, '#fbe3d2', 0.004); flat(9.95, 10.15, '#fbe3d2', 0.004);
  for (let i = -16; i < 17; i++) { const dx = Math.round(c.x / 3.6) * 3.6 + i * 3.6; poly(x, c, [[dx, 0.005, 6.4], [dx + 1.7, 0.005, 6.4], [dx + 1.7, 0.005, 6.62], [dx, 0.005, 6.62]], '#ffd34d'); }
  // art deco buildings
  const base = Math.round(c.x / 6);
  const ids = []; for (let i = -7; i <= 7; i++) ids.push(base + i);
  ids.sort((a, b) => Math.abs(b * 6 - c.x) - Math.abs(a * 6 - c.x));
  ids.forEach(k => {
    const x0 = k * 6 - 2.7, x1 = x0 + 5.4, h = 3.6 + rnd(k + 50) * 2.6, col = BCOL[((k % 6) + 6) % 6];
    const side = x0 > c.x ? x0 : (x1 < c.x ? x1 : null);
    if (side !== null) poly(x, c, [[side, 0, 14.5], [side, 0, 18], [side, h, 18], [side, h, 14.5]], '#8a5478', INK, 0.04);
    poly(x, c, [[x0, 0, 14.5], [x1, 0, 14.5], [x1, h, 14.5], [x0, h, 14.5]], col, INK, 0.05);
    poly(x, c, [[x0 + 1.9, h, 14.45], [x1 - 1.9, h, 14.45], [x1 - 1.9, h + 0.8, 14.45], [x0 + 1.9, h + 0.8, 14.45]], col, INK, 0.05);
    for (let r = 2.3; r < h - 0.7; r += 1.25) for (let q = 0.45; q < 4.6; q += 1.7) { poly(x, c, [[x0 + q, r, 14.4], [x0 + q + 1.1, r, 14.4], [x0 + q + 1.1, r + 0.75, 14.4], [x0 + q, r + 0.75, 14.4]], rnd(k * 9 + r + q) > 0.5 ? '#ffe9a8' : '#4b6aa8', '#fff', 0.05); }
    poly(x, c, [[x0 + 0.4, 0, 14.4], [x0 + 2.0, 0, 14.4], [x0 + 2.0, 1.7, 14.4], [x0 + 0.4, 1.7, 14.4]], '#5b3560', '#fff', 0.06);
    for (let s = 0; s < 6; s++) poly(x, c, [[x0 + 2.3 + s * 0.48, 1.75, 14.4], [x0 + 2.78 + s * 0.48, 1.75, 14.4], [x0 + 2.78 + s * 0.48, 1.3, 13.9], [x0 + 2.3 + s * 0.48, 1.3, 13.9]], s % 2 ? '#fff6ea' : '#ff5c8a');
    poly(x, c, [[x0 + 2.3, 0.3, 14.4], [x1 - 0.3, 0.3, 14.4], [x1 - 0.3, 1.3, 14.4], [x0 + 2.3, 1.3, 14.4]], '#7fe0ff', INK, 0.04);
  });
  const pb = Math.round(c.x / 5.5);
  for (let i = -8; i <= 8; i++) { const k = pb + i; palm(x, c, k * 5.5 + 2.2, 12.2, 3.6 + rnd(k) * 1.2, k + 100); }
}
function swamp(x, c) {
  sky(x, c, ['#1f4f6e', '#3f8f93', '#9ed6a8', '#ffe2a0']);
  const flat = (z0, z1, col, y = 0) => poly(x, c, [[c.x - 60, y, z0], [c.x + 60, y, z0], [c.x + 60, y, z1], [c.x - 60, y, z1]], col);
  flat(26, 90, '#3f9ea4'); flat(9, 26, '#4f8f45'); flat(-20, 9, '#8a5f3c');
  for (let i = 0; i < 26; i++) { const tx = -34 + i * 2.7 + rnd(i) * 1.5; billboard(x, c, [tx, 0, 24 + rnd(i + 3) * 8], g => { line(g, [[0, 0], [0, 2.4]], '#274a36', 0.35); for (let k = 0; k < 6; k++) ell(g, (rnd(i * 5 + k) - 0.5) * 2.4, 2.6 + rnd(i * 7 + k) * 1.4, 1.1, 0.9, k % 2 ? '#2f6b47' : '#3b8055'); }); }
  for (let i = 0; i < 14; i++) palm(x, c, -19 + i * 3.1 + rnd(i + 40), 12 + rnd(i + 8) * 5, 3 + rnd(i) * 1.6, i + 300);
  const blob = (bx, bz, rx, rz, col) => { const pts = []; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = 0.85 + rnd(i + bx * 13) * 0.3; pts.push([bx + Math.cos(a) * rx * r, 0.006, bz + Math.sin(a) * rz * r]); } poly(x, c, pts, col); };
  blob(0, 5, 4.6, 2.6, '#5f3d24'); blob(0.4, 4.6, 3.2, 1.6, '#4d301b'); blob(-4.5, 3, 1.6, 1, '#5f3d24'); blob(4.8, 7, 1.8, 1, '#5f3d24');
  blob(-1, 4.4, 1.2, 0.4, '#8b6a4c'); blob(1.6, 5.6, 1.0, 0.35, '#8b6a4c');
  for (let i = 0; i < 60; i++) { const tx = -12 + rnd(i) * 24, tz = 0 + rnd(i + 77) * 9; if (Math.abs(tx) < 4.6 && tz > 2.4) continue; billboard(x, c, [tx, 0, tz], g => { for (let k = 0; k < 5; k++) line(g, [[0, 0], [(k - 2) * 0.07, 0.18 + rnd(i + k) * 0.18]], '#5d8f3a', 0.035); }); }
}

// ---------- set: 3D avenue (real depth: buildings on both sides, road into the sunset) ----------
// Use a wider lens for this set, e.g. cam({ f: 1100, ... }). yaw orbits, pitch < 0 looks down. Draw actors after it.
function mixHex(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); }
const SIGNS = ['HOTEL', 'TACOS', 'SURF', 'DINER', 'ARCADE', 'ICE', 'MOTEL', 'RADIO'];
function city3d(x, c, t = 0) {
  const hz = c.cy + c.sy + c.f * Math.tan(c.pitch), vx = W / 2 + c.sx - c.f * Math.tan(c.yaw), HAZE = '#e4789b';
  // sky, sun on the horizon, clouds
  const g = x.createLinearGradient(0, hz - 1150, 0, hz);
  ['#2e2168', '#7a3f9e', '#f2688f', '#ffc07a'].forEach((col, i) => g.addColorStop(i / 3, col));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const sg = x.createRadialGradient(vx, hz - 140, 20, vx, hz - 140, 560); sg.addColorStop(0, 'rgba(255,240,190,.95)'); sg.addColorStop(0.3, 'rgba(255,185,110,.45)'); sg.addColorStop(1, 'rgba(255,150,120,0)');
  x.fillStyle = sg; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff1c4'; x.beginPath(); x.arc(vx, hz - 140, 150, 0, 7); x.fill();
  for (let i = 0; i < 6; i++) { const px = rnd(i) * 1500 - 200 - c.yaw * 700, py = hz - 620 - rnd(i + 9) * 380; x.fillStyle = 'rgba(255,215,230,.45)'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(px + k * 46, py + Math.sin(k * 2) * 10, 70, 22 + rnd(i * 7 + k) * 18, 0, 0, 7); x.fill(); } }
  // far skyline
  for (let i = -16; i <= 16; i++) { const bx = i * 8, h = 6 + rnd(i + 90) * 16, z = c.z + 150; poly(x, c, [[bx, 0, z], [bx + 6, 0, z], [bx + 6, h, z], [bx, h, z]], '#9a4f8c'); }
  // ground: sidewalk, road, curbs, tiles, lane marks
  const z0g = c.z - 12, z1g = c.z + 150;
  const flat = (x0, x1, col, y = 0, a = z0g, b = z1g) => poly(x, c, [[x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b]], col);
  flat(-60, 60, '#e0aaa4'); flat(-3.4, 3.4, '#463e56', 0.002); flat(-3.55, -3.35, '#fbe3d2', 0.004); flat(3.35, 3.55, '#fbe3d2', 0.004);
  const first = Math.floor(c.z / 3) * 3;
  for (let z = first + 60; z >= first - 6; z -= 3) {
    flat(-0.09, 0.09, '#ffd34d', 0.006, z, z + 1.5);
    [[-5.4, -3.55], [3.55, 5.4]].forEach(([a, b]) => flat(a, b, 'rgba(120,60,80,.3)', 0.006, z, z + 0.05));
  }
  // blocks from far to near: buildings, shop fronts, lamps and palms
  const kc = Math.floor(c.z / 7);
  for (let k = kc + 13; k >= kc - 1; k--) {
    const z = k * 7, d = 5.6, fog = clamp((z - c.z - 14) / 85) * 0.72, F = col => mixHex(col, HAZE, fog), near = z - c.z < 48;
    [-1, 1].forEach(s => {
      const seed = k * 2 + (s > 0 ? 1 : 0), xi = s * 5.4, xo = s * 11.4, h = 4.2 + rnd(seed + 31) * 5.6, col = BCOL[((seed * 5) % 6 + 6) % 6];
      const ink = near ? INK : null;
      const win = (pts, key) => poly(x, c, pts, F(rnd(key) > 0.45 ? '#ffe9a8' : '#4b6aa8'), F('#ffffff'), 0.05);
      // front face (towards the camera)
      if (c.z < z) {
        poly(x, c, [[xi, 0, z], [xo, 0, z], [xo, h, z], [xi, h, z]], F(col), ink, 0.05);
        if (near) for (let r = 2.2; r < h - 0.9; r += 1.35) for (let q = 0.5; q < 5.4; q += 1.7) win([[xi + s * q, r, z - 0.02], [xi + s * (q + 1.05), r, z - 0.02], [xi + s * (q + 1.05), r + 0.8, z - 0.02], [xi + s * q, r + 0.8, z - 0.02]], seed * 13 + r * 3 + q);
      }
      // side face along the road, a bit darker so the block reads as solid
      poly(x, c, [[xi, 0, z], [xi, 0, z + d], [xi, h, z + d], [xi, h, z]], F(mixHex(col, '#3a1850', 0.28)), ink, 0.05);
      poly(x, c, [[xi, h, z], [xi, h, z + d], [xi, h + 0.28, z + d], [xi, h + 0.28, z]], F('#fff1e2'), ink, 0.035);
      const w = xi - s * 0.02;
      if (near) {
        for (let r = 2.6; r < h - 0.8; r += 1.35) for (let q = 0.45; q < 4.6; q += 1.7) win([[w, r, z + q], [w, r, z + q + 1.05], [w, r + 0.8, z + q + 1.05], [w, r + 0.8, z + q]], seed * 7 + r + q);
        poly(x, c, [[w, 0.35, z + 0.6], [w, 0.35, z + 3.4], [w, 1.55, z + 3.4], [w, 1.55, z + 0.6]], F('#7fe0ff'), ink, 0.045);
        poly(x, c, [[w, 0, z + 4.0], [w, 0, z + 5.1], [w, 1.75, z + 5.1], [w, 1.75, z + 4.0]], F('#5b3560'), F('#ffffff'), 0.06);
        for (let a = 0; a < 6; a++) { const az = z + 0.4 + a * 0.55; poly(x, c, [[w, 2.15, az], [w, 2.15, az + 0.55], [xi - s * 0.85, 1.72, az + 0.55], [xi - s * 0.85, 1.72, az]], F(a % 2 ? '#fff6ea' : '#ff5c8a'), ink, 0.02); }
      }
      if (near && rnd(seed + 7) > 0.4) billboard(x, c, [xi - s * 0.75, 3.1, z + 2.4], g2 => { const word = SIGNS[((seed % 8) + 8) % 8]; const bw = 0.34 + word.length * 0.2; g2.beginPath(); g2.roundRect(-bw / 2, -0.3, bw, 0.6, 0.14); g2.fillStyle = '#1d1038'; g2.fill(); g2.lineWidth = 0.07; g2.strokeStyle = s > 0 ? '#4fe3d8' : '#ff4f86'; g2.stroke(); g2.scale(0.01, -0.01); g2.font = '700 32px P'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#fff6b0'; g2.fillText(word, 0, 2); });
    });
    [-1, 1].forEach(s => {
      if (((k % 2) + 2) % 2) billboard(x, c, [s * 3.75, 0, z + 2.0], g2 => { line(g2, [[0, 0], [0, 3.1]], F('#2b2338'), 0.11); line(g2, [[0, 3.1], [-s * 0.5, 3.2]], F('#2b2338'), 0.09); ell(g2, -s * 0.55, 3.1, 0.17, 0.13, '#fff3b0', INK, 0.025); ell(g2, -s * 0.55, 3.1, 0.5, 0.45, 'rgba(255,240,170,.22)'); });
      else palm(x, c, s * 4.5, z + 6.3, 3.4 + rnd(k * 3 + s) * 1.3, k * 5 + s + 400);
    });
  }
}

// ---------- set: Ocean Drive at golden hour, real depth: neon hotels left, beach and sea right ----------
// Owner, 13 December 2026: videos play in a really beautiful 3D world. Use as the bg of a shot.
// o: {fireworks: 0..1, search: 0..1, strings: false to hide the string lights}
function trace(x, c, pts) {
  const v = clipNear(pts.map(p => toCam(c, p))); if (v.length < 3) return false;
  x.beginPath(); v.forEach((q, i) => { const s = scr(c, q); i ? x.lineTo(s[0], s[1]) : x.moveTo(s[0], s[1]); }); x.closePath(); return true;
}
function neon(x, c, pts, col, w = 5) {
  const v = pts.map(p => toCam(c, p)); if (v.some(q => q[2] < 0.5)) return;
  x.save(); x.shadowColor = col; x.shadowBlur = 24; x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); v.forEach((q, i) => { const s = scr(c, q); i ? x.lineTo(s[0], s[1]) : x.moveTo(s[0], s[1]); }); x.stroke(); x.stroke(); x.restore();
}
function glow(x, px, py, r, col) {
  const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col + 'cc'); g.addColorStop(0.35, col + '55'); g.addColorStop(1, col + '00');
  x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
}
// ---------- war effects (cartoon fire, smoke and rubble; nobody gets hurt) ----------
function flame(x, c, pos, s, t, seed = 0) {
  const v = toCam(c, pos); if (v[2] < 0.6) return;
  const k = c.f / v[2], p = scr(c, v);
  glow(x, p[0], p[1] - 0.6 * s * k, Math.min(700, 1.7 * s * k), '#ff6a1a');
  billboard(x, c, pos, g => {
    g.scale(s, s);
    [['#d92b16', 1], ['#ff8c1f', 0.7], ['#ffe14d', 0.4]].forEach(([col, m], L) => {
      const n = 4; g.beginPath(); g.moveTo(-0.5 * m, 0);
      for (let i = 0; i < n; i++) {
        const u0 = -0.5 * m + i * (m / n), um = u0 + m / (2 * n), u1 = u0 + m / n;
        const h = m * (0.55 + 0.6 * Math.abs(Math.sin(t * (8 + L * 3) + i * 2.1 + seed))) * (i === 1 || i === 2 ? 1.55 : 1);
        g.quadraticCurveTo(u0, h * 0.45, um + Math.sin(t * 6 + i + seed) * 0.08 * m, h); g.quadraticCurveTo(u1, h * 0.35, u1, i === n - 1 ? 0 : 0.2 * m);
      }
      g.quadraticCurveTo(0, -0.14 * m, -0.5 * m, 0); g.fillStyle = col; g.fill();
    });
  });
}
function smoke(x, c, pos, t, seed = 0, s = 1, n = 9) {
  for (let i = n - 1; i >= 0; i--) {
    const k = (t * 0.2 + i / n + rnd(seed)) % 1;
    billboard(x, c, [pos[0] + Math.sin(k * 5 + seed) * 0.4 * s + k * 1.8 * s, pos[1] + k * 6.5 * s, pos[2]], g => ell(g, 0, 0, (0.3 + k * 1.5) * s, (0.28 + k * 1.2) * s, `rgba(${38 + k * 34 | 0},${22 + k * 24 | 0},${28 + k * 26 | 0},${0.8 * (1 - k)})`));
  }
}
function gline(x, c, pts, col, w) {
  x.strokeStyle = col; x.lineCap = 'round';
  for (let i = 0; i < pts.length - 1; i++) {
    const a = toCam(c, pts[i]), b = toCam(c, pts[i + 1]); if (a[2] < 0.5 || b[2] < 0.5) continue;
    const p = scr(c, a), q = scr(c, b); x.lineWidth = Math.max(1, w * c.f / ((a[2] + b[2]) / 2));
    x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke();
  }
}
function crater(x, c, px, pz, r, seed) {
  const ring = (m, y) => { const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rr = r * m * (0.75 + rnd(seed + i) * 0.45); pts.push([px + Math.cos(a) * rr, y, pz + Math.sin(a) * rr]); } return pts; };
  poly(x, c, ring(1.35, 0.008), '#57393a'); poly(x, c, ring(1, 0.01), '#2a171a', '#8a5f55', 0.04); poly(x, c, ring(0.55, 0.012), '#0e080a');
}
function rubble(x, c, px, pz, s, seed) {
  const k = Math.abs(Math.floor(seed * 7.3));
  billboard(x, c, [px, 0, pz], g => {
    const n = 6, pts = []; for (let i = 0; i < n; i++) { const a = Math.PI * i / (n - 1); pts.push([Math.cos(a) * s * (0.7 + rnd(k + i) * 0.7), Math.sin(a) * s * (0.35 + rnd(k + i + 9) * 0.9)]); }
    path(g, pts, ['#8d6a66', '#a98078', '#6d4f52', '#b79584'][k % 4], INK, 0.03);
    line(g, [pts[2], [s * 0.1, s * 0.1]], 'rgba(30,10,15,.55)', 0.025);
    if (k % 3 === 0) line(g, [[0, s * 0.4], [s * 0.7, s * 1.5], [s * 1.1, s * 1.35]], '#3a2226', 0.035);
  });
}
function sandbags(x, c, px, pz, seed) {
  billboard(x, c, [px, 0, pz], g => {
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4 - r; q++) ell(g, (q - (3 - r) / 2) * 0.46 + rnd(seed + q + r * 5) * 0.04, 0.13 + r * 0.22, 0.26, 0.14, (q + r) % 2 ? '#b8986a' : '#a5855c', INK, 0.035);
  });
}
function wire(x, c, px, z0, z1) {
  const pts = []; for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * 70; pts.push([px + Math.cos(a) * 0.22, 0.26 + Math.sin(a) * 0.22, lerp(z0, z1, u) + Math.sin(a * 0.5) * 0.06]); }
  gline(x, c, pts, '#2a2024', 0.022);
}
function heli(x, px, py, s, t, dir = 1) {
  x.save(); x.translate(px, py); x.scale(s * dir, s); x.rotate(0.08);
  x.fillStyle = '#190c12'; x.strokeStyle = '#190c12'; x.lineCap = 'round';
  x.beginPath(); x.ellipse(0, 0, 48, 25, 0, 0, 7); x.fill(); x.fillRect(30, -9, 72, 10); x.beginPath(); x.ellipse(103, -10, 6, 20, t * 25, 0, 7); x.fill();
  const r = 30 + 62 * Math.abs(Math.cos(t * 31)); x.lineWidth = 6; x.beginPath(); x.moveTo(-r, -36); x.lineTo(r, -36); x.moveTo(0, -36); x.lineTo(0, -22); x.moveTo(-32, 36); x.lineTo(32, 36); x.moveTo(-18, 22); x.lineTo(-22, 36); x.moveTo(18, 22); x.lineTo(22, 36); x.stroke();
  x.fillStyle = 'rgba(255,150,70,.9)'; x.beginPath(); x.ellipse(-27, -4, 11, 9, 0, 0, 7); x.fill();
  x.restore();
}
function burntPalm(x, c, px, pz, h, seed) {
  billboard(x, c, [px, 0, pz], g => {
    const lean = (rnd(seed) - 0.5) * 1.1;
    line(g, [[0, 0], [lean * 0.2, h * 0.5], [lean, h]], '#2a1712', 0.24);
    for (let k = 1; k < 8; k++) line(g, [[lean * k / 9 - 0.1, h * k / 9], [lean * k / 9 + 0.12, h * k / 9 + 0.05]], '#120906', 0.045);
    for (let i = 0; i < 4; i++) { const a = -0.3 + i * 1.1 + rnd(seed + i), L = 0.9 + rnd(seed + i * 3) * 0.6; line(g, [[lean, h], [lean + Math.cos(a) * L * 0.6, h + 0.45 * Math.sin(a)], [lean + Math.cos(a) * L, h - 0.75]], i % 2 ? '#2b2a14' : '#3a2a12', 0.1); }
  });
}

function vice3d(x, c, t = 0, o = {}) {
  const war = !!o.war;
  const hz = c.cy + c.sy + c.f * Math.tan(c.pitch), vx = W / 2 + c.sx - c.f * Math.tan(c.yaw);
  const sky = x.createLinearGradient(0, hz - 1250, 0, hz);
  (war ? [[0, '#0b0507'], [0.3, '#22090d'], [0.55, '#571410'], [0.74, '#a42d12'], [0.89, '#ef6b1d'], [1, '#ffbe48']] : [[0, '#110a36'], [0.28, '#301a68'], [0.52, '#8e2f8e'], [0.72, '#ee5280'], [0.88, '#ff925c'], [1, '#ffdc92']]).forEach(s => sky.addColorStop(s[0], s[1]));
  x.fillStyle = sky; x.fillRect(0, 0, W, H);
  for (let i = 0; i < (war ? 0 : 90); i++) { const px = ((rnd(i + 200) * 1500 - c.yaw * 600) % 1300 + 1300) % 1300 - 100, py = rnd(i + 300) * Math.max(0, hz - 640); x.fillStyle = `rgba(255,245,225,${0.25 + 0.6 * Math.abs(Math.sin(t * 1.7 + i * 2.1))})`; x.beginPath(); x.arc(px, py, 1.4 + rnd(i) * 2.4, 0, 7); x.fill(); }
  // striped evening sun
  const sx = vx + 165, sy = hz - 155, R = 220;
  const gl = x.createRadialGradient(sx, sy, R * 0.6, sx, sy, 720); gl.addColorStop(0, war ? 'rgba(255,90,30,.7)' : 'rgba(255,190,120,.75)'); gl.addColorStop(0.45, war ? 'rgba(200,30,20,.3)' : 'rgba(255,110,140,.26)'); gl.addColorStop(1, war ? 'rgba(150,10,10,0)' : 'rgba(255,90,150,0)');
  x.fillStyle = gl; x.fillRect(0, 0, W, H);
  x.save(); x.beginPath(); x.arc(sx, sy, R, 0, 7); x.clip();
  const sun = x.createLinearGradient(0, sy - R, 0, sy + R); sun.addColorStop(0, war ? '#ffc25a' : '#fff7bd'); sun.addColorStop(0.55, war ? '#f4501c' : '#ffb257'); sun.addColorStop(1, war ? '#8e0f12' : '#ff4f8a');
  x.fillStyle = sun; x.fillRect(sx - R, sy - R, R * 2, R + 12);
  for (let k = 0; k < 7; k++) { const y = sy + 12 + k * 31, gap = 4 + k * 3; x.fillRect(sx - R, y + gap, R * 2, 31 - gap); }
  x.restore();
  // long evening clouds with a lit underside
  if (war) for (let i = 0; i < 11; i++) {
    const cx = ((rnd(i + 40) * 1700 + t * (16 + rnd(i) * 22) - c.yaw * 700) % 1700 + 1700) % 1700 - 300, cy = hz - 250 - rnd(i + 41) * 900, w = 200 + rnd(i + 42) * 260;
    x.fillStyle = 'rgba(255,104,32,.38)'; x.beginPath(); x.ellipse(cx, cy + 46, w * 0.55, 30, 0, 0, 7); x.fill();
    for (let k = 0; k < 6; k++) { x.fillStyle = `rgba(${20 + k * 3},${9 + k},${13 + k},.66)`; x.beginPath(); x.ellipse(cx + (k - 2.5) * w * 0.24, cy - (k % 3) * 22, w * 0.24, 36 + rnd(i * 5 + k) * 42, 0, 0, 7); x.fill(); }
  }
  for (let i = 0; i < (war ? 0 : 7); i++) {
    const cx = ((rnd(i + 40) * 1700 + t * (7 + rnd(i) * 9) - c.yaw * 700) % 1700 + 1700) % 1700 - 300, cy = hz - 290 - rnd(i + 41) * 560, w = 170 + rnd(i + 42) * 240;
    x.fillStyle = 'rgba(72,26,98,.52)'; for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(cx + (k - 1.5) * w * 0.38, cy + (k % 2) * 8, w * 0.36, 15 + rnd(i * 5 + k) * 15, 0, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,170,140,.8)'; x.beginPath(); x.ellipse(cx, cy + 22, w * 0.6, 5, 0, 0, 7); x.fill();
  }
  x.strokeStyle = 'rgba(40,15,60,.85)'; x.lineWidth = 5; x.lineCap = 'round';
  if (war) { heli(x, ((t * 85 + 150) % 1500) - 200, hz - 640 + Math.sin(t * 2.2) * 18, 1.1, t, -1); heli(x, 1250 - ((t * 60 + 100) % 1500), hz - 420 + Math.sin(t * 2.9) * 12, 0.62, t + 1, 1); }
  for (let i = 0; i < (war ? 0 : 6); i++) { const bx = ((rnd(i + 60) * 420 + 60 + t * 36) % 1300) - 100, by = hz - 520 - rnd(i + 61) * 190 + Math.sin(t * 2 + i) * 10, f = Math.sin(t * 9 + i * 2) * 9, s = 13 + rnd(i) * 11; x.beginPath(); x.moveTo(bx - s, by - f); x.quadraticCurveTo(bx - s / 3, by - 6, bx, by); x.quadraticCurveTo(bx + s / 3, by - 6, bx + s, by - f); x.stroke(); }
  if (o.search || war) [-1, 1].forEach(s => { const bx = vx + s * 330, a = s * (0.35 + Math.sin(t * 1.6 + s) * 0.28); x.save(); x.translate(bx, hz - 40); x.rotate(a); const sg = x.createLinearGradient(0, 0, 0, -1100); sg.addColorStop(0, `rgba(255,240,210,${0.32 * (o.search || 0.8)})`); sg.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = sg; x.beginPath(); x.moveTo(-10, 0); x.lineTo(10, 0); x.lineTo(130, -1100); x.lineTo(-130, -1100); x.fill(); x.restore(); });
  if (o.fireworks) for (let i = 0; i < 4; i++) {
    const per = 1.25, u = t + i * 0.47, ph = (u % per) / per, n = Math.floor(u / per);
    const fx = 120 + rnd(n * 7 + i) * 840, fy = hz - 620 - rnd(n * 13 + i) * 320, r = easeOut(ph) * (115 + rnd(n + i * 3) * 120), col = ['#ffe04d', '#4fe3d8', '#ff5c9d', '#b48cff'][(n + i) % 4];
    x.globalAlpha = clamp(1.35 - ph * 1.35) * o.fireworks; glow(x, fx, fy, r + 50, col);
    x.strokeStyle = col; x.lineWidth = 7;
    for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2 + n, r0 = r * 0.62; x.beginPath(); x.moveTo(fx + Math.cos(a) * r0, fy + Math.sin(a) * r0 + ph * ph * 40); x.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r + ph * ph * 70); x.stroke(); }
    x.globalAlpha = 1;
  }
  // far city on the left, two layers
  (war ? [[150, '#7a241c', 22, 0], [112, '#2a0f16', 13, 3]] : [[150, '#a54c90', 22, 0], [112, '#5b2a73', 13, 3]]).forEach(([dz, col, hmax, off], L) => {
    const z = c.z + dz;
    for (let i = 0; i < 15; i++) {
      const bx = -11 - i * 7 - off, h = 6 + rnd(i * 3 + L * 50) * hmax;
      if (war) {
        poly(x, c, [[bx, 0, z], [bx + 5.6, 0, z], [bx + 5.6, h * (0.45 + rnd(i + 5) * 0.5), z], [bx + 4.1, h * (0.75 + rnd(i + 6) * 0.3), z], [bx + 3.2, h * 0.5, z], [bx + 1.7, h * (0.7 + rnd(i + 7) * 0.4), z], [bx, h * (0.4 + rnd(i + 8) * 0.4), z]], col);
        for (let r = 1.5; r < h * 0.45; r += 2.3) for (let q = 0.8; q < 5; q += 1.6) if (rnd(i * 31 + r * 7 + q + L) > 0.8) poly(x, c, [[bx + q, r, z - 0.05], [bx + q + 0.7, r, z - 0.05], [bx + q + 0.7, r + 0.9, z - 0.05], [bx + q, r + 0.9, z - 0.05]], '#ff9a2e');
        if (rnd(i * 5 + L) > 0.72) { flame(x, c, [bx + 2.8, h * 0.5, z - 0.2], 3.2, t, i); smoke(x, c, [bx + 2.8, h * 0.7, z - 0.3], t, i + L * 20, 2.6, 8); }
        continue;
      }
      poly(x, c, [[bx, 0, z], [bx + 5.6, 0, z], [bx + 5.6, h, z], [bx, h, z]], col);
      if (rnd(i + L * 9) > 0.45) poly(x, c, [[bx + 2.1, h, z], [bx + 3.5, h, z], [bx + 2.8, h + 3.4, z]], col);
      for (let r = 1.5; r < h - 1; r += 2.3) for (let q = 0.8; q < 5; q += 1.6) if (rnd(i * 31 + r * 7 + q + L) > 0.64) poly(x, c, [[bx + q, r, z - 0.05], [bx + q + 0.7, r, z - 0.05], [bx + q + 0.7, r + 0.9, z - 0.05], [bx + q, r + 0.9, z - 0.05]], '#ffd08a');
    }
  });
  const z0 = c.z - 14, z1 = c.z + 420;
  const strip = (a, b, y = 0) => [[a, y, z0], [b, y, z0], [b, y, z1], [a, y, z1]];
  // sea with sun glitter and waves
  if (trace(x, c, strip(9.6, 700, -0.2))) {
    const sg = x.createLinearGradient(0, hz, 0, hz + 760); (war ? ['#e0691f', '#7a1f1c', '#2a1020', '#0d0914'] : ['#ffb080', '#cf5c95', '#4d3793', '#13285e']).forEach((col, i) => sg.addColorStop([0, 0.1, 0.42, 1][i], col));
    x.fillStyle = sg; x.fill(); x.save(); x.clip();
    for (let i = 0; i < 100; i++) { const d = Math.pow(rnd(i + 500), 1.8), y = hz + 3 + d * 800, w = 14 + d * 180 * rnd(i + 501), px = sx + (rnd(i + 502) - 0.45) * (90 + d * 560) + Math.sin(t * 2 + i) * 14, a = 0.25 + 0.7 * Math.max(0, Math.sin(t * 5 + i * 1.7)); x.fillStyle = `rgba(255,${(war ? 90 : 200) + (rnd(i) * 50 | 0)},${war ? 40 : 150},${a * (1 - d * 0.55)})`; x.fillRect(px - w / 2, y, w, 2 + d * 7); }
    x.strokeStyle = 'rgba(255,215,235,.3)'; x.lineWidth = 3; for (let i = 0; i < 28; i++) { const d = Math.pow(rnd(i + 600), 1.6), y = hz + 10 + d * 860, px = ((rnd(i + 601) * 1400 + t * 34) % 1400) - 160; x.beginPath(); x.moveTo(px, y); x.quadraticCurveTo(px + 40, y - 8 * (0.3 + d), px + 80 + d * 90, y); x.stroke(); }
    x.restore();
  }
  if (war) { billboard(x, c, [24, -0.4, 46], g => { g.rotate(-0.42); path(g, [[-3.2, 0.9], [3, 0.9], [2.2, 0], [-2.4, 0]], '#5a3a40', INK, 0.12); line(g, [[0, 0.9], [-0.4, 3.6]], '#1d1018', 0.16); }); flame(x, c, [24, 0.5, 45.8], 2.6, t, 3); smoke(x, c, [24, 1.6, 45.7], t, 8, 1.7); }
  else billboard(x, c, [24, 0, 46], g => { path(g, [[-3.2, 0.9], [3, 0.9], [2.2, 0], [-2.4, 0]], '#fff4ee', INK, 0.12); path(g, [[-1.6, 0.9], [1.4, 0.9], [0.9, 1.9], [-1.2, 1.9]], '#ff8fb6', INK, 0.1); line(g, [[0, 1.9], [0, 4.6]], '#2b2338', 0.14); path(g, [[0.1, 4.5], [1.7, 2.3], [0.1, 2.3]], '#ffe9a8', INK, 0.08); });
  // beach, boardwalk, sidewalks, road
  if (trace(x, c, strip(6.6, 9.6, 0))) { const bg = x.createLinearGradient(0, hz, 0, H); bg.addColorStop(0, war ? '#a4593c' : '#ffc59a'); bg.addColorStop(1, war ? '#54342f' : '#d99a78'); x.fillStyle = bg; x.fill(); }
  { const foam = []; for (let z = Math.floor(c.z) - 2; z < c.z + 60; z += 1.5) foam.push([9.6 + Math.sin(z * 1.3 + t * 2.4) * 0.22, 0.01, z]); for (let i = 0; i < foam.length - 1; i++) poly(x, c, [foam[i], foam[i + 1], [foam[i + 1][0] + 0.28, 0.01, foam[i + 1][2]], [foam[i][0] + 0.28, 0.01, foam[i][2]]], war ? 'rgba(255,170,120,.55)' : 'rgba(255,240,245,.85)'); }
  poly(x, c, strip(5.4, 6.6, 0.003), war ? '#4a2c2a' : '#b86f5c');
  for (let z = Math.floor(c.z) - 2; z < c.z + 40; z += 0.7) poly(x, c, [[5.4, 0.006, z], [6.6, 0.006, z], [6.6, 0.006, z + 0.06], [5.4, 0.006, z + 0.06]], 'rgba(70,25,35,.45)');
  poly(x, c, strip(-60, -3.4), war ? '#6e4a4c' : '#dda3a6'); poly(x, c, strip(3.4, 5.4), war ? '#7d5550' : '#eab2a8');
  if (trace(x, c, strip(-3.4, 3.4, 0.002))) {
    const rg = x.createLinearGradient(0, hz, 0, H); (war ? ['#7a2a1e', '#35191c', '#160e12'] : ['#96507f', '#4a3864', '#201b34']).forEach((col, i) => rg.addColorStop([0, 0.22, 1][i], col)); x.fillStyle = rg; x.fill(); x.save(); x.clip();
    const rf = x.createLinearGradient(0, hz, 0, H); rf.addColorStop(0, war ? 'rgba(255,120,40,.65)' : 'rgba(255,200,130,.75)'); rf.addColorStop(0.5, war ? 'rgba(220,50,20,.14)' : 'rgba(255,110,150,.18)'); rf.addColorStop(1, 'rgba(255,90,150,0)'); x.fillStyle = rf; x.beginPath(); x.moveTo(vx - 6, hz); x.lineTo(vx + 46, hz); x.lineTo(sx + 250, H); x.lineTo(sx - 200, H); x.fill();
    x.restore();
  }
  poly(x, c, strip(-3.56, -3.36, 0.004), war ? '#8a6a66' : '#fbe3d2'); poly(x, c, strip(3.36, 3.56, 0.004), war ? '#8a6a66' : '#fbe3d2');
  const first = Math.floor(c.z / 3) * 3;
  for (let z = first + 72; z >= first - 6; z -= 3) {
    poly(x, c, [[-0.09, 0.006, z], [0.09, 0.006, z], [0.09, 0.006, z + 1.5], [-0.09, 0.006, z + 1.5]], war ? '#8a6a2c' : '#ffd34d');
    [[-5.4, -3.56], [3.56, 5.4]].forEach(([a, b]) => poly(x, c, [[a, 0.006, z], [b, 0.006, z], [b, 0.006, z + 0.05], [a, 0.006, z + 0.05]], 'rgba(130,60,85,.3)'));
  }
  if (war) for (let k = Math.floor(c.z / 4) + 18; k >= Math.floor(c.z / 4) - 1; k--) {
    const z = k * 4, m = Math.abs(k);
    const side = m % 2 ? 1 : -1;
    crater(x, c, side * (2.2 + rnd(k + 3) * 0.7), z + rnd(k + 4) * 3, 0.45 + rnd(k + 5) * 0.35, m);
    for (let j = 0; j < 2; j++) {
      let px = (rnd(k * 3 + j) - 0.5) * 5.6, pz = z + rnd(k * 5 + j) * 4; const pts = [[px, 0.014, pz]];
      for (let s = 0; s < 6; s++) { px += (rnd(k * 11 + j * 7 + s) - 0.5) * 0.9; pz += 0.2 + rnd(k * 13 + s) * 0.35; pts.push([clamp(px, -3.3, 3.3), 0.014, pz]); }
      gline(x, c, pts, '#0b0507', 0.075); gline(x, c, pts.map(p => [p[0] + 0.05, 0.015, p[2]]), 'rgba(255,120,50,.55)', 0.014);
    }
    for (let j = 0; j < 5; j++) rubble(x, c, (j % 2 ? 1 : -1) * (2.3 + rnd(k * 7 + j) * 2.9), z + rnd(k * 9 + j) * 4, 0.07 + rnd(k + j * 3) * 0.17, k * 10 + j);
  }
  // blocks from far to near: hotels on the left, palms, railing and beach life on the right, string lights
  const kc = Math.floor(c.z / 7);
  for (let k = kc + 12; k >= kc - 1; k--) {
    const z = k * 7, d = 5.6, fog = clamp((z - c.z - 16) / 80) * 0.7, F = col => mixHex(war ? mixHex(col, '#2b1216', 0.52) : col, war ? '#8c2a1a' : '#e8779a', fog), near = z - c.z < 45;
    const seed = k * 2, xi = -5.4, xo = -11.6, h = 4.4 + rnd(seed + 31) * 5.2, col = BCOL[((k % 6) + 6) % 6], ink = near ? INK : null, nc = ['#ff4f9a', '#4ff0e0', '#ffe04d', '#b98cff'][((k % 4) + 4) % 4];
    const win = (pts, key) => poly(x, c, pts, war ? (rnd(key) > 0.8 ? mixHex('#ff7a1e', '#ffd04a', Math.abs(Math.sin(t * 9 + key))) : '#1a0c12') : F(rnd(key) > 0.42 ? '#ffeaa6' : '#4a5ea6'), F('#ffffff'), 0.045);
    if (war) {
      const jf = i => h * (i ? 0.52 + rnd(seed * 7 + i) * 0.5 : 0.82), js = i => h * (i ? 0.55 + rnd(seed * 11 + i) * 0.48 : 0.82), low = h * 0.55;
      if (c.z < z) {
        const front = [[xi, 0, z], [xo, 0, z]]; for (let i = 5; i >= 0; i--) front.push([lerp(xi, xo, i / 5), jf(i), z]);
        poly(x, c, front, F(col), ink, 0.06);
        if (near) for (let r = 2.2; r < low - 0.5; r += 1.35) for (let q = 0.5; q < 5.6; q += 1.7) win([[xi - q, r, z - 0.02], [xi - q - 1.05, r, z - 0.02], [xi - q - 1.05, r + 0.8, z - 0.02], [xi - q, r + 0.8, z - 0.02]], seed * 13 + r * 3 + q);
      }
      const face = [[xi, 0, z], [xi, 0, z + d]]; for (let i = 5; i >= 0; i--) face.push([xi, js(i), z + d * i / 5]);
      poly(x, c, face, F(mixHex(col, '#3a1850', 0.26)), ink, 0.06);
      if (near) {
        const w = xi + 0.02;
        for (let r = 2.6; r < low - 0.4; r += 1.35) for (let q = 0.45; q < 4.6; q += 1.7) win([[w, r, z + q], [w, r, z + q + 1.05], [w, r + 0.8, z + q + 1.05], [w, r + 0.8, z + q]], seed * 7 + r + q);
        // blown-out hole with bars, broken shop front, hanging awning
        if (rnd(seed + 3) > 0.35) { const hc = 1.9 + rnd(seed + 4) * 1.2, hzc = z + 1.6 + rnd(seed + 5) * 2.4, pts = []; for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, rr = 0.55 + rnd(seed + i * 3) * 0.7; pts.push([w + 0.01, hc + Math.sin(a) * rr * 0.8, hzc + Math.cos(a) * rr]); } poly(x, c, pts, '#10070a', '#b0776a', 0.07); for (let i = 0; i < 3; i++) gline(x, c, [[w + 0.02, hc - 0.6 + i * 0.5, hzc - 0.9], [w + 0.14, hc - 0.45 + i * 0.5, hzc - 0.2 + rnd(seed + i) * 0.5]], '#2c1518', 0.05); if (rnd(seed + 9) > 0.4) flame(x, c, [w + 0.1, hc - 0.55, hzc], 0.75, t, seed); }
        poly(x, c, [[w, 0.35, z + 0.6], [w, 0.35, z + 3.4], [w, 1.55, z + 3.4], [w, 1.55, z + 0.6]], '#160a10', ink, 0.045);
        gline(x, c, [[w + 0.01, 1.5, z + 0.8], [w + 0.01, 0.9, z + 1.7], [w + 0.01, 1.2, z + 2.2], [w + 0.01, 0.4, z + 3.2]], '#9fd8e8', 0.025);
        for (let q = 0; q < 2; q++) gline(x, c, [[w + 0.02, q ? 1.55 : 0.35, z + 0.6], [w + 0.02, q ? 0.35 : 1.55, z + 2.4]], '#7a4a2a', 0.13);
        for (let a = 0; a < 3; a++) { const az = z + 0.4 + a * 0.55, dr = a * 0.42; poly(x, c, [[w, 2.15, az], [w, 2.15 - dr * 0.4, az + 0.55], [xi + 0.85, 1.72 - dr, az + 0.55], [xi + 0.85, 1.72 - dr * 0.6, az]], F(a % 2 ? '#fff6ea' : '#ff5c8a'), ink, 0.02); }
        if (z - c.z < 32) { if (Math.sin(t * 13 + k * 7) + Math.sin(t * 29 + k) > 0.3) neon(x, c, [[w, js(0) - 0.1, z + 0.12], [w, 0.3, z + 0.12]], nc, 4); }
        if (rnd(seed + 7) > 0.35) billboard(x, c, [xi + 0.7, 2.45, z + 2.5], g => { const word = SIGNS[((k % 8) + 8) % 8], bw = 0.34 + word.length * 0.2, lit = Math.sin(t * 17 + k * 3) > -0.35; g.rotate((k % 2 ? 1 : -1) * 0.36); g.save(); if (lit) { g.shadowColor = nc; g.shadowBlur = 22; } g.beginPath(); g.roundRect(-bw / 2, -0.3, bw, 0.6, 0.14); g.fillStyle = '#12070f'; g.fill(); g.lineWidth = 0.075; g.strokeStyle = lit ? nc : '#4a2c3a'; g.stroke(); g.restore(); g.scale(0.01, -0.01); g.font = '700 32px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = lit ? '#fff6b0' : '#6a5050'; g.fillText(word, 0, 2); });
      }
      if (rnd(seed + 12) > 0.45) { flame(x, c, [xi - 0.4, js(2) - 0.35, z + 2.4], 1.5, t, seed + 1); smoke(x, c, [xi - 0.4, js(2) + 0.5, z + 2.3], t, k + 40, 1.15, near ? 10 : 6); }
      // right side: broken railing, sandbags, wire, wrecks and burnt palms
      poly(x, c, [[6.6, 0.95, z], [6.6, 0.95, z + 3.4], [6.6, 1.05, z + 3.4], [6.6, 1.05, z]], F('#fff1e2'), ink, 0.02);
      poly(x, c, [[6.6, 0.95, z + 3.4], [6.6, 0.2, z + 5.6], [6.6, 0.32, z + 5.6], [6.6, 1.05, z + 3.4]], F('#fff1e2'), ink, 0.02);
      for (let q = 6; q >= 0; q -= 1.4) if (rnd(seed + q) > 0.3) poly(x, c, [[6.6, 0, z + q], [6.6, 0, z + q + 0.1], [6.6, 0.5 + rnd(seed + q + 2) * 0.5, z + q + 0.14], [6.6, 0.5 + rnd(seed + q + 2) * 0.5, z + q + 0.04]], F('#fff1e2'));
      if (((k % 2) + 2) % 2) { sandbags(x, c, 4.3, z + 2.2, seed); wire(x, c, 4.9, z + 3.2, z + 6.8); }
      else { rubble(x, c, 4.6, z + 3, 0.45, k * 17 + 2); rubble(x, c, 5.1, z + 3.6, 0.3, k * 19 + 1); }
      if (((k % 3) + 3) % 3 === 1 && z - c.z > 9) { car(x, c, { x: 4.9, z: z + 1, h: Math.PI / 2 + 0.35, col: '#4a333b', dark: '#2a1a22', stripe: '#77534f' }); flame(x, c, [4.6, 0.9, z + 0.4], 1.0, t, k); smoke(x, c, [4.6, 1.6, z + 0.5], t, k + 70, 0.8, 8); }
      burntPalm(x, c, 5.9, z + 4.6, 3.4 + rnd(k * 3 + 1) * 1.6, k * 5 + 411);
      if (((k % 4) + 4) % 4 === 0) { flame(x, c, [6.1, 0.02, z + 5.8], 0.9, t, k + 2); smoke(x, c, [6.1, 1.0, z + 5.8], t, k + 90, 0.7, 7); }
      if (((k % 2) + 2) % 2 === 0) billboard(x, c, [-3.75, 0, z + 1.4], g => { line(g, [[0, 0], [0.05, 2.0], [0.75, 2.85]], '#241821', 0.13); ell(g, 0.82, 2.8, 0.15, 0.13, '#4a3a40', INK, 0.025); line(g, [[0.3, 2.45], [0.9, 1.6], [0.75, 0.9]], '#120a10', 0.025); });
      if (((k % 3) + 3) % 3 === 2 && z - c.z > 4) { flame(x, c, [-3.9, 0.02, z + 4.5], 0.85, t, k + 5); smoke(x, c, [-3.9, 1.0, z + 4.5], t, k + 110, 0.75, 7); rubble(x, c, -3.5, z + 4.4, 0.35, k * 23); }
      continue;
    }
    if (c.z < z) {
      poly(x, c, [[xi, 0, z], [xo, 0, z], [xo, h, z], [xi, h, z]], F(col), ink, 0.05);
      if (near) for (let r = 2.2; r < h - 0.9; r += 1.35) for (let q = 0.5; q < 5.6; q += 1.7) win([[xi - q, r, z - 0.02], [xi - q - 1.05, r, z - 0.02], [xi - q - 1.05, r + 0.8, z - 0.02], [xi - q, r + 0.8, z - 0.02]], seed * 13 + r * 3 + q);
    }
    poly(x, c, [[xi, 0, z], [xi, 0, z + d], [xi, h, z + d], [xi, h, z]], F(mixHex(col, '#3a1850', 0.26)), ink, 0.05);
    poly(x, c, [[xi, h, z], [xi, h, z + d], [xi, h + 0.3, z + d], [xi, h + 0.3, z]], F('#fff1e2'), ink, 0.03);
    poly(x, c, [[xi, h + 0.3, z + 1.9], [xi, h + 0.3, z + 3.7], [xi, h + 1.25, z + 3.3], [xi, h + 1.25, z + 2.3]], F(col), ink, 0.04);
    if (near) {
      const w = xi + 0.02;
      for (let r = 2.6; r < h - 0.8; r += 1.35) for (let q = 0.45; q < 4.6; q += 1.7) win([[w, r, z + q], [w, r, z + q + 1.05], [w, r + 0.8, z + q + 1.05], [w, r + 0.8, z + q]], seed * 7 + r + q);
      poly(x, c, [[w, 0.35, z + 0.6], [w, 0.35, z + 3.4], [w, 1.55, z + 3.4], [w, 1.55, z + 0.6]], F('#7fe8ff'), ink, 0.045);
      poly(x, c, [[w, 0, z + 4.0], [w, 0, z + 5.1], [w, 1.75, z + 5.1], [w, 1.75, z + 4.0]], F('#5b3560'), F('#ffffff'), 0.06);
      for (let a = 0; a < 6; a++) { const az = z + 0.4 + a * 0.55; poly(x, c, [[w, 2.15, az], [w, 2.15, az + 0.55], [xi + 0.85, 1.72, az + 0.55], [xi + 0.85, 1.72, az]], F(a % 2 ? '#fff6ea' : '#ff5c8a'), ink, 0.02); }
      if (z - c.z < 32) { neon(x, c, [[w, h + 0.02, z + 0.05], [w, h + 0.02, z + d]], nc, 5); neon(x, c, [[w, 0.3, z + 0.12], [w, h - 0.2, z + 0.12]], nc, 4); }
      if (rnd(seed + 7) > 0.35) billboard(x, c, [xi + 0.8, 3.15, z + 2.5], g => { const word = SIGNS[((k % 8) + 8) % 8], bw = 0.34 + word.length * 0.2; g.save(); g.shadowColor = nc; g.shadowBlur = 26; g.beginPath(); g.roundRect(-bw / 2, -0.3, bw, 0.6, 0.14); g.fillStyle = '#1c0f38'; g.fill(); g.lineWidth = 0.075; g.strokeStyle = nc; g.stroke(); g.restore(); g.scale(0.01, -0.01); g.font = '700 32px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6b0'; g.fillText(word, 0, 2); });
    }
    // right side: railing, palm, beach umbrellas and a lifeguard hut
    poly(x, c, [[6.6, 0.95, z], [6.6, 0.95, z + 7], [6.6, 1.05, z + 7], [6.6, 1.05, z]], F('#fff1e2'), ink, 0.02);
    for (let q = 6; q >= 0; q -= 1.4) poly(x, c, [[6.6, 0, z + q], [6.6, 0, z + q + 0.1], [6.6, 1, z + q + 0.1], [6.6, 1, z + q]], F('#fff1e2'));
    if (((k % 3) + 3) % 3 === 1) billboard(x, c, [8.3, 0, z + 2], g => { [-0.55, 0.55].forEach(lx => line(g, [[lx, 0], [lx * 0.8, 1.1]], '#f4efe8', 0.14)); path(g, [[-0.85, 1.1], [0.85, 1.1], [0.85, 2.2], [-0.85, 2.2]], F('#ff8fb6'), INK, 0.05); path(g, [[-1.05, 2.2], [1.05, 2.2], [0, 2.85]], F('#4ff0e0'), INK, 0.05); path(g, [[-0.42, 1.35], [0.42, 1.35], [0.42, 1.95], [-0.42, 1.95]], '#7fe8ff', INK, 0.04); });
    else billboard(x, c, [8.0, 0, z + 1.5], g => { line(g, [[0, 0], [0.1, 1.5]], '#8a5a44', 0.07); g.beginPath(); g.moveTo(-0.95, 1.42); g.quadraticCurveTo(0.1, 2.35, 1.15, 1.42); g.closePath(); g.fillStyle = F(((k % 2) + 2) % 2 ? '#ff5c8a' : '#ffd34d'); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.05; g.stroke(); });
    palm(x, c, 5.9, z + 4.6, 4.0 + rnd(k * 3 + 1) * 1.5, k * 5 + 411);
    if (((k % 2) + 2) % 2) {
      billboard(x, c, [-3.75, 0, z + 1.4], g => { line(g, [[0, 0], [0, 3.6]], F('#2b2338'), 0.12); ell(g, 0, 3.65, 0.16, 0.14, '#fff3b0', INK, 0.025); ell(g, 0, 3.65, 0.62, 0.55, 'rgba(255,240,170,.25)'); });
      if (o.strings !== false && z + 1.4 - c.z > 2.5) {
        const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([lerp(-3.75, 5.9, u), 3.6 + Math.sin(u * Math.PI) * -0.55 + u * 0.15, z + 1.4 + u * 1.2]); }
        for (let i = 0; i < 12; i++) { const a = toCam(c, pts[i]), b = toCam(c, pts[i + 1]); if (a[2] < 0.5 || b[2] < 0.5) continue; const p = scr(c, a), q = scr(c, b); x.strokeStyle = 'rgba(30,12,45,.8)'; x.lineWidth = Math.max(1, 0.02 * c.f / a[2]); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); }
        for (let i = 1; i < 12; i++) { const v = toCam(c, pts[i]); if (v[2] < 0.6) continue; const p = scr(c, v), r = 0.07 * c.f / v[2], lc = ['#ffe04d', '#ff5c9d', '#4ff0e0'][i % 3]; glow(x, p[0], p[1] + r, r * (3.4 + Math.sin(t * 6 + i) * 0.5), lc); x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(p[0], p[1] + r, r * 0.75, 0, 7); x.fill(); }
      }
    }
  }
  if (war) {
    // battle haze, far blasts, rising embers and falling ash
    const hg = x.createLinearGradient(0, hz - 330, 0, hz + 140); hg.addColorStop(0, 'rgba(90,24,18,0)'); hg.addColorStop(0.7, 'rgba(120,36,20,.3)'); hg.addColorStop(1, 'rgba(90,24,18,0)'); x.fillStyle = hg; x.fillRect(0, hz - 330, W, 470);
    x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) { const per = 2.3, u = t + i * 1.13, ph = (u % per) / per, n = Math.floor(u / per); if (ph < 0.3) { x.globalAlpha = 1 - ph / 0.3; glow(x, 160 + rnd(n * 7 + i) * 760, hz - 70 - rnd(n + i) * 90, 120 + ph * 900, '#ff9a30'); x.globalAlpha = 1; } }
    for (let i = 0; i < 55; i++) { const px = (rnd(i + 700) * W + Math.sin(t * 1.6 + i) * 60 + t * 40 + W) % W, py = ((rnd(i + 701) * H - t * (90 + rnd(i) * 170)) % H + H) % H, r = 2 + rnd(i + 702) * 5; glow(x, px, py, r * 3.4, '#ff7a20'); x.fillStyle = '#ffd27a'; x.fillRect(px - r / 2, py - r / 2, r, r); }
    x.restore();
    for (let i = 0; i < 46; i++) { const px = (rnd(i + 800) * W + Math.sin(t + i) * 70 + W) % W, py = (rnd(i + 801) * H + t * (50 + rnd(i) * 70)) % H, r = 2 + rnd(i + 802) * 6; x.fillStyle = 'rgba(190,165,160,.5)'; x.beginPath(); x.ellipse(px, py, r, r * 0.55, t * 2 + i, 0, 7); x.fill(); }
    const dk = x.createRadialGradient(540, 1000, 460, 540, 1000, 1200); dk.addColorStop(0, 'rgba(30,0,0,0)'); dk.addColorStop(1, 'rgba(30,0,0,.5)'); x.fillStyle = dk; x.fillRect(0, 0, W, H);
    return;
  }
  // warm bloom and drifting light specks
  x.save(); x.globalCompositeOperation = 'lighter';
  const bl = x.createRadialGradient(sx, sy, 0, sx, sy, 900); bl.addColorStop(0, 'rgba(255,170,110,.16)'); bl.addColorStop(1, 'rgba(255,100,150,0)'); x.fillStyle = bl; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const px = (rnd(i + 700) * W + Math.sin(t + i) * 40 + W) % W, py = ((rnd(i + 701) * H - t * (25 + rnd(i) * 40)) % H + H) % H; glow(x, px, py, 6 + rnd(i + 702) * 12, '#ffd9a0'); }
  x.restore();
}

// ---------- vehicles ----------
const PROFILE = [[-2.1, 0.34], [-2.22, 0.74], [-2.08, 1.0], [-1.25, 1.04], [-1.12, 0.96], [0.72, 0.96], [0.95, 1.02], [1.9, 0.86], [2.22, 0.68], [2.22, 0.4], [1.95, 0.3], [-1.9, 0.3]];
function car(x, c, o) {
  const h = o.h || 0, F = [Math.cos(h), 0, Math.sin(h)], S = [-Math.sin(h), 0, Math.cos(h)];
  const P = (u, v, w) => [o.x + u * F[0] + w * S[0], (o.y || 0) + v + (o.shake || 0), o.z + u * F[2] + w * S[2]];
  const body = o.col || '#ff4f86', dark = o.dark || '#b92e63', W2 = 0.92;
  // shadow
  const sh = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; sh.push(P(Math.cos(a) * 2.5, -(o.y || 0) + 0.01, Math.sin(a) * 1.15)); }
  poly(x, c, sh, 'rgba(30,8,40,.33)');
  const faces = [];
  [-1, 1].forEach(s => {
    const pts = PROFILE.map(p => P(p[0], p[1], s * W2));
    faces.push({ d: depth(c, P(0, 0.6, s * W2)), fn: () => {
      poly(x, c, pts, body, INK, 0.045);
      poly(x, c, [[-2.05, 0.66], [2.15, 0.62], [2.18, 0.54], [-2.1, 0.56]].map(p => P(p[0], p[1], s * (W2 + 0.005))), o.stripe || '#fff3e0');
      poly(x, c, [[-0.55, 0.4], [0.68, 0.4], [0.68, 0.95], [-0.55, 0.95]].map(p => P(p[0], p[1], s * (W2 + 0.007))), null, 'rgba(23,18,25,.6)', 0.022);
      poly(x, c, [[-0.35, 0.8], [-0.1, 0.8], [-0.1, 0.86], [-0.35, 0.86]].map(p => P(p[0], p[1], s * (W2 + 0.01))), '#f2f2f7', INK, 0.012);
      poly(x, c, [[1.98, 0.66], [2.21, 0.64], [2.21, 0.76], [1.98, 0.8]].map(p => P(p[0], p[1], s * (W2 + 0.01))), '#fff6b0', INK, 0.02);
      [-1.38, 1.38].forEach(wu => {
        const ring = (r) => { const pts2 = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; pts2.push(P(wu + Math.cos(a) * r, 0.39 + Math.sin(a) * r, s * (W2 + 0.02))); } return pts2; };
        poly(x, c, ring(0.47), dark); poly(x, c, ring(0.39), '#1b161f', INK, 0.02); poly(x, c, ring(0.21), '#e6e6ee', INK, 0.02);
        const sp = o.spin || 0;
        for (let k = 0; k < 3; k++) { const a = sp + k * Math.PI / 3; poly(x, c, [P(wu + Math.cos(a) * 0.19, 0.39 + Math.sin(a) * 0.19, s * (W2 + 0.03)), P(wu - Math.cos(a) * 0.19, 0.39 - Math.sin(a) * 0.19, s * (W2 + 0.03)), P(wu - Math.cos(a) * 0.19 + 0.02, 0.39 - Math.sin(a) * 0.19 + 0.02, s * (W2 + 0.03))], '#777385', '#777385', 0.012); }
      });
    } });
  });
  for (let i = 0; i < PROFILE.length; i++) {
    const a = PROFILE[i], b = PROFILE[(i + 1) % PROFILE.length];
    const cockpit = i === 4;
    const q = [P(a[0], a[1], -W2), P(b[0], b[1], -W2), P(b[0], b[1], W2), P(a[0], a[1], W2)];
    if (i >= 10) continue;
    faces.push({ d: depth(c, P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)) + (cockpit ? 3 : 0), fn: () => poly(x, c, q, cockpit ? '#3a2038' : (i < 4 || i === 6 ? '#ff77a2' : dark), INK, 0.025) });
  }
  const dd = depth(c, P(-0.15, 1.1, 0));
  faces.sort((p, q) => q.d - p.d);
  faces.filter(f => f.d > dd).forEach(f => f.fn());
  // seats and driver
  [0.45, -0.45].forEach(w => billboard(x, c, P(-0.92, 0.9, w), g => { g.beginPath(); g.roundRect(-0.2, 0, 0.4, 0.3, 0.14); g.fillStyle = '#7a3158'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.035; g.stroke(); }));
  if (o.driver) billboard(x, c, P(-0.15, 0.22, -0.15), g => { g.scale(0.9, 0.9); guy(g, Object.assign({ sit: true, pose: 'wheel' }, o.driver)); });
  faces.filter(f => f.d <= dd).forEach(f => f.fn());
  // windshield
  poly(x, c, [P(0.74, 0.96, -0.82), P(0.38, 1.5, -0.74), P(0.38, 1.5, 0.74), P(0.74, 0.96, 0.82)], 'rgba(170,230,255,.28)', '#e8e8f2', 0.055);
  poly(x, c, [P(0.74, 0.96, -0.83), P(0.38, 1.5, -0.75), P(0.46, 0.96, -0.83)], 'rgba(170,230,255,.35)', '#e8e8f2', 0.03);
  if (o.lights !== undefined) {
    const on = Math.floor(o.lights * 8) % 2;
    [[-0.62, on ? '#ff2d45' : '#7a1522'], [0.08, on ? '#152a7a' : '#2f7bff']].forEach(l => poly(x, c, [P(o.barAt || -1.55, 1.04, l[0]), P(o.barAt || -1.55, 1.72, l[0]), P(o.barAt || -1.55, 1.72, l[0] + 0.54), P(o.barAt || -1.55, 1.04, l[0] + 0.54)], l[1], INK, 0.03));
    const gp = proj(c, P(o.barAt || -1.55, 1.65, on ? -0.35 : 0.35)); const gl = x.createRadialGradient(gp[0], gp[1], 5, gp[0], gp[1], 190); gl.addColorStop(0, on ? 'rgba(255,60,80,.8)' : 'rgba(70,140,255,.85)'); gl.addColorStop(1, 'rgba(120,80,255,0)'); x.fillStyle = gl; x.beginPath(); x.arc(gp[0], gp[1], 190, 0, 7); x.fill();
  }
  // door
  if (o.door > 0.02) {
    const th = o.door * 0.82, L = 1.23, fu = 0.68 - L * Math.cos(th), fw = -W2 - L * Math.sin(th);
    poly(x, c, [[-0.55, 0.4], [0.68, 0.4], [0.68, 0.95], [-0.55, 0.95]].map(p => P(p[0], p[1], -W2 - 0.015)), '#7d2a55', INK, 0.02);
    poly(x, c, [[-0.45, 0.45], [0.2, 0.45], [0.2, 0.78], [-0.45, 0.78]].map(p => P(p[0], p[1], -W2 - 0.02)), '#4f1a3a');
    poly(x, c, [P(0.68, 0.38, -W2 - 0.02), P(fu, 0.38, fw), P(fu, 1.04, fw), P(0.68, 1.02, -W2 - 0.02)], o.col ? body : '#ff86ad', INK, 0.06);
    poly(x, c, [P(lerp(0.68, fu, 0.15), 0.8, lerp(-W2, fw, 0.15) - 0.02), P(lerp(0.68, fu, 0.9), 0.8, lerp(-W2, fw, 0.9) - 0.02), P(lerp(0.68, fu, 0.9), 0.95, lerp(-W2, fw, 0.9) - 0.02), P(lerp(0.68, fu, 0.15), 0.95, lerp(-W2, fw, 0.15) - 0.02)], '#ffd6e4', INK, 0.02);
    return proj(c, P(fu, 0.72, fw));
  }
  return proj(c, P(0, 0.7, -W2));
}
function shadow(x, c, px, pz, r = 0.5) {
  const soft = (cx, cz, rx, rz, a) => { if (depth(c, [cx, 0, cz]) < 0.8) return; const p = proj(c, [cx, 0, cz]), ex = proj(c, [cx + rx, 0, cz]), ez = proj(c, [cx, 0, cz - rz]), w = Math.max(2, Math.abs(ex[0] - p[0])), h = Math.max(1, Math.abs(ez[1] - p[1])); x.save(); x.translate(p[0], p[1]); x.scale(1, h / w); const g = x.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, `rgba(28,6,40,${a})`); g.addColorStop(0.55, `rgba(28,6,40,${a * 0.7})`); g.addColorStop(1, 'rgba(28,6,40,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, w, 0, 7); x.fill(); x.restore(); };
  soft(px - r * 0.9, pz + r * 0.25, r * 2.1, r * 0.75, 0.2);
  soft(px, pz, r * 1.15, r * 0.62, 0.45);
}
function actor(x, c, px, pz, o, py = 0) {
  if (!o.noShadow) shadow(x, c, px, pz, 0.45);
  billboard(x, c, [px, py, pz], g => guy(g, o));
}
function scooter(x, c, px, pz, o) {
  shadow(x, c, px, pz, 0.8);
  billboard(x, c, [px, o.y || 0, pz], g => {
    g.save(); g.translate(0, 0.6); g.rotate(o.rot || 0); g.translate(0, -0.6);
    [-0.62, 0.62].forEach(wx => { ell(g, wx, 0.26, 0.26, 0.26, '#1b161f'); ell(g, wx, 0.26, 0.11, 0.11, '#d9d9e2', INK, 0.025); });
    path(g, [[0.75, 0.3], [0.45, 0.62], [-0.2, 0.5], [-0.5, 0.78], [-0.95, 0.66], [-0.9, 0.4], [-0.4, 0.3]], '#22b8a8', INK, 0.045);
    line(g, [[-0.6, 0.42], [-0.72, 1.18]], INK, 0.08); line(g, [[-0.72, 1.18], [-0.5, 1.24]], INK, 0.1);
    ell(g, -0.8, 0.95, 0.09, 0.12, '#fff6b0', INK, 0.03);
    g.restore();
  });
}

// ---------- effects ----------
function burst(x, px, py, text, s, k) {
  if (k <= 0 || k > 1) return;
  const sc = back(k * 3) * s;
  x.save(); x.translate(px, py); x.rotate(-0.12 + Math.sin(k * 20) * 0.03); x.scale(sc, sc);
  const spikes = (r1, r2, col) => { x.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? r2 : r1 * (0.9 + rnd(i) * 0.25); const q = [Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.85]; i ? x.lineTo(...q) : x.moveTo(...q); } x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); };
  spikes(175, 118, '#ffd21f'); spikes(122, 92, '#fff4c2');
  x.font = '700 96px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 16; x.strokeStyle = INK; x.strokeText(text, 0, 6); x.fillStyle = '#ff2f55'; x.fillText(text, 0, 6);
  x.restore();
}
function dizzyStars(x, px, py, r, t) { for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.57; x.save(); x.translate(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.35); star(x, 0, 0, 24, '#ffe04d', INK, 5, t * 4); x.restore(); } }
function puffs(x, c, px, py, pz, t, col = '235,225,235') {
  for (let i = 0; i < 7; i++) { const k = (t * 1.8 + i / 7) % 1; billboard(x, c, [px - k * 1.2, py + k * 0.6 + Math.sin(i) * 0.1, pz], g => ell(g, 0, 0, 0.1 + k * 0.28, 0.09 + k * 0.24, `rgba(${col},${0.85 * (1 - k)})`)); }
}
function splash(x, px, py, k, col) {
  if (k <= 0 || k > 1) return;
  for (let i = 0; i < 26; i++) { const a = rnd(i) * Math.PI, v = 250 + rnd(i + 5) * 520; const qx = px + Math.cos(a) * v * k, qy = py - Math.sin(a) * v * k + 700 * k * k; x.fillStyle = col; x.beginPath(); x.arc(qx, qy, (7 + rnd(i + 2) * 17) * (1 - k * 0.5), 0, 7); x.fill(); }
}
function speedLines(x, a, t) { x.strokeStyle = `rgba(255,255,255,${a})`; x.lineCap = 'round'; for (let i = 0; i < 16; i++) { const y = 250 + rnd(i) * 1300, px = 1500 - ((t * 3200 + rnd(i + 3) * 1700) % 1900); x.lineWidth = 3 + rnd(i + 1) * 6; x.beginPath(); x.moveTo(px, y); x.lineTo(px + 130 + rnd(i + 2) * 220, y); x.stroke(); } }

// ---------- controller insert ----------
function pad(x, o) {
  const k = o.k;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c1b5e'); g.addColorStop(0.55, '#c4478f'); g.addColorStop(1, '#ff9d73');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,${180 + rnd(i) * 70 | 0},200,${0.08 + rnd(i + 1) * 0.12})`; x.beginPath(); x.arc(rnd(i + 2) * W, (rnd(i + 3) * H + k * 60 * (1 + rnd(i))) % H, 30 + rnd(i + 4) * 90, 0, 7); x.fill(); }
  x.save(); x.translate(540, 960); const z = 1 + 0.09 * ease(k); x.scale(z, z); x.rotate(Math.sin(k * 3) * 0.015);
  // big symbol
  const press = o.press; // 0..1
  x.save(); x.translate(0, -470); const s = 1 + 0.18 * press; x.scale(s, s);
  x.fillStyle = 'rgba(255,255,255,.96)'; x.beginPath(); x.arc(0, 0, 150, 0, 7); x.fill(); x.lineWidth = 14; x.strokeStyle = INK; x.stroke();
  glyph(x, o.btn, 0, 0, 78, 22); x.restore();
  if (o.label) { x.font = '700 110px P'; x.textAlign = 'center'; x.lineWidth = 18; x.strokeStyle = INK; x.strokeText(o.label, 245, -470); x.fillStyle = '#ffe04d'; x.fillText(o.label, 245, -470); }
  // controller body
  x.lineJoin = 'round';
  const body = () => { x.beginPath(); x.moveTo(-300, -170); x.bezierCurveTo(-130, -215, 130, -215, 300, -170); x.bezierCurveTo(450, -130, 520, 330, 400, 360); x.bezierCurveTo(320, 375, 250, 175, 170, 160); x.lineTo(-170, 160); x.bezierCurveTo(-250, 175, -320, 375, -400, 360); x.bezierCurveTo(-520, 330, -450, -130, -300, -170); x.closePath(); };
  body(); const bg2 = x.createLinearGradient(0, -200, 0, 360); bg2.addColorStop(0, '#4a4660'); bg2.addColorStop(1, '#25222f'); x.fillStyle = bg2; x.fill(); x.lineWidth = 16; x.strokeStyle = INK; x.stroke();
  // d-pad
  x.fillStyle = '#d9d6e6'; x.fillRect(-300, -72, 116, 40); x.fillRect(-262, -110, 40, 116);
  // sticks
  [[-130, 60, 'ls'], [130, 60, 'rs']].forEach(([sx, sy, id]) => { const dn = o.btn === id ? press : 0; x.fillStyle = '#171420'; x.beginPath(); x.arc(sx, sy, 80, 0, 7); x.fill(); x.fillStyle = dn > 0.5 ? '#ffe04d' : '#6d6884'; x.beginPath(); x.arc(sx, sy, 58 - dn * 10, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); });
  // face buttons
  [['tri', 250, -130], ['sq', 180, -60], ['ci', 320, -60], ['cr', 250, 10]].forEach(([id, bx, by]) => { const dn = o.btn === id ? press : 0; x.fillStyle = dn > 0.4 ? '#ffe04d' : '#f4f2fb'; x.beginPath(); x.arc(bx, by + dn * 6, 42 - dn * 5, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); glyph(x, id, bx, by + dn * 6, 19, 8); });
  // ripple
  const tgt = { sq: [180, -60], tri: [250, -130], ls: [-130, 60] }[o.btn];
  if (press > 0.3) [0, 1].forEach(i => { const r = 60 + ((o.rip + i * 0.5) % 1) * 130; x.strokeStyle = `rgba(255,224,77,${1 - (r - 60) / 130})`; x.lineWidth = 12; x.beginPath(); x.arc(tgt[0], tgt[1], r, 0, 7); x.stroke(); });
  // hands: stick arms, round palms, short thumbs
  const hand = (side, tx, ty) => {
    x.lineCap = 'round';
    x.strokeStyle = INK; x.lineWidth = 44; x.beginPath(); x.moveTo(side * 640, 920); x.quadraticCurveTo(side * 520, 560, side * 425, 320); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(side * 405, 255, 82, 0, 7); x.fill(); x.lineWidth = 15; x.stroke();
    const bx = side * 372, by = 205;
    x.strokeStyle = INK; x.lineWidth = 68; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(lerp(bx, tx, 0.35) + side * 45, lerp(by, ty, 0.75), tx, ty); x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = 42; x.stroke();
    ell(x, side * 405, 258, 66, 66, '#fff');
  };
  const lift = (1 - press) * 58;
  if (o.btn === 'ls') { hand(-1, -138 - lift * 0.9, 72 + lift); hand(1, 300, 45); }
  else { hand(-1, -175, 55); hand(1, tgt[0] + 24 + lift, tgt[1] + 24 + lift * 0.6); }
  x.restore();
}
function glyph(x, id, gx, gy, r, lw) {
  x.lineWidth = lw; x.lineJoin = 'round'; x.lineCap = 'round';
  if (id === 'sq') { x.strokeStyle = '#e255a1'; x.strokeRect(gx - r * 0.75, gy - r * 0.75, r * 1.5, r * 1.5); }
  if (id === 'tri') { x.strokeStyle = '#19a974'; x.beginPath(); x.moveTo(gx, gy - r); x.lineTo(gx + r * 0.95, gy + r * 0.66); x.lineTo(gx - r * 0.95, gy + r * 0.66); x.closePath(); x.stroke(); }
  if (id === 'ci') { x.strokeStyle = '#e0474c'; x.beginPath(); x.arc(gx, gy, r * 0.85, 0, 7); x.stroke(); }
  if (id === 'cr') { x.strokeStyle = '#3f7de0'; x.beginPath(); x.moveTo(gx - r * 0.7, gy - r * 0.7); x.lineTo(gx + r * 0.7, gy + r * 0.7); x.moveTo(gx + r * 0.7, gy - r * 0.7); x.lineTo(gx - r * 0.7, gy + r * 0.7); x.stroke(); }
  if (id === 'ls') { x.font = `700 ${r * 1.45}px P`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText('L3', gx, gy + 6); x.textBaseline = 'alphabetic'; }
}

function subscribe(x, k, px = 520, py = 1370) {
  const s = back(k / 0.25), click = k > 0.55;
  x.save(); x.translate(px, py); x.scale(s, s);
  x.fillStyle = click ? '#3b3846' : '#e8262f'; x.beginPath(); x.roundRect(-270, -72, 540, 144, 72); x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#fff'; x.font = '700 66px P'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(click ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 5); x.textBaseline = 'alphabetic';
  const m = ease((k - 0.2) / 0.3); x.translate(lerp(260, 120, m), lerp(190, 20, m)); const q = click && k < 0.68 ? 0.85 : 1; x.scale(q, q);
  path(x, [[0, 0], [0, 118], [32, 90], [54, 140], [80, 128], [58, 80], [98, 76]], '#fff', INK, 9);
  x.restore();
}

// ---------- captions ----------
function buildChunks(maxWords = 3, maxChars = 13) {
  const out = []; let cur = [];
  const flush = () => { if (cur.length) out.push({ s: WORDS[cur[0]].s, e: WORDS[cur[cur.length - 1]].e, col: WORDS[cur[0]].col, text: cur.map(i => WORDS[i].w.replace(/"/g, '')).join(' ') }); cur = []; };
  WORDS.forEach((o, i) => {
    cur.push(i);
    const len = cur.map(j => WORDS[j].w).join(' ').length;
    const next = WORDS[i + 1] ? WORDS[i + 1].w.length : 0;
    if (/[.!?,:]"?$/.test(o.w) || cur.length >= maxWords || len + next > maxChars || (WORDS[i + 1] && WORDS[i + 1].col !== o.col) || SHOTS.some(s => idx(s.from) === i + 1)) flush();
  });
  flush();
  return out;
}
function captions(x, t, y = 1310) { // a shot may move the words (capY) off a face
  let ch = null; for (let i = 0; i < CHUNKS.length; i++) { const n = CHUNKS[i + 1]; if (t >= CHUNKS[i].s - 0.06 && t < (n ? n.s - 0.06 : CHUNKS[i].e + 0.25)) ch = CHUNKS[i]; }
  if (!ch) return;
  const k = back((t - ch.s + 0.05) / 0.14);
  x.save(); x.translate(520, y); x.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
  x.font = '700 92px P'; x.textAlign = 'center'; x.lineJoin = 'round';
  x.lineWidth = 22; x.strokeStyle = '#000'; x.strokeText(ch.text, 0, 0); x.fillStyle = ch.col || '#fff'; x.fillText(ch.text, 0, 0);
  x.restore();
}

// ---------- headline ----------
// Big words over the first 3 seconds, so the opening frames work as a thumbnail. Full size from frame 0.
function headline(x, t, text, end = 3) {
  if (window.THUMB_TITLE) {   // cover only (make.py --thumb with THUMB_TITLE set): the known word BIG (owner, 30 December 2026: "grote letters")
    x.save(); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
    let y = 0; const TL = window.THUMB_TITLE.split('\n'), two = TL.some(l => l[0] === '#');   // lines that start with # are BIG lines (as wide as the width allows, episode 017), the others stay small (120 px)
    TL.forEach((line, i) => {
      const bigL = line[0] === '#'; if (bigL) line = line.slice(1);
      let size = two ? (bigL ? 400 : 120) : (i ? 190 : 400); x.font = `700 ${size}px P`;
      const w = x.measureText(line).width; if (w > 980) { size = Math.floor(size * 980 / w); x.font = `700 ${size}px P`; }
      y = i ? y + size * 1.05 : 120 + size * 0.95;
      x.lineWidth = two && !bigL ? 28 : 44; x.strokeStyle = '#000'; x.strokeText(line, 540, y); x.fillStyle = two ? (bigL ? (i ? '#fff' : '#ffe04d') : '#4ff0e0') : (i ? '#fff' : '#ffe04d'); x.fillText(line, 540, y);
    });
    x.restore(); return;
  }
  const a = clamp((end - t) / 0.25); if (!a) return;
  x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  text.split('\n').forEach((line, i) => {
    let size = 170; x.font = `700 ${size}px P`;
    const w = x.measureText(line).width; if (w > 940) { size = Math.floor(size * 940 / w); x.font = `700 ${size}px P`; }
    const y = 440 + i * 185;
    x.lineWidth = 36; x.strokeStyle = '#000'; x.strokeText(line, 540, y); x.fillStyle = i ? '#fff' : '#ffe04d'; x.fillText(line, 540, y);
  });
  x.restore();
}

// ---------- episode ----------
const shotStart = i => i ? at(SHOTS[i].from) - 0.06 : 0;
function episode(ep) {
  WORDS = buildWords(ep.text);
  SHOTS = ep.shots;
  DUR = lastEnd() + (ep.tail || 1.2);
  (ep.colors || []).forEach(([phrase, col]) => { const i0 = idx(phrase), n = typeof phrase === 'number' ? 1 : phrase.split(' ').filter(Boolean).length; for (let i = i0; i < i0 + n; i++) WORDS[i].col = col; });
  CHUNKS = buildChunks(ep.maxWords, ep.maxChars);
  window.META = {
    dur: DUR,
    shots: SHOTS.map((s, i) => ({ name: s.name, plate: s.plate || null, start: shotStart(i) })),
    sfx: ep.sfx(),
    drop: ep.drop ? at(ep.drop) : null,
  };
  window.renderFrame = function (t) {
    let i = 0; while (i + 1 < SHOTS.length && t >= shotStart(i + 1)) i++;
    const s = SHOTS[i], start = shotStart(i), end = SHOTS[i + 1] ? shotStart(i + 1) : DUR;
    const lt = t - start, k = clamp(lt / (end - start));
    const r = s.draw(t, lt, k);
    main.setTransform(1, 0, 0, 1, 0, 0);
    lx.clearRect(0, 0, W, H); RIM = null; LIGHT = null; r.bg(lx);
    main.filter = s.blur ? `blur(${s.blur}px)` : 'none';
    main.drawImage(layer, 0, 0);
    main.filter = 'none';
    r.fg(main);
    if (LIGHT && window.postFx) window.postFx(main, LIGHT);
    const v = main.createRadialGradient(540, 920, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(20,0,30,0)'); v.addColorStop(1, 'rgba(20,0,30,.45)');
    main.fillStyle = v; main.fillRect(0, 0, W, H);
    if (s.captions !== false) captions(main, t, s.capY);
    if (ep.title) headline(main, t, ep.title, ep.titleEnd);
    if (lt < 0.07 && i && !ep.noCutFlash) {   // ep.noCutFlash: no white flash on a cut (episode 015b, photosensitivity)
      main.fillStyle = `rgba(255,255,255,${0.2 * (1 - lt / 0.07)})`; main.fillRect(0, 0, W, H); }
  };
}
