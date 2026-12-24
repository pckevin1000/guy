// EPISODE 011b: THE BUCKET BATTLE, remade (24 Dec 2026) in the pattern of 006 and 007, the two Shorts the owner called "veel beter en mooier" and "dat moeten ze altijd zijn".
// Owner words 24 Dec: v1 (011) was "goedkope troep": one plaza for 17 shots, characters standing still beside a caption, nothing happening.
// This one: four Maravista places (the plaza, the skatepark, the pirate quay, the basketball court), Dave and Gio BIG with a new face every second,
// guests with their own voices (skater girl, pirate captain), a gag you can SEE in every shot (domino soldiers, Dave in a pirate hat thrown off the pier, the bucket),
// a live score board 0 to 5 and 0 to 8, a numbered quest (STOP 1, 2, 3), real commenter names on cards, 3 numbered asks (subscribe / type your team / send to a friend), a loop.
// Hook H5 (big number, 5 VS 8). Comment triggers: type your team (TEAM DAVE or TEAM GIO), rate Dave's purple look 1 to 10.
// Sub War rules (REGEL SUB WAR): only YouTube comments count and the video says so; names on screen only, never invented, 5 + 8 real names of 23 December; no promises, cartoon slapstick,
// the loser gets a funny punishment; the real subscriber count is shown.
// Voices: narrator George, Dave Liam, Gio, pirate captain Callum, skater girl Laura (one dialogue track).

STYLES.pirate = { shirt: '#8c2a38', shade: '#661c27', hat: 'pirate', hatCol: '#2a2230', mustache: true };
STYLES.davep = Object.assign({}, STYLES.dave, { hat: 'pirate', hatCol: '#2a2230', mustache: true }); // Dave in disguise
STYLES.fan1 = { shirt: '#35c27a', shade: '#259a5f', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.fan2 = { shirt: '#f2c230', shade: '#c79a14', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.fan3 = { shirt: '#4aa3ff', shade: '#2f7fd8', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.kid = { shirt: '#ff8fb8', shade: '#d96a95', hat: 'helmet', hatCol: '#ffd34d' };
const FANS = ['fan1', 'fan2', 'fan3', 'kid', 'fan2'];
STYLES.gt1 = { shirt: '#7b5cf0', shade: '#5a3fc0', hat: 'helmet', hatCol: '#ffd34d' };   // Team Gio wears purple
STYLES.gt2 = { shirt: '#9b7cff', shade: '#6f52d8', hat: 'helmet', hatCol: '#ff7a59' };
STYLES.gt3 = { shirt: '#5a46c8', shade: '#3f2f9a', hat: 'helmet', hatCol: '#4ff0e0' };
const GT = ['gt1', 'gt2', 'gt3', 'gt2'];

// real YouTube display names (Windsor, read 23 Dec 2026): Team Dave 5, Team Gio 8 (the first 20 per team, there are fewer)
const DAVE_T = ['@jasonwible645', '@CherrylynSaguid', '@LaraEyekonnnnnic', '@Ev4n1scut3', '@Pixoeditsstuff'];
const GIO_T = ['@mihaicondurache3288', '@DiegoBrando-e5k4i', '@zenhasny', '@A_Knight_0', '@NanuKhawas', '@armstanz4526', '@AliÖzol-v7k', '@ÖmerefeSensoy-p2v'];
const SUB_N = 49; // subscriber_count from Windsor, 23 Dec 2026
const PAINT = '#7b2ff0', PAINT_D = '#4d1796';

const TEXT = 'Team Dave has 5 soldiers. Team Gio has 8. The loser gets the bucket! Smile, Dave! Unfair! I need more soldiers! Stop one! One, two, three, four, five! Wheee! Look out! My army! Stop two! Arr. I am a pirate. Ye be Dave. Arr? Walk the plank! Stop three! Three. Two. One. Wait, wait, wait! Haha! Grape Captain! Rate my look. One to ten. Three. Subscribe! Type your team in the YouTube comments! Send this to a friend! Bigger bucket next!';

const WL = TEXT.split(/\s+/).map(w => w.toLowerCase().replace(/[^a-z0-9]/g, ''));
const WI = (p, n = 1) => { const q = p.toLowerCase().split(' ').map(w => w.replace(/[^a-z0-9]/g, '')).filter(Boolean); for (let i = 0; i + q.length <= WL.length; i++) if (q.every((w, j) => WL[i + j] === w) && --n === 0) return i; throw new Error('no phrase ' + p); };

const pop = (t, t0, d = 0.18) => clamp((t - t0) / d);
const dim = (x, a) => { x.fillStyle = `rgba(14,4,34,${a})`; x.fillRect(0, 0, W, H); };
function txt(x, s, px, py, size, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > 960) x.scale(960 / w, 960 / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); x.textBaseline = 'alphabetic';
}
const gio = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'buddy' }, o), dx, dz);
const dave = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'dave' }, o), dx, dz);
// unit vector (world x, z) that points to the RIGHT of the screen, measured with the real camera
function rightVec(m, mark) {
  const p = mvAt(m, mark), p0 = proj(m.c, [p.x, p.y, p.z]), px = proj(m.c, [p.x + 1, p.y, p.z]), pz = proj(m.c, [p.x, p.y, p.z + 1]);
  const ax = px[0] - p0[0], az = pz[0] - p0[0], n = Math.hypot(ax, az) || 1; return [ax / n, az / n];
}
// an actor that moves along the screen's left/right axis: r metres to the right of its mark, with its own walk cycle
const moved = (x, m, mark, r, o, who = 'dave', dz = 0) => { const rv = rightVec(m, mark); return mvActor(x, m, mark, Object.assign({ style: who }, o), rv[0] * r, rv[1] * r + dz); };
// a body that falls over (f 0..1): rotates round the hips and sinks so it lies on the ground. dir +1 = falls to the right of the screen
function fallen(x, m, mark, f, dir, o, dx = 0, dz = 0) {
  const p = mvAt(m, mark), e = ease(clamp(f)); actor(x, m.c, p.x + dx, p.z + dz, Object.assign({}, o, { rot: dir * 1.5 * e, mood: f > 0.15 ? 'shock' : o.mood }), p.y - 0.85 * e);
}
const head = (m, mark, dy = 2.0) => { const p = mvAt(m, mark); return proj(m.c, [p.x, p.y + dy, p.z]); };
function sweat(x, px, py, t, n = 3, col = '#8fd8ff') { for (let i = 0; i < n; i++) { const u = (t * 2 + i / n) % 1; ell(x, px + (i - (n - 1) / 2) * 90 + Math.sin(i * 3) * 20, py - u * 110, 11, 18, col, INK, 3); } }
const hop = (t, i, a = 0.07) => Math.abs(Math.sin(t * 7 + i * 1.3)) * a;

// the score board of the two teams (live: the numbers run up on the words that name them)
function board(x, t, nD, nG, k, py = 700) {
  if (k <= 0) return;
  [[270, 'TEAM DAVE', '#ff7a59', nD], [810, 'TEAM GIO', '#7b5cf0', nG]].forEach(([px, name, col, n], i) => {
    if (n === null) return;
    const s = back(clamp(k * 1.5 - i * 0.2)); x.save(); x.translate(px, py); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.beginPath(); x.roundRect(-220, -95, 440, 190, 40); x.fillStyle = '#14101f'; x.fill(); x.lineWidth = 12; x.strokeStyle = col; x.stroke();
    x.fillStyle = col; x.font = '700 44px P'; x.fillText(name, 0, -52);
    x.fillStyle = '#fff'; x.font = '700 120px P'; x.fillText(String(n), 0, 24); x.restore();
  });
  x.textBaseline = 'alphabetic';
}
// the team roster: real names pop in one by one on a card (cols 1 or 2)
function roll(x, list, head, col, t0, t, px, py, cols = 1, size = 40, dly = 0.2, tc = '#fff') {
  if (t < t0) return;
  const rows = Math.ceil(list.length / cols), CW = cols === 1 ? 540 : 400, w = cols * CW + 40, h = 96 + rows * (size + 14);
  x.save(); x.translate(px, py); const s = back(clamp((t - t0) / 0.2)); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.beginPath(); x.roundRect(-w / 2, 0, w, h, 34); x.fillStyle = 'rgba(20,16,31,.92)'; x.fill(); x.lineWidth = 9; x.strokeStyle = col; x.stroke();
  x.fillStyle = col; x.font = '700 48px P'; x.fillText(head, 0, 46);
  list.forEach((n, i) => { const a = back(clamp((t - t0 - 0.15 - i * dly) / 0.2)); if (a <= 0) return; const c = i % cols, r = Math.floor(i / cols); x.save(); x.translate((c - (cols - 1) / 2) * CW, 100 + r * (size + 14) + size / 2); x.scale(a, a); x.fillStyle = tc; x.font = `700 ${size}px P`; x.fillText(n, 0, 0, CW - 30); x.restore(); });
  x.restore(); x.textBaseline = 'alphabetic';
}
function step(x, n, s1, s2, k, py = 430) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, py); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-470, -175, 940, 350, 50); x.fill(); x.lineWidth = 13; x.strokeStyle = '#ffd21f'; x.stroke();
  ell(x, -325, 0, 108, 108, '#ffd21f', INK, 12);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = INK; x.font = '700 140px P'; x.fillText(String(n), -325, 10);
  x.fillStyle = '#fff'; x.font = '700 88px P'; x.fillText(s1, 120, s2 ? -55 : 4, 610);
  if (s2) { x.fillStyle = '#4ff0e0'; x.fillText(s2, 120, 62, 610); }
  x.restore(); x.textBaseline = 'alphabetic';
}
function commentBox(x, typed, k, t, py = 800) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, py); x.scale(sc, sc);
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-440, -110, 880, 220, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  ell(x, -330, 0, 62, 62, '#7b5cf0', INK, 8); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 60px P'; x.fillText('?', -330, 4);
  x.textAlign = 'left'; x.fillStyle = typed ? INK : '#9a96a8'; x.font = '700 76px P'; x.fillText(typed || 'Add a comment...', -240, 6, 640);
  if (Math.sin(t * 9) > 0) { const w = Math.min(640, x.measureText(typed).width); x.fillStyle = '#2f6fe0'; x.fillRect(-232 + w, -44, 8, 88); }
  x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}
function plane(x, px, py, s, rot) {
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s);
  path(x, [[-150, 10], [160, -90], [30, 120], [-10, 40]], '#ffffff', INK, 12); path(x, [[-10, 40], [160, -90], [-30, 90]], '#cfe2ff', INK, 9);
  x.restore();
}
function score(x, px, py, k, t) { // a row of 1 to 10 rating bubbles
  if (k <= 0) return; for (let i = 0; i < 10; i++) { const u = clamp(k * 1.6 - i * 0.08), s = back(u); x.save(); x.translate(px + (i - 4.5) * 98, py + Math.sin(t * 6 + i) * 6); x.scale(s, s); ell(x, 0, 0, 44, 44, ['#ff6b6b', '#ff9d3a', '#ffd21f', '#8fd070', '#4fd0c0'][Math.floor(i / 2)], INK, 6); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 44px P'; x.fillText(String(i + 1), 0, 3); x.restore(); }
  x.textBaseline = 'alphabetic';
}
const typed = (full, t, t0, dur = 0.6) => full.slice(0, Math.floor(clamp((t - t0) / dur) * full.length));
// purple paint runs down Dave from the cap (k 0..1)
function paintDave(x, m, k, t, o = {}) {
  if (k <= 0) return;
  const p = mvAt(m, 'dave'), hy = 1.56, look = o.look || [0, 0], mx = look[0] * 0.05, md = o.mood || 'neutral', op = md === 'shock' ? 1.2 : 1;
  billboard(x, m.c, [p.x, p.y, p.z], g => {
    const cut = lerp(2.2, -0.02, ease(clamp(k)));
    g.save(); g.beginPath(); g.rect(-1.2, cut, 2.4, 3); g.clip();
    [[[-0.14, 0.62], [-0.2, 0.32], [-0.22, 0.05]], [[0.14, 0.62], [0.2, 0.32], [0.22, 0.05]]].forEach(l => line(g, l, PAINT, 0.1));
    line(g, [[-0.19, 1.07], [-0.5, 0.88], [-0.42, 0.62]], PAINT, 0.1); line(g, [[0.19, 1.07], [0.5, 0.88], [0.42, 0.62]], PAINT, 0.1);
    g.beginPath(); g.moveTo(-0.22, 1.17); g.quadraticCurveTo(0, 1.22, 0.22, 1.17); g.bezierCurveTo(0.33, 1.05, 0.31, 0.75, 0.29, 0.56); g.quadraticCurveTo(0, 0.5, -0.29, 0.56); g.bezierCurveTo(-0.31, 0.75, -0.33, 1.05, -0.22, 1.17); g.closePath();
    g.fillStyle = PAINT; g.fill(); g.lineWidth = 0.03; g.strokeStyle = PAINT_D; g.stroke();
    ell(g, 0, hy, 0.43, 0.415, PAINT, PAINT_D, 0.03);
    g.beginPath(); g.moveTo(-0.4, hy + 0.21); g.bezierCurveTo(-0.35, hy + 0.58, 0.35, hy + 0.58, 0.4, hy + 0.21); g.closePath(); g.fillStyle = PAINT; g.fill(); g.lineWidth = 0.03; g.strokeStyle = PAINT_D; g.stroke();
    ell(g, 0.28, hy + 0.12, 0.05, 0.1, 'rgba(255,255,255,.4)', null, 0, 0.5); ell(g, -0.12, 1.0, 0.04, 0.16, 'rgba(255,255,255,.28)');
    [-1, 1].forEach(s => { ell(g, s * 0.155 + mx, hy + 0.035, 0.093, 0.105 * op, '#fff', INK, 0.024); ell(g, s * 0.155 + mx + look[0] * 0.035, hy + 0.035 + look[1] * 0.03, 0.04, 0.046, INK); });
    if (md === 'shock') ell(g, mx, hy - 0.22, 0.085, 0.11, '#4a0f1c', INK, 0.03);
    else if (md === 'happy' || md === 'laugh') ell(g, mx, hy - 0.2, 0.13, 0.09, '#4a0f1c', INK, 0.03);
    else if (md === 'worried') line(g, [[mx - 0.11, hy - 0.21], [mx - 0.04, hy - 0.17], [mx + 0.03, hy - 0.21], [mx + 0.11, hy - 0.17]], INK, 0.03);
    else line(g, [[mx - 0.08, hy - 0.17], [mx, hy - 0.2], [mx + 0.08, hy - 0.17]], INK, 0.03);
    g.restore();
    if (k < 1.0) for (let i = 0; i < 7; i++) { const dx = -0.38 + i * 0.13, len = 0.12 + rnd(i + 3) * 0.2; line(g, [[dx, cut + 0.02], [dx, cut - len]], PAINT, 0.05); ell(g, dx, cut - len, 0.036, 0.05, PAINT); }
    else for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; ell(g, -0.2 + i * 0.2, 0.55 - u * 0.5, 0.04, 0.06, PAINT); }
  });
}
// the skateboard
function board3(x, m, mark, dx, dz, t, tilt = 0) {
  mvBillboard(x, m, mark, g => {
    g.save(); g.translate(0, 0.1); g.rotate(tilt);
    rbox(g, -0.5, -0.06, 1.0, 0.12, 0.06, '#ffd21f', INK, 0.035); ell(g, -0.3, -0.11, 0.07, 0.07, '#fff', INK, 0.03); ell(g, 0.3, -0.11, 0.07, 0.07, '#fff', INK, 0.03);
    g.restore();
  }, dx, 0, dz);
}

const SH = (name, from, f, o = {}) => ({ from, name, blur: o.blur, capY: o.capY || 1280, draw(t, lt, k) {
  const m = mv(o.plate || name, k);
  return { c: m.c, bg: x => mvPlate(x, m), fg: x => f(x, m, t, lt, k) };
} });

episode({
  title: '5 VS 8\nTHE BUCKET BATTLE',
  titleEnd: 1.9,
  tail: 0.7,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: [['Team Dave', '#ff9d73'], [WI('Team Gio has'), '#b49cff'], ['bucket', '#ffe04d'], ['Unfair', '#ff6b6b'], ['Wheee', '#7ff0e6'], ['Arr I am a pirate', '#ffb86b'], ['Ye be Dave', '#ffb86b'],
    ['Walk the plank', '#ffb86b'], ['Wait wait wait', '#ff6b6b'], ['Haha', '#b49cff'], ['Grape Captain', '#ffb86b'], ['Rate my look', '#cdb4ff'], ['Bigger bucket next', '#cdb4ff']],
  shots: [
    // ===== 1. HOOK: Dave under the bucket, the score board counts up =====
    SH('hook', 0, (x, m, t, lt) => {
      const u = clamp(t / 0.9), nD = Math.round(lerp(0, 5, ease(u)));
      dave(x, m, 'dave', { pose: 'idle', mood: t > at('has 5') + 0.4 ? 'shock' : 'worried', look: [0.12, 0.95], tilt: Math.sin(t * 7) * 0.02 });
      const q = head(m, 'dave', 2.0); sweat(x, q[0] + 120, q[1] - 40, t, 3);
      board(x, t, nD, null, clamp(t / 0.3), 770);
    }),
    SH('gio8', WI('Team Gio has'), (x, m, t, lt) => {
      const u = clamp(lt / 0.8), nG = Math.round(lerp(0, 8, ease(u)));
      gio(x, m, 'gio', { pose: lt > 0.7 ? 'point' : 'hips', mood: 'smug', look: [-0.5, 0.3], bob: hop(t, 1, 0.03) });
      board(x, t, 5, nG, 1, 770);
    }, { capY: 1280 }),
    SH('bucket', WI('The loser'), (x, m, t, lt) => {
      dave(x, m, 'dave', { pose: 'idle', mood: 'shock', look: [0.0, 1.0], tilt: Math.sin(t * 9) * 0.03 });
      const q = head(m, 'dave', 2.0); sweat(x, q[0] + 90, q[1] + 30, t, 3);
      if (t > at('bucket') - 0.05) burst(x, 540, 720, 'BUCKET!', 0.95, clamp((t - at('bucket') + 0.05) / 0.7));
    }),
    SH('smile', WI('Smile Dave'), (x, m, t, lt) => {
      gio(x, m, 'gio', { pose: 'wave', mood: 'laugh', look: [-0.8, 0.2], bob: hop(t, 0, 0.05) });
      dave(x, m, 'dave', { pose: 'idle', mood: 'worried', look: [0.5, 0.4], tilt: Math.sin(t * 20) * 0.02 });
      txt(x, 'SMILE!', 540, 420, 130, '#ffe04d', pop(t, at('Smile Dave')), -0.04);
    }),
    SH('unfair', WI('Unfair'), (x, m, t, lt) => {
      const run = clamp((t - (at(WI('Stop one')) - 0.06 - 0.6)) / 1.0);
      const o = run > 0 ? { pose: 'panic', mood: 'effort', walk: t * 15, flip: true, bob: hop(t, 0, 0.08) } : { pose: 'panic', mood: 'angry', look: [0, 0], tilt: Math.sin(t * 22) * 0.04, bob: hop(t, 0, 0.06) };
      moved(x, m, 'dave', -run * run * 4.4, o);
      txt(x, 'UNFAIR!', 540, 380, 150, '#ff6b6b', pop(t, at('Unfair')), -0.05);
    }, { blur: 0 }),
    // ===== 2. STOP 1: the skatepark, Dave's five soldiers (the domino gag) =====
    SH('stop1', WI('Stop one'), (x, m, t, lt) => {
      for (let i = 0; i < 5; i++) mvActor(x, m, 's' + (i + 1), { style: FANS[i], pose: i % 2 ? 'hips' : 'idle', mood: 'happy', look: [0, 0.1], bob: Math.sin(t * 3 + i) * 0.012 });
      const arrive = clamp(lt / 1.3); moved(x, m, 'dave', lerp(5, 0, ease(arrive)), { pose: 'present', mood: 'smug', walk: arrive < 1 ? t * 11 : undefined, flip: true });
      txt(x, 'STOP 1', 540, 360, 150, '#ffe04d', pop(t, at('Stop one')), -0.04);
    }),
    SH('count', WI('One two three four five'), (x, m, t, lt) => {
      const w0 = WI('One two three four five'); let cur = -1; for (let i = 0; i < 5; i++) if (t >= at(w0 + i) - 0.02) cur = i;
      for (let i = 0; i < 5; i++) {
        const a = at(w0 + i), hp = t > a && t < a + 0.45 ? Math.abs(Math.sin((t - a) / 0.45 * 3.14)) * 0.16 : 0;
        mvActor(x, m, 's' + (i + 1), { style: FANS[i], pose: t > a ? 'wave' : 'hips', mood: 'happy', bob: hp, look: [0, 0.1] });
      }
      dave(x, m, 'dave', { pose: 'point', mood: cur >= 4 ? 'happy' : 'smug', look: [cur >= 0 ? -0.6 + cur * 0.3 : 0, 0.1] });
      for (let i = 0; i <= cur; i++) { const p = mvScreen(m, 's' + (i + 1), 2.3 + (i % 2) * 0.62); card(x, DAVE_T[i], clamp(p[0], 250, 830), p[1], 40, '#ff7a59', '#fff', pop(t, at(w0 + i))); }
    }),
    SH('skater', WI('Wheee'), (x, m, t, lt) => {
      const t0 = at('Wheee'), u = clamp((t - t0 - 0.2) / 1.05), r = lerp(-1.2, -6.5, u); // metres right of the skater mark
      for (let i = 0; i < 5; i++) {
        const rs = rightVec(m, 's' + (i + 1)), pS = mvAt(m, 's' + (i + 1)), pK = mvAt(m, 'skater');
        const rr = (pS.x - pK.x) * rs[0] + (pS.z - pK.z) * rs[1]; // where soldier i stands, to the right of the skater mark; the skater passes from right to left
        fallen(x, m, 's' + (i + 1), r < rr ? clamp((rr - r) / 1.3) : 0, -1, { style: FANS[i], pose: 'idle', mood: 'happy', look: [0.5, 0.1] });
      }
      if (u > 0 && u < 1) { moved(x, m, 'skater', r, { style: 'kid', pose: 'panic', mood: 'laugh', walk: undefined, flip: true, tilt: 0.1 }, 'kid'); board3(x, m, 'skater', rightVec(m, 'skater')[0] * r, rightVec(m, 'skater')[1] * r, t, -0.1); }
      dave(x, m, 'dave', { pose: 'idle', mood: u > 0.3 ? 'shock' : 'happy', look: [0.5, 0.1] });
      txt(x, 'WHEEE!', 540, 420, 160, '#7ff0e6', pop(t, t0), 0.05);
    }),
    SH('army', WI('My army'), (x, m, t, lt) => {
      dave(x, m, 'dave', { pose: 'panic', mood: lt > 0.5 ? 'angry' : 'shock', look: [0, 0], tilt: Math.sin(t * 24) * 0.04, bob: hop(t, 0, 0.05) });
      txt(x, 'MY ARMY!', 540, 400, 150, '#ff6b6b', pop(t, at('My army')), -0.04);
    }, { blur: 3 }),
    // ===== 3. STOP 2: the pirate ship, Gio's eight; Dave sneaks in disguised and is thrown into the water =====
    SH('stop2', WI('Stop two'), (x, m, t, lt) => {
      for (let i = 7; i >= 0; i--) mvActor(x, m, 'g' + (i + 1), { style: GT[i % 4], pose: i % 2 ? 'hips' : 'idle', mood: 'smug', look: [0, 0.1], bob: Math.sin(t * 3 + i) * 0.01 });
      mvActor(x, m, 'cap', { style: 'pirate', pose: 'hips', mood: 'smug', flip: true });
      moved(x, m, 'dave', Math.sin(t * 2) * 0.0, { pose: 'sneak', mood: 'smug', look: [0.8, 0.1], walk: t * 5, noShadow: false }, 'davep');
      roll(x, GIO_T, 'TEAM GIO', '#7b5cf0', at('Stop two') + 0.2, t, 540, 110, 1, 44, 0.08);
      txt(x, 'STOP 2', 540, 760, 130, '#ffe04d', pop(t, at('Stop two')), 0.04);
    }),
    SH('disguise', WI('Arr I am'), (x, m, t, lt) => {
      const wI = at('I am'), wP = at('a pirate'); moved(x, m, 'dave', 0, { pose: t < wI ? 'sneak' : (t < wP ? 'hips' : 'thumb'), mood: t < wI ? 'smug' : (t < wP ? 'angry' : 'laugh'), look: [t < wP ? -0.6 : 0.3, 0.1], bob: hop(t, 0, 0.05), tilt: Math.sin(t * 8) * 0.03 }, 'davep');
      txt(x, 'ARR!', 540, 400, 170, '#ffb86b', pop(t, at('Arr I am')), -0.05);
    }, { blur: 2 }),
    SH('ye', WI('Ye be Dave'), (x, m, t, lt) => {
      mvActor(x, m, 'cap', { style: 'pirate', pose: 'point', mood: 'smug', look: [0, 0.1], flip: true, bob: hop(t, 0, 0.03) });
    }),
    SH('arr', WI('Ye be Dave') + 3, (x, m, t, lt) => {
      const gone = t > at('Walk the plank') - 0.35;
      moved(x, m, 'dave', 0, { pose: 'panic', mood: 'shock', look: [0, 0], tilt: Math.sin(t * 26) * 0.05, bob: hop(t, 0, 0.05) }, gone ? 'dave' : 'davep');
      if (gone) burst(x, 540, 460, 'GASP!', 0.9, clamp((t - at('Walk the plank') + 0.35) / 0.5));
    }, { blur: 0 }),
    SH('plank', WI('Walk the plank'), (x, m, t, lt) => {
      const tw = at('Walk the plank') + 0.25, u = clamp((t - tw) / 0.8);                // Dave flies sideways into the water
      const p = mvAt(m, 'dave'), rv = rightVec(m, 'dave'), R = 1.9;
      mvActor(x, m, 'cap', { style: 'pirate', pose: 'point', mood: 'laugh', flip: true, bob: hop(t, 0, 0.04) });
      if (u < 1) actor(x, m.c, p.x + rv[0] * R * u, p.z + rv[1] * R * u, { style: 'dave', pose: 'fly', mood: 'shock', rot: -u * 7.0, noShadow: u > 0.05 }, p.y + Math.sin(u * 3.1416) * 1.3 - u * u * 1.6);
      else { const L = proj(m.c, [p.x + rv[0] * R, p.y - 1.5, p.z + rv[1] * R]), k = clamp((t - tw - 0.8) / 0.9); splash(x, L[0], L[1], k, '#9fe6ff'); burst(x, clamp(L[0] - 80, 260, 800), L[1] - 330, 'SPLASH!', 1.0, clamp((t - tw - 0.8) / 0.7)); }
    }),
    // ===== 4. STOP 3: the plaza, the bucket =====
    SH('stop3', WI('Stop three'), (x, m, t, lt) => {
      const arrive = clamp(lt / 1.5);
      gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [-0.8, 0.1], bob: hop(t, 0, 0.01) });
      moved(x, m, 'dave', lerp(-5, 0, ease(arrive)), { pose: 'idle', mood: 'worried', walk: arrive < 1 ? t * 9 : undefined, look: [0.6, 0] });
      const q = head(m, 'dave', 2.0); sweat(x, q[0], q[1] + 30, t, 3, '#9fe6ff');
      txt(x, 'STOP 3', 540, 420, 150, '#ffe04d', pop(t, at('Stop three')), -0.04);
    }),
    SH('three', WI('Three Two One'), (x, m, t, lt) => {
      const b3 = WI('Three Two One'), n = t < at(b3 + 1) - 0.05 ? '3' : (t < at(b3 + 2) - 0.05 ? '2' : '1'), t0 = at(b3 + (n === '3' ? 0 : n === '2' ? 1 : 2));
      dave(x, m, 'dave', { pose: 'idle', mood: n === '1' ? 'shock' : 'worried', look: [0.0, 0.95], tilt: Math.sin(t * 12) * 0.03 });
      gio(x, m, 'gio', { pose: 'point', mood: 'laugh', look: [-0.4, 0.3], bob: hop(t, 2, 0.05) });
      txt(x, n, 540, 540, 330, n === '1' ? '#ff6b6b' : '#ffe04d', pop(t, t0, 0.14), 0);
    }),
    SH('wait', WI('Wait wait wait'), (x, m, t, lt) => {
      const w0 = WI('Wait wait wait'), tp = at(w0 + 2) + 0.05, hit = t > tp;
      const o = { pose: 'panic', mood: hit ? 'shock' : 'effort', walk: hit ? undefined : t * 15, bob: hop(t, 0, 0.06), flip: Math.sin(t * 5) > 0 };
      if (!hit) moved(x, m, 'dave', Math.sin(t * 5) * 1.1, o); else dave(x, m, 'dave', { pose: 'panic', mood: 'shock', look: [0, 0.9], tilt: Math.sin(t * 24) * 0.04 });
      paintDave(x, m, clamp((t - tp - 0.05) / 0.4), t, { mood: 'shock', look: [0, 0.4] });
      gio(x, m, 'gio', { pose: 'wave', mood: 'laugh', look: [-0.8, 0.2], bob: hop(t, 1, 0.07) });
      [0, 1].forEach(i => txt(x, 'WAIT!', [300, 780][i], [380, 560][i], 120, '#ff6b6b', pop(t, at(w0 + i)) * (hit ? 0 : 1), [-0.08, 0.07][i]));
      if (hit) { const q = head(m, 'dave', 1.8); splash(x, q[0], q[1], clamp((t - tp) / 0.9), '#8a45ff'); burst(x, 540, 540, 'SPLASH!', 1.0, clamp((t - tp) / 0.6)); }
    }, { blur: 0 }),
    SH('wins', WI('Haha'), (x, m, t, lt) => {
      for (let i = 0; i < 8; i++) { const r = Math.floor(i / 4), q = i % 4; moved(x, m, 'tg', (q - 1.5) * 1.1 + (r % 2) * 0.55, { pose: 'panic', mood: 'laugh', bob: hop(t, i, 0.13) }, GT[i % 4], r * 1.2); }
      gio(x, m, 'gio', { pose: 'panic', mood: 'laugh', bob: hop(t, 5, 0.15) });
      dave(x, m, 'dave', { pose: 'idle', mood: 'shock', look: [0.2, 0.4] }); paintDave(x, m, 1, t, { mood: 'shock', look: [0.2, 0.4] });
      txt(x, 'TEAM GIO WINS!', 540, 420, 110, '#b49cff', pop(t, at('Haha')), 0.03); sparkle(x, 280, 760, 30, t); sparkle(x, 800, 700, 34, t + 0.7);
    }),
    SH('grape', WI('Grape Captain'), (x, m, t, lt) => {
      const arrive = clamp(lt / 0.5);
      dave(x, m, 'dave', { pose: 'idle', mood: 'shock', look: [0.5, 0.2] }); paintDave(x, m, 1, t, { mood: 'shock', look: [0.5, 0.2] });
      moved(x, m, 'pirate', lerp(3, 0, ease(arrive)), { pose: 'point', mood: 'laugh', flip: true, walk: arrive < 1 ? t * 12 : undefined, bob: hop(t, 0, 0.05) }, 'pirate');
      txt(x, 'GRAPE CAPTAIN', 540, 400, 120, '#ffb86b', pop(t, at('Grape Captain')), -0.03);
    }),
    SH('rate', WI('Rate my look'), (x, m, t, lt) => {
      dave(x, m, 'dave', { pose: lt < 1.0 ? 'present' : 'hips', mood: 'smug', look: [0, 0.1], tilt: Math.sin(t * 3) * 0.05 }); paintDave(x, m, 1, t, { mood: 'smug', look: [0, 0.1] });
      sparkle(x, 760, 760, 28, t);
      card(x, 'RATE DAVE 1 TO 10', 540, 250, 78, '#ffffff', INK, pop(t, at('Rate my look') + 0.05)); score(x, 540, 385, clamp((t - at('One to ten') + 0.1) / 1.2), t);
    }),
    SH('verdict', WI('One to ten') + 3, (x, m, t, lt) => {
      gio(x, m, 'gio', { pose: 'thumb', mood: 'smug', look: [-0.3, 0.1], bob: hop(t, 0, 0.03) });
      moved(x, m, 'dave', -2.2, { pose: 'idle', mood: 'worried', look: [0.6, 0] }); paintDave(x, m, 1, t, { mood: 'worried', look: [0.6, 0] });
      txt(x, '3 / 10', 540, 400, 220, '#ff6b6b', pop(t, at(WI('One to ten') + 3)), 0.05);
    }),
    // ===== 5. the asks (basketball court) =====
    SH('ask1', WI('Subscribe'), (x, m, t, lt) => {
      dim(x, 0.18);
      dave(x, m, 'dave', { pose: 'point', mood: 'happy', look: [0.6, 0], bob: hop(t, 0, 0.03) }); gio(x, m, 'gio', { pose: 'wave', mood: 'happy', look: [-0.6, 0], bob: hop(t, 1, 0.03) });
      step(x, 1, 'SUBSCRIBE', '', pop(t, at('Subscribe')), 290); subscribe(x, clamp((t - at('Subscribe') - 0.15) / 0.9, 0.01, 1), 540, 520); subCounter(x, lt - 0.4, SUB_N, 690, 'DAVE');
    }, { blur: 5 }),
    SH('ask2', WI('Type your team'), (x, m, t, lt) => {
      dim(x, 0.18);
      const w = at('Type your team'), full = t < w + 1.8 ? 'TEAM DAVE' : 'TEAM GIO', n = t < w + 1.8 ? clamp((t - w - 0.5) / 0.6) : clamp((t - w - 1.85) / 0.5);
      dave(x, m, 'dave', { pose: 'thumb', mood: 'laugh', look: [0.6, 0], bob: hop(t, 0, 0.03) }); gio(x, m, 'gio', { pose: 'point', mood: 'smug', look: [-0.6, 0], bob: hop(t, 1, 0.03) });
      step(x, 2, 'TYPE YOUR TEAM', 'ON YOUTUBE', pop(t, w), 330); commentBox(x, full.slice(0, Math.floor(n * full.length)), pop(t, w + 0.2), t, 700);
    }, { blur: 5 }),
    SH('ask3', WI('Send this'), (x, m, t, lt) => {
      dim(x, 0.18);
      const u = clamp((t - at('Send this') - 0.1) / 1.0);
      dave(x, m, 'dave', { pose: 'wave', mood: u > 0.9 ? 'shock' : 'happy', bob: hop(t, 0, 0.03) }); gio(x, m, 'gio', { pose: 'wave', mood: 'laugh', bob: hop(t, 1, 0.03) });
      step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('Send this')), 330); plane(x, lerp(260, 840, ease(u)), lerp(760, 680, u) - Math.sin(u * 3.1416) * 160, 0.75, -0.25 + u * 0.6);
    }, { blur: 5 }),
    // ===== 6. next time + the loop (a bigger bucket, Dave looks up: this is where the video begins) =====
    SH('next', WI('Bigger bucket'), (x, m, t, lt) => {
      dave(x, m, 'dave', { pose: 'idle', mood: 'worried', look: [0.3, 0.95], tilt: Math.sin(t * 6) * 0.02 }); gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [-0.5, 0.6] });
      card(x, 'NEXT: A BIGGER BUCKET', 540, 420, 74, '#ff6b6b', '#fff', pop(t, at('Bigger bucket') + 0.05));
    }),
    { from: WI('Bigger bucket') + 2, name: 'loop', capY: 1280, draw(t, lt, k) {
      const tt = t - DUR, m = mv('loop', 0);
      return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dave(x, m, 'dave', { pose: 'idle', mood: 'worried', look: [0.12, 0.95], tilt: Math.sin(tt * 7) * 0.02 }); const q = head(m, 'dave', 2.0); sweat(x, q[0] + 120, q[1] - 40, tt, 3); board(x, 0, 0, null, 1, 770); } };
    } },
  ],
  sfx: () => [
    ['pop', 0.2], ['ding', at('has 5') + 0.3], ['ding', at('Team Gio has') + 0.7], ['creak', at('The loser') + 0.2], ['bonk', at('Unfair') + 0.2],
    ['whoosh', at('Stop one')], ['whoosh', at('Wheee')], ['bonk', at('Wheee') + 0.5], ['bonk', at('Wheee') + 0.8],
    ['whoosh', at('Stop two')], ['ooh', at('Ye be Dave')], ['splash', at('Walk the plank') + 1.05],
    ['whoosh', at('Stop three')], ['pop', at('Three Two One')], ['splash', at(WI('Wait wait wait') + 2) + 0.1],
    ['ding', at('One to ten') + 0.6], ['click', at('Subscribe') + 0.7], ['whoosh', at('Send this') + 0.2],
  ],
});
