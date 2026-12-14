// Tools for story shorts (owner, 14 December 2026): close-ups with a soft background, a crowd to the horizon,
// balloon people, a sky full of them, and macro inserts. Loaded after engine.js and worlds.js. All art is our own.

STYLES.sub = { shirt: '#5ec8ff', shade: '#3a9cd6', hat: 'cap', hatCol: '#ff5c8a' };
STYLES.fan = { shirt: '#ff7a59', shade: '#e2553b', hat: 'cap', hatCol: '#16b8b0' }; // a real viewer
STYLES.sales = { shirt: '#e8324a', shade: '#b21f35', hat: 'straw', hatCol: '#f2d27a', mustache: true, stripes: true };

// ---------- camera ----------
// frame a person standing at (px, pz): dist = how far the camera is, the smaller the closer
function closeCam(px, pz, o = {}) {
  return cam(Object.assign({ x: px + (o.dx || 0), y: o.y === undefined ? 1.45 : o.y, z: pz - (o.dist || 2.2), f: o.f || 1500, cy: o.cy === undefined ? 900 : o.cy, noBoost: true }, o.more || {}));
}
const jolt = (t, t0, amp = 34, len = 0.45) => { const u = t - t0; return u > 0 && u < len ? Math.sin(u * 80) * amp * (1 - u / len) : 0; };

// ---------- sprites: draw a person once, stamp it thousands of times ----------
function makeSprite(fn, ppu = 130, wU = 2.0, hU = 2.6) {
  const c = document.createElement('canvas'); c.width = Math.ceil(wU * ppu); c.height = Math.ceil(hU * ppu);
  const g = c.getContext('2d'); g.translate(c.width / 2, c.height - 0.12 * ppu); g.scale(ppu, -ppu); fn(g);
  return { c, ppu, ox: c.width / 2, oy: c.height - 0.12 * ppu };
}
// px, py = where the feet go on screen, s = pixels per world unit
function stamp(x, spr, px, py, s, rot = 0) {
  const k = s / spr.ppu;
  x.save(); x.translate(px, py); if (rot) x.rotate(rot); x.drawImage(spr.c, -spr.ox * k, -spr.oy * k, spr.c.width * k, spr.c.height * k); x.restore();
}
// the gloss and the knot that give a subscriber away: he is a balloon
function gloss(g, k = 1) {
  g.save(); g.lineCap = 'round';
  g.strokeStyle = `rgba(255,255,255,${0.95 * k})`; g.lineWidth = 0.055; g.beginPath(); g.arc(0.02, 1.56, 0.32, 1.95, 2.75); g.stroke();
  ell(g, -0.13, 1.86, 0.03, 0.028, `rgba(255,255,255,${0.95 * k})`);
  line(g, [[-0.19, 1.02], [-0.21, 0.82]], `rgba(255,255,255,${0.75 * k})`, 0.045);
  path(g, [[-0.055, 0.51], [0.055, 0.51], [0, 0.6]], '#3a9cd6', INK, 0.018);
  g.restore();
}
const SUBS = [0, 1, 2, 3].map(i => makeSprite(g => { guy(g, { style: 'sub', mood: 'stare', pose: i === 3 ? 'wave' : 'idle', flip: i === 2 }); gloss(g, 0.8); }));
const SUB_GLAD = makeSprite(g => { guy(g, { style: 'sub', mood: 'happy', pose: 'panic' }); gloss(g, 0.8); });
// a balloon subscriber drawn live, for close shots. o.squash > 0 presses him flat, o.string draws his string
function balloon(x, c, px, pz, t, o = {}) {
  const sq = o.squash || 0;
  if (!o.noShadow) shadow(x, c, px, pz, 0.45);
  billboard(x, c, [px, o.y || 0, pz], g => {
    if (o.string) { g.beginPath(); g.moveTo(0, 0.55); g.bezierCurveTo(0.2 * Math.sin(t * 3), 0.1, -0.2 * Math.sin(t * 3 + 1), -0.4, 0.1 * Math.sin(t * 2), -0.9); g.strokeStyle = '#f4f0ff'; g.lineWidth = 0.018; g.stroke(); }
    g.rotate(o.rot || 0); g.scale(1 + sq * 0.45, 1 - sq * 0.3);
    guy(g, { style: 'sub', mood: o.mood || 'stare', pose: o.pose || 'idle', look: o.look }); gloss(g);
  });
}

// ---------- a crowd that runs to the horizon ----------
// o: {hz: horizon on screen, h: camera height, f: lens, near, far (metres), gap, sway, happy, hole: radius kept free}
function horde(x, t, o = {}) {
  const hz = o.hz === undefined ? 640 : o.hz, h = o.h || 3.4, f = o.f || 1400, gap = o.gap || 0.82;
  const rows = [];
  for (let z = o.near || 4.6, i = 0; z < (o.far || 90); z += Math.max(0.78, z * 0.045), i++) rows.push([z, i]);
  for (let r = rows.length - 1; r >= 0; r--) {
    const [z, i] = rows[r], s = f / z, y = hz + f * h / z, half = (W / 2 + 140) / s;
    for (let j = -Math.ceil(half / gap); j <= Math.ceil(half / gap); j++) {
      const wx = j * gap + (i % 2) * gap * 0.5 + (rnd(i * 31 + j) - 0.5) * 0.22 + (o.x || 0);
      if (o.hole && Math.hypot(wx, z - (o.holeZ || o.near + 1)) < o.hole) continue;
      const bob = Math.sin(t * (o.happy ? 9 : 2.2) + i * 1.7 + j * 2.3) * (o.happy ? 0.1 : 0.025);
      const spr = o.happy && (i + j) % 3 === 0 ? SUB_GLAD : SUBS[((i * 7 + j * 3) % 4 + 4) % 4];
      stamp(x, spr, W / 2 + wx * s, y - Math.abs(bob) * s, s);
    }
    if (r % 6 === 0) { x.fillStyle = `rgba(255,190,170,${clamp((z - 12) / 260, 0, 0.16)})`; x.fillRect(0, 0, W, y - s * 0.6); }
  }
}
// sky and a town square for the crowd shots
function plaza(x, hz, t, dusk = false) {
  const g = x.createLinearGradient(0, hz - 900, 0, hz);
  (dusk ? ['#1d1150', '#7a2a8c', '#ff7a7a', '#ffd08a'] : ['#1f67c9', '#4fa8ee', '#a8defa', '#ffe6b8']).forEach((col, i) => g.addColorStop(i / 3, col));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (hz > 120) {
    [[180, 330, 62], [760, 420, 84], [520, 190, 46]].forEach(([px, up, s], i) => cloud(x, ((px + t * (9 + i * 4) + 300) % 1700) - 300, hz - up, s, '#ffffff', '#eaf6ff', '#b4d6f4'));
    // our own little town around the square
    for (let i = 0; i < 16; i++) { const w = 70 + rnd(i) * 60, bh = 90 + rnd(i + 4) * 190, px = i * 74 - 60, col = ['#ff9ec4', '#8fe3d8', '#ffd58a', '#c7a6ff', '#ffb197', '#9fd0ff'][i % 6];
      x.fillStyle = col; x.fillRect(px, hz - bh, w, bh + 6); x.strokeStyle = 'rgba(40,20,60,.55)'; x.lineWidth = 4; x.strokeRect(px, hz - bh, w, bh + 6);
      x.fillStyle = 'rgba(40,30,80,.45)'; for (let wy = hz - bh + 18; wy < hz - 24; wy += 34) for (let wx = px + 12; wx < px + w - 18; wx += 26) x.fillRect(wx, wy, 12, 18);
      if (i % 3 === 0) { x.fillStyle = '#d6485e'; x.beginPath(); x.moveTo(px - 6, hz - bh); x.lineTo(px + w / 2, hz - bh - 46); x.lineTo(px + w + 6, hz - bh); x.closePath(); x.fill(); } }
  }
  const gg = x.createLinearGradient(0, hz, 0, H); gg.addColorStop(0, dusk ? '#8a5a8c' : '#d9c7a4'); gg.addColorStop(1, dusk ? '#3a2456' : '#a88f6c');
  x.fillStyle = gg; x.fillRect(0, hz, W, H - hz);
  RIM = dusk ? '#ff8fd0' : '#ffd27a';
}

// ---------- a sky full of them, rising ----------
function skyFull(x, t, o = {}) {
  const g = x.createLinearGradient(0, 0, 0, H); ['#231464', '#5b2a9c', '#d4508c', '#ff9a6a', '#ffd590'].forEach((col, i) => g.addColorStop(i / 4, col)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const sx = 790, sy = 1420; rays(x, sx, sy, '#ffe9b0', t, 12, 1600, '22'); glow(x, sx, sy, 420, '#ffd98a'); ell(x, sx, sy, 130, 130, '#fff3cc');
  [[60, 420, 90], [860, 250, 70], [420, 820, 60], [1000, 900, 90], [160, 1300, 100]].forEach(([px, py, s], i) => cloud(x, ((px + t * (14 + i * 5) + 300) % 1700) - 300, py, s, 'rgba(255,200,190,.85)', 'rgba(220,130,170,.8)', 'rgba(130,70,150,.6)'));
  // roofs of the town far below
  for (let i = 0; i < 18; i++) { const w = 80 + rnd(i + 7) * 70, bh = 110 + rnd(i + 9) * 230, px = i * 66 - 80, y = H - bh + (o.sink || 0);
    x.fillStyle = i % 2 ? '#3a1d55' : '#2a1445'; x.fillRect(px, y, w, bh);
    x.fillStyle = 'rgba(255,214,120,.8)'; for (let wy = y + 20; wy < H - 20; wy += 36) for (let wx = px + 14; wx < px + w - 16; wx += 26) if (rnd(wx + wy * 3) > 0.6) x.fillRect(wx, wy, 10, 16); }
}
// floating balloon people, small and far first. rise = screen pixels a second
function floaters(x, t, o = {}) {
  const n = o.n || 130;
  for (let i = 0; i < n; i++) {
    const d = i / n, s = lerp(o.min || 26, o.max || 150, d * d);
    const span = H * 1.5, y = H * 1.25 - ((t * (o.rise || 190) * (0.45 + d) + rnd(i + 11) * span) % span);
    const px = ((rnd(i + 5) * 1280 + t * (o.wind || 45) * (0.4 + d) + Math.sin(t * 1.7 + i) * 26) % 1280) - 100;
    const rot = Math.sin(t * 2.1 + i) * 0.22;
    x.save(); x.translate(px, y); x.rotate(rot); x.strokeStyle = 'rgba(255,245,255,.7)'; x.lineWidth = Math.max(1, s * 0.012); x.beginPath(); x.moveTo(0, -s * 0.5); x.quadraticCurveTo(s * 0.2 * Math.sin(t * 3 + i), s * 0.05, 0, s * 0.45); x.stroke(); x.restore();
    stamp(x, SUBS[i % 4], px, y, s, rot);
  }
}

// ---------- wind ----------
function gale(x, t, amt = 1) {
  speedLines(x, 0.55 * amt, t);
  for (let i = 0; i < 34; i++) {
    const px = 1300 - ((t * (900 + rnd(i) * 900) + rnd(i + 2) * 1600) % 1600), py = 140 + rnd(i + 3) * 1600 + Math.sin(t * 7 + i) * 60;
    x.save(); x.translate(px, py); x.rotate(t * (6 + rnd(i) * 8) + i);
    const leaf = i % 3; const s = 16 + rnd(i + 4) * 26;
    if (leaf === 0) { x.fillStyle = '#fff6ea'; x.strokeStyle = INK; x.lineWidth = 4; x.fillRect(-s, -s * 1.3 * Math.abs(Math.sin(t * 9 + i)), s * 2, s * 2.6 * Math.abs(Math.sin(t * 9 + i)) + 3); x.strokeRect(-s, -s * 1.3 * Math.abs(Math.sin(t * 9 + i)), s * 2, s * 2.6 * Math.abs(Math.sin(t * 9 + i)) + 3); }
    else ell(x, 0, 0, s, s * 0.45, leaf === 1 ? '#3cbd78' : '#e8a93a', INK, 3);
    x.restore();
  }
}

// ---------- screen-space text and cards ----------
function card(x, s, px, py, size, bg, col, k = 1, rot = 0) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(px, py); x.rotate(rot); x.scale(sc, sc); x.font = `700 ${size}px P`;
  const w = Math.min(1000, x.measureText(s).width + size * 1.1);
  x.fillStyle = bg; x.beginPath(); x.roundRect(-w / 2, -size * 0.85, w, size * 1.7, size * 0.4); x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke();
  x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, size * 0.06, w - size * 0.5); x.restore(); x.textBaseline = 'alphabetic';
}
function sparkle(x, px, py, r, t) { [[0, 0, 1], [r * 1.3, r * 0.9, 0.55], [-r, r * 1.4, 0.4]].forEach(([dx, dy, m], i) => { const s = r * m * (0.6 + 0.4 * Math.abs(Math.sin(t * 6 + i * 2))); x.save(); x.translate(px + dx, py + dy); star(x, 0, 0, s, '#fff6b0', INK, 5, t * 2 + i, 4); x.restore(); }); }
