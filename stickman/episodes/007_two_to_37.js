// Episode 007: FROM 2 TO 37 SUBSCRIBERS (19 December 2026). Series "Dave becomes a YouTuber" (owner yes, 18 Dec), part 1.
// Real numbers of this channel: 2 subscribers on 13 Dec, 37 on 19 Dec (Windsor subscriber_count); more than half of the first
// Shorts were swiped away at once (YouTube Studio, 28 days to 12 Dec: 55.8%). Made in Maravista: the jetty (hook, ask, loop),
// the beach (swipe gag) and the cafe (type one word, answer comments). New this time: a live subscriber counter, a crowd of
// viewers swiping away across the beach, reply bubbles that pop around Dave, a push-in on the ask (006 had a static ask).
// Voices: narrator Liam, Dave George, Gio (one dialogue track).

STYLES.fan1 = { shirt: '#35c27a', shade: '#259a5f', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.fan2 = { shirt: '#f2c230', shade: '#c79a14', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.fan3 = { shirt: '#4aa3ff', shade: '#2f7fd8', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.kid = { shirt: '#ff8fb8', shade: '#d96a95', hat: 'helmet', hatCol: '#ffd34d' };
const FANS = ['fan1', 'fan2', 'fan3', 'kid'];
const START = 2, NOW = 37; // real numbers, read from Windsor on 19 December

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

// the subscriber counter: shows START, then runs up to NOW on the words "Now he has 37"
function counter(x, t, py = 800, scale = 1) {
  const t0 = at('Now he') + 0.1, u = clamp((t - t0) / 1.0), n = u <= 0 ? START : Math.round(lerp(START, NOW, ease(u)));
  const pulse = u > 0 && u < 1 ? 1 + 0.05 * Math.sin(u * 40) : (u >= 1 ? 1 + 0.12 * Math.max(0, 1 - (t - t0 - 1.0) * 5) : 1);
  x.save(); x.translate(540, py); x.scale(scale * pulse, scale * pulse); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.beginPath(); x.roundRect(-320, -150, 640, 300, 50); x.fillStyle = '#14101f'; x.fill(); x.lineWidth = 14; x.strokeStyle = u >= 1 ? '#7dff9a' : '#ffd34d'; x.stroke();
  x.fillStyle = '#c9c2e8'; x.font = '700 50px P'; x.fillText('SUBSCRIBERS', 0, -92);
  x.fillStyle = u >= 1 ? '#7dff9a' : (u > 0 ? '#ffe04d' : '#ff6b6b'); x.font = '700 190px P'; x.fillText(String(n), 0, 28);
  x.restore(); x.textBaseline = 'alphabetic';
}
const BAL = ['#ff4d6d', '#ffd23f', '#4cc9f0', '#7bd88f', '#b388ff'];
function balloons(x, t0, t) {
  const k = t - t0; if (k < 0) return;
  BAL.forEach((c, i) => {
    const u = clamp(k / 1.6), bx = 540 + (i - 2) * 118 + Math.sin(t * 3 + i) * 16, by = lerp(1150, 420 + (i % 2) * 70, ease(u));
    line(x, [[540 + (i - 2) * 26, 1180], [bx, by + 92]], '#fff', 5);
    ell(x, bx, by, 62, 78, c, INK, 8); ell(x, bx - 20, by - 26, 14, 20, 'rgba(255,255,255,.55)', 'rgba(0,0,0,0)', 0);
  });
}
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
// a reply bubble that pops up at (px,py) at time t0, with a reply and a heart
function bubble(x, t, t0, px, py, s, col) {
  const k = pop(t, t0, 0.22); if (k <= 0) return;
  x.save(); x.translate(px, py - Math.min(1, (t - t0) / 0.6) * 24); const sc = back(k); x.scale(sc, sc);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-190, -70, 380, 140, 44); x.fill(); x.lineWidth = 10; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.moveTo(-40, 66); x.lineTo(-72, 118); x.lineTo(14, 70); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.stroke();
  x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 62px P'; x.fillText(s, 0, 6, 340);
  x.restore(); x.textBaseline = 'alphabetic';
}

episode({
  title: '2 TO 37\nSUBSCRIBERS',
  titleEnd: 2.6,
  tail: 0.55,
  maxWords: 2,
  maxChars: 14,
  text: 'Six days ago, Dave had 2 subscribers. Now he has 37. Did you buy them? No! I tried that. Balloons don\'t subscribe. Secret one. More than half of people swipe away in 2 seconds. So Dave starts with the punchline. Secret two. Ask for one tiny word. Type TEAM DAVE. Real people do it. Secret three. Answer every comment. Dave does. So who\'s next? You. One: subscribe. Two: comment your own number. Three: send this to one friend.',
  colors: [['Did you buy them', '#cdb4ff'], ['No I tried that Balloons dont subscribe', '#7ff0e6'], ['So whos next', '#cdb4ff'], ['next You', '#7ff0e6']],
  shots: [
    // ----- 1. hook: the counter on the jetty -----
    { from: 0, name: 'hook', draw(t, lt, k) { const m = mv('hook', k); const up = t > at('Now he') + 0.1; return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dave(x, m, 'dave', { pose: up ? 'panic' : 'idle', mood: up ? 'happy' : 'worried', look: [0, 0.1], bob: up ? Math.abs(Math.sin(t * 8)) * 0.07 : 0 }); counter(x, t, 815, 0.85); if (up && t < at('Now he') + 1.7) sparkle(x, 760, 640, 34, t); } }; } },
    { from: 'Did you', name: 'duo', draw(t, lt, k) { const m = mv('duo', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [1, 0], tilt: -0.04 }); dave(x, m, 'dave', { pose: 'present', mood: t > at('No I') ? 'shock' : 'happy', look: [-1, 0] }); txt(x, 'DID YOU BUY THEM?', 540, 380, 96, '#cdb4ff', pop(t, at('Did you')), -0.04); } }; } },
    { from: 'No I tried', name: 'balloons', blur: 4, draw(t, lt, k) { const m = mv('balloons', k); const bt = at('Balloons'); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dave(x, m, 'dave', { pose: 'present', mood: t > bt + 1.0 ? 'worried' : 'angry', look: [0, 0.2], noShadow: true }); balloons(x, bt - 0.3, t); if (t > at('dont subscribe')) { burst(x, 540, 560, 'POP', 1.1, clamp((t - at('dont subscribe')) / 0.5)); txt(x, 'BALLOONS DON\'T SUBSCRIBE', 540, 330, 84, '#ffe04d', pop(t, at('dont subscribe')), 0.03); } } }; } },
    // ----- 2. secret one: more than half swipe away (the beach) -----
    { from: 'Secret one', name: 'swipe', draw(t, lt, k) { const m = mv('swipe', k); const rv = rightVec(m, 'dave'), t0 = at('More than half') - 0.2; return { c: m.c, bg: x => mvPlate(x, m), fg: x => {
      for (let i = 0; i < 12; i++) { const r = -7 - i * 0.85 + Math.max(0, t - t0) * 9.5, dz = ((i * 5) % 7 - 3) * 0.42, a = 1.6 + (i % 3) * 0.7; mvActor(x, m, 'dave', { style: FANS[i % 4], pose: 'panic', mood: 'worried', walk: t * 14 + i, flip: false, noShadow: false }, rv[0] * r, rv[1] * r + dz); }
      dave(x, m, 'dave', { pose: 'present', mood: 'worried', look: [1, 0] });
      card(x, 'SECRET 1', 540, 330, 100, '#ffd21f', INK, pop(t, at('Secret one')), -0.03);
      if (t > at('swipe away')) txt(x, 'SWIPED AWAY!', 540, 520, 110, '#ff5c5c', pop(t, at('swipe away')), 0.04); } }; } },
    { from: 'So Dave starts', name: 'punch', blur: 5, draw(t, lt, k) { const m = mv('punch', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dave(x, m, 'dave', { pose: 'present', mood: 'smug', look: [0, 0.1], noShadow: true, tilt: Math.sin(t * 4) * 0.03 }); txt(x, 'PUNCHLINE FIRST', 540, 340, 110, '#ffe04d', pop(t, at('So Dave starts')), -0.04); } }; } },
    // ----- 3. secret two: one tiny word (the cafe) -----
    { from: 'Secret two', name: 'typeit', draw(t, lt, k) { const m = mv('typeit', k); const full = 'TEAM DAVE', n = Math.floor(clamp((t - at('Type TEAM DAVE') - 0.2) / 0.8) * full.length); return { c: m.c, bg: x => mvPlate(x, m), fg: x => {
      dave(x, m, 'dave', { pose: 'hips', mood: 'smug' }); gio(x, m, 'gio', { pose: 'wave', mood: 'happy', look: [-1, 0] });
      card(x, 'SECRET 2', 540, 330, 100, '#ffd21f', INK, pop(t, at('Secret two')), 0.03);
      commentBox(x, t > at('Type TEAM DAVE') ? full.slice(0, n) : '', pop(t, at('Ask for')), t, 1000); } }; } },
    { from: 'Real people', name: 'real', draw(t, lt, k) { const m = mv('real', k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => {
      [['f3', 'fan3', 2], ['f1', 'fan1', 0], ['f2', 'fan2', 1]].forEach(([mk, st, i]) => { mvActor(x, m, mk, { style: st, pose: ['wave', 'thumb', 'panic'][i], mood: 'happy', bob: Math.abs(Math.sin(t * 7 + i)) * 0.1 }); const p = mvScreen(m, mk, [2.5, 3.0, 2.5][i]); card(x, 'TEAM DAVE', clamp(p[0], 230, 850), p[1], 36, '#ff7a59', '#fff', pop(t, at('Real people') + 0.1 + i * 0.3)); });
      dave(x, m, 'dave', { pose: 'thumb', mood: 'laugh' }); } }; } },
    // ----- 4. secret three: answer every comment -----
    { from: 'Secret three', name: 'answer', draw(t, lt, k) { const m = mv('answer', k); const t0 = at('Answer every'); return { c: m.c, bg: x => mvPlate(x, m), fg: x => {
      dave(x, m, 'dave', { pose: 'present', mood: t > at('Dave does') ? 'laugh' : 'smug', look: [Math.sin(t * 2), 0.1], bob: Math.abs(Math.sin(t * 6)) * 0.03 });
      card(x, 'SECRET 3', 540, 330, 100, '#ffd21f', INK, pop(t, at('Secret three')), -0.03);
      bubble(x, t, t0 + 0.0, 300, 700, 'THANKS!', '#e8263f'); bubble(x, t, t0 + 0.35, 760, 600, 'GOOD ONE!', '#2f6fe0'); bubble(x, t, t0 + 0.75, 340, 960, 'LOL TEAM DAVE', '#1f9d63'); bubble(x, t, t0 + 1.1, 770, 900, 'SAME!', '#7b5cf0'); } }; } },
    // ----- 5. who's next? you. -----
    { from: 'So whos next', name: 'next', draw(t, lt, k) { const m = mv('next', k); const y = t > at('next You') - 0.05; return { c: m.c, bg: x => mvPlate(x, m), fg: x => {
      gio(x, m, 'gio', { pose: 'present', mood: y ? 'shock' : 'worried', look: y ? [1, 0] : [0, 0.2] }); dave(x, m, 'dave', { pose: y ? 'point' : 'hips', mood: 'smug', look: [0, 0] });
      if (y) txt(x, 'YOU.', 540, 470, 190, '#ffe04d', pop(t, at('next You')), 0.05); } }; } },
    // ----- 6. the ask: 1 subscribe, 2 comment your number, 3 send it to one friend -----
    { from: 'One subscribe', name: 'step1', blur: 7, draw(t, lt, k) { const m = mv('steps', 0); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dim(x, 0.25); dave(x, m, 'dave', { pose: 'point', mood: 'happy', noShadow: true }); step(x, 1, 'SUBSCRIBE', '', pop(t, at('One subscribe'))); subscribe(x, clamp((t - at('One subscribe') - 0.15) / 1.0, 0.01, 1), 540, 750); } }; } },
    { from: 'Two comment', name: 'step2', blur: 7, draw(t, lt, k) { const m = mv('steps', 0); const full = 'I HAVE 5', n = Math.floor(clamp((t - at('your own') - 0.1) / 0.7) * full.length); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dim(x, 0.25); dave(x, m, 'dave', { pose: 'thumb', mood: 'laugh', noShadow: true }); step(x, 2, 'COMMENT', 'YOUR NUMBER', pop(t, at('Two comment'))); commentBox(x, full.slice(0, n), pop(t, at('your own') - 0.2), t); } }; } },
    { from: 'Three send', name: 'step3', blur: 7, draw(t, lt, k) { const m = mv('steps', 0); const u = clamp((t - at('send this') - 0.1) / 0.9); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dim(x, 0.25); dave(x, m, 'dave', { pose: 'wave', mood: u > 0.9 ? 'shock' : 'happy', noShadow: true }); step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('Three send'))); plane(x, lerp(330, 830, ease(u)), lerp(1000, 940, u) - Math.sin(u * 3.1416) * 260, 0.75, -0.25 + u * 0.6); } }; } },
    // ----- 7. back to the jetty with the counter at 2 (the loop) -----
    { from: 'friend', name: 'loop', draw(t, lt, k) { const tt = t - DUR; const m = mv('loop', 0); return { c: m.c, bg: x => mvPlate(x, m), fg: x => { dave(x, m, 'dave', { pose: 'idle', mood: 'worried', look: [0, 0.1] }); counter(x, tt, 815, 0.85); } }; } },
  ],
  sfx: () => [
    ['pop', 0.3], ['ding', at('Now he') + 0.15], ['ding', at('Now he') + 0.45], ['ding', at('Now he') + 0.75], ['whoosh', at('Did you')], ['bonk', at('No I tried')], ['pop', at('dont subscribe') + 0.05],
    ['whoosh', at('Secret one')], ['ooh', at('More than half')], ['whoosh', at('So Dave starts')], ['bonk', at('So Dave starts') + 0.4],
    ['whoosh', at('Secret two')], ['click', at('Type TEAM DAVE') + 0.25], ['ding', at('Type TEAM DAVE') + 1.0], ['pop', at('Real people') + 0.1], ['pop', at('Real people') + 0.4], ['pop', at('Real people') + 0.7],
    ['whoosh', at('Secret three')], ['pop', at('Answer every')], ['pop', at('Answer every') + 0.35], ['pop', at('Answer every') + 0.75], ['pop', at('Answer every') + 1.1],
    ['whoosh', at('So whos next')], ['bonk', at('next You')], ['click', at('One subscribe') + 0.7], ['ding', at('your own') + 0.9], ['whoosh', at('send this') + 0.2], ['ooh', at('friend')],
  ],
});
