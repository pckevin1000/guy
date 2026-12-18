// Episode 005: SUB WAR, the RESULT (owner, 18 December 2026: "upload ... the result of the subscriber war").
// Every number and name here is REAL, read from YouTube (Windsor) on 18 December 2026:
//   Team Dave: 3 commenters (@jasonwible645, @CherrylynSaguid, @LaraEyekonnnnnic); Team Gio: 0; channel subscribers: 22.
// Nobody gets a line put in their mouth: the handles are only name tags. New world: city3d (never used in an episode before).
// Voices: narrator, Dave, Gio (one dialogue track). The last frame runs straight back into the first.

STYLES.teamD = { shirt: '#ff7a59', shade: '#e2553b', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.fan1 = { shirt: '#35c27a', shade: '#259a5f', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.fan2 = { shirt: '#f2c230', shade: '#c79a14', hat: 'helmet', hatCol: '#16b8b0' };
STYLES.fan3 = { shirt: '#4aa3ff', shade: '#2f7fd8', hat: 'helmet', hatCol: '#16b8b0' };
const HANDLES = ['@jasonwible645', '@CherrylynSaguid', '@LaraEyekonnnnnic']; // Team Dave commenters, read from YouTube 18 Dec
const SOLDIER = ['fan1', 'fan2', 'fan3'];
const SUBSCRIBERS = 22;

// ---------- helpers ----------
const view = (o = {}) => cam(Object.assign({ x: 0, y: 1.7, z: 0.3, pitch: -0.03, f: 1100, cy: 1040 }, o));
const WORLD = () => view();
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
const tag = (x, c, px, pz, h, s, bg, k = 1, size = 40) => { const p = proj(c, [px, h, pz]); card(x, s, clamp(p[0], 250, 830), p[1], size, bg, '#fff', k); };

// a tumbleweed that rolls through the empty avenue; a pure function of t so the loop closes
function weed(x, c, t, z = 4.9, period = 8.4) {
  const u = (((t * 0.9) % 1) + 1) % 1, px = -4.2 + u * 8.4;
  billboard(x, c, [px, 0.32 + Math.abs(Math.sin(u * 22)) * 0.26, z], g => { g.rotate(-u * 38); for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 0.22 + rnd(i) * 0.1; g.beginPath(); g.arc(Math.cos(a) * 0.05, Math.sin(a) * 0.05, r, a, a + 3.6); g.strokeStyle = i % 2 ? '#8a6a3a' : '#c49a54'; g.lineWidth = 0.028; g.stroke(); } });
}
// Dave and his three real soldiers (returns the soldiers so name tags can follow them)
function armyFull(x, c, t, t0, o = {}) {
  const z = o.z || 5.6, s = o.s || 1, ox = o.ox || 0;
  const rows = [{ px: ox - 1.45 * s, pz: z + 0.5, i: 0 }, { px: ox, pz: z + 1.35, i: 1 }, { px: ox + 1.45 * s, pz: z + 0.5, i: 2 }];
  rows.sort((a, b) => b.pz - a.pz).forEach(({ px, pz, i }) => {
    const k = o.stagger ? clamp((t - t0 - i * 0.12) / 0.22) : 1; if (k <= 0) return;
    actor(x, c, px, pz, { style: SOLDIER[i], pose: ['wave', 'thumb', 'panic'][i], mood: 'happy', bob: Math.abs(Math.sin(t * 7 + i * 1.3)) * 0.1 }, o.stagger ? (1 - back(k)) * -1.2 : 0);
  });
  dave(x, c, ox + (o.daveX === undefined ? 0 : o.daveX), o.daveZ || z - 0.2, { mood: o.mood || 'laugh', pose: o.pose || 'wave', bob: Math.abs(Math.sin(t * 8)) * 0.1 });
  return rows;
}

// the first and the last picture: Gio alone in the big empty avenue, Dave's tiny army far away, cheering
function finale(t, k) {
  const c = view({ z: 0.3 + 0.3 * ease(k), x: lerp(0.15, 0.3, ease(k)), sx: Math.sin(t * 31) * 3, sy: Math.cos(t * 27) * 3 });
  return {
    c, bg: x => city3d(x, c, t), fg: x => {
      // Dave's army, far away, jumping for joy
      [[-3.1, 11.0, 'fan1'], [-0.9, 12.4, 'fan2'], [0.9, 11.0, 'fan3']].forEach(([px, pz, st], i) => actor(x, c, px, pz, { style: st, pose: 'wave', mood: 'happy', bob: Math.abs(Math.sin(t * 7 + i)) * 0.14 }));
      dave(x, c, -1.9, 9.6, { mood: 'laugh', pose: 'panic', bob: Math.abs(Math.sin(t * 8)) * 0.14 });
      weed(x, c, t, 6.3);
      gio(x, c, 1.25, 4.3, { pose: 'present', mood: 'worried', look: [-0.6, 0.2], tilt: Math.sin(t * 5) * 0.03 });
      card(x, 'DAVE 3  :  GIO 0', 540, 790, 76, '#14101f', '#ffd34d', 1, 0);
    }
  };
}

// ---------- the recruiting cards (same look as part 2) ----------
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
function commentBox(x, typed, k, t, hint) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, 800); x.scale(sc, sc);
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-440, -110, 880, 220, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  ell(x, -330, 0, 62, 62, '#ff7a59', INK, 8); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 60px P'; x.fillText('?', -330, 4);
  x.textAlign = 'left'; x.fillStyle = typed ? INK : '#9a96a8'; x.font = '700 76px P'; const s = typed || hint || 'Add a comment...'; x.fillText(s, -240, 6, 640);
  if (Math.sin(t * 9) > 0) { const w = Math.min(640, x.measureText(typed).width); x.fillStyle = '#2f6fe0'; x.fillRect(-232 + w, -44, 8, 88); }
  x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}
function plane(x, px, py, s, rot) {
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s);
  path(x, [[-150, 10], [160, -90], [30, 120], [-10, 40]], '#ffffff', INK, 12); path(x, [[-10, 40], [160, -90], [-30, 90]], '#cfe2ff', INK, 9);
  x.restore();
}
// the sign-up sheet: only real names, the other places are open
function sheet(x, k) {
  if (k < 0) return;
  [[60, '#ff7a59', 'TEAM DAVE', [...HANDLES, 'you?']], [550, '#7b5cf0', 'TEAM GIO', ['you?', 'you?', 'you?', 'you?']]].forEach(([px, col, head, list], side) => {
    const a = back(clamp((k - side * 0.12) / 0.22)); if (a <= 0) return;
    x.save(); x.translate(px + 235, 500); x.scale(a, a);
    x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-235, -250, 470, 500, 36); x.fill(); x.lineWidth = 11; x.strokeStyle = col; x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.font = '700 56px P'; x.fillText(head, 0, -190);
    list.forEach((n, i) => { x.fillStyle = n === 'you?' ? '#77728c' : '#7dff9a'; x.font = '700 46px P'; x.fillText(`${i + 1}. ${n}`, 0, -100 + i * 76, 430); });
    x.fillStyle = '#c9c2e8'; x.font = '700 36px P'; x.fillText('... up to 20', 0, 204);
    x.restore(); x.textBaseline = 'alphabetic';
  });
}
// the goal: 100,000 and Dave's tiny sliver of it
function goalBar(x, k) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, 760); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-450, -190, 900, 380, 46); x.fill(); x.lineWidth = 12; x.strokeStyle = '#ffd34d'; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#c9c2e8'; x.font = '700 50px P'; x.fillText('THE GOAL', 0, -125);
  x.fillStyle = '#ffd34d'; x.font = '700 150px P'; x.fillText('100,000', 0, -10, 820);
  x.fillStyle = '#3a3456'; x.beginPath(); x.roundRect(-380, 85, 760, 50, 25); x.fill();
  x.fillStyle = '#7dff9a'; x.beginPath(); x.roundRect(-380, 85, Math.max(14, 760 * SUBSCRIBERS / 100000), 50, 25); x.fill();
  x.fillStyle = '#7dff9a'; x.font = '700 44px P'; x.fillText(`Dave: ${SUBSCRIBERS}`, -160, 170);
  x.restore(); x.textBaseline = 'alphabetic';
}

episode({
  title: 'SUB WAR\nRESULT',
  titleEnd: 2.6,
  tail: 0.55,
  maxWords: 2,
  maxChars: 14,
  text: 'The subscriber war is over. Final score. Team Dave, 3 soldiers. Team Gio, zero. Zero? Wait. Where is everybody? Not one person typed Team Gio under the videos. 3 real soldiers and 22 subscribers. I\'m winning! The goal is a hundred thousand. Oh no. A war needs 2 armies, Dave. Next battle, December 23. The first 20 of each team fight. One: subscribe. Two: type TEAM DAVE or TEAM GIO under this video. Three: send it to one friend. Hello? Anybody?',
  colors: [['Zero Wait Where is everybody', '#cdb4ff'], ['3 real soldiers and 22 subscribers I\'m winning', '#7ff0e6'], ['Oh no', '#7ff0e6'], ['A war needs 2 armies Dave', '#cdb4ff'], ['Hello Anybody', '#cdb4ff']],
  shots: [
    // ----- 1. the hook: the war is over, Dave's army cheers, Gio stands alone -----
    { from: 0, name: 'alone', draw(t, lt, k) { return finale(t, k); } },
    // ----- 2. the score -----
    { from: 'Final score', name: 'board', blur: 1, draw(t, lt, k) { const c = view({ x: lerp(-0.4, 0.1, ease(k)), y: 1.55, z: lerp(0.7, 2.4, ease(k)), pitch: -0.02, sx: jolt(t, at('Team Dave'), 24, 0.5) }); return { c, bg: x => city3d(x, c, t), fg: x => { armyFull(x, c, t, at('Team Dave') - 0.2, { stagger: true, z: 5.4 }); txt(x, 'FINAL SCORE', 540, 300, 96, '#fff', pop(t, at('Final score')), -0.04); card(x, 'TEAM DAVE:  3', 540, 470, 100, '#ff7a59', '#fff', pop(t, at('Team Dave') + 0.05), 0.03); } }; } },
    { from: 'Team Gio', name: 'gioZero', blur: 5, draw(t, lt, k) { const c = closeCam(0.1, 4.6, { dist: 3.0 - 0.3 * ease(k), y: 1.4, cy: 960 }); return { c, bg: blurBg((x, w) => city3d(x, w, t)), fg: x => { gio(x, c, 0, 4.6, { mood: 'smug', pose: 'hips', noShadow: true }); card(x, 'TEAM GIO:  0', 540, 430, 100, '#7b5cf0', '#fff', pop(t, at('zero') - 0.15), -0.03); } }; } },
    // ----- 3. Gio looks around -----
    { from: 'Zero Wait', name: 'zero', blur: 6, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 1.9 - 0.3 * ease(k), y: 1.55, cy: 930 }); c.sx = Math.sin(t * 40) * 5 * (1 - k); return { c, bg: blurBg((x, w) => city3d(x, w, t)), fg: x => { gio(x, c, 0, 4.6, { mood: 'shock', pose: 'panic', look: [0, 0], noShadow: true }); txt(x, 'ZERO?!', 540, 330, 150, '#ff5c5c', pop(t, at('Zero Wait'))); } }; } },
    { from: 'Where is', name: 'where', blur: 1, draw(t, lt, k) { const e = ease(k); const c = view({ y: lerp(2.2, 5.6, e), z: lerp(0.4, -3.0, e), pitch: lerp(-0.12, -0.34, e) }); return { c, bg: x => city3d(x, c, t), fg: x => { gio(x, c, 0, 4.4, { mood: 'worried', pose: 'present', look: [Math.sin(t * 2.2) * 1, 0.3], tilt: Math.sin(t * 4) * 0.05 }); weed(x, c, t + 0.3, 5.8); txt(x, 'WHERE IS', 540, 330, 100, '#fff', pop(t, at('Where is')), -0.03); txt(x, 'EVERYBODY?', 540, 450, 110, '#ffe04d', pop(t, at('everybody') - 0.1), 0.03); } }; } },
    // ----- 4. the empty comment box -----
    { from: 'Not one', name: 'empty', blur: 8, draw(t, lt, k) { const c = view({ z: lerp(0.3, 0.9, ease(k)) }); return { c, bg: x => city3d(x, c, t), fg: x => { dim(x, 0.5 * ease(k * 3)); gio(x, c, 1.0, 4.6, { mood: 'worried', pose: 'idle', look: [-1, 0.2], tilt: 0.1, noShadow: true }); weed(x, c, t * 1.4, 3.6); commentBox(x, '', pop(t, at('Not one')), t, 'TEAM GIO'); txt(x, 'NOBODY TYPED IT', 540, 560, 84, '#ff5c5c', pop(t, at('typed')), -0.04); } }; } },
    // ----- 5. Dave's real soldiers -----
    { from: '3 real', name: 'soldiers', blur: 1, draw(t, lt, k) { const e = ease(k); const c = view({ x: lerp(-1.2, 1.2, e), y: 1.5, z: lerp(0.9, 1.9, e), yaw: lerp(0.16, -0.16, e), pitch: -0.02 }); return { c, bg: x => city3d(x, c, t), fg: x => { const rows = armyFull(x, c, t, 0, { z: 5.4, mood: 'happy', pose: 'thumb' }); rows.forEach(({ px, pz, i }) => tag(x, c, px, pz, 2.45, HANDLES[i], '#16b8b0', pop(t, at('3 real') + 0.1 + i * 0.42), 40)); txt(x, '3 REAL SOLDIERS', 540, 250, 84, '#7dff9a', pop(t, at('3 real')), -0.03); } }; } },
    { from: '22', name: 'subs', blur: 4, draw(t, lt, k) { const c = closeCam(0, 4.5, { dist: 2.6 - 0.3 * ease(k), y: 1.45, cy: 940 }); return { c, bg: blurBg((x, w) => city3d(x, w, t)), fg: x => { dave(x, c, -0.15, 4.5, { mood: 'smug', pose: 'hips', noShadow: true }); subCounter(x, t - at('22') + 0.05, SUBSCRIBERS, 520); if (t > at('winning') - 0.05) txt(x, 'I\'M WINNING', 540, 1010, 96, '#ffe04d', pop(t, at('winning') - 0.05), 0.04); } }; } },
    // ----- 6. reality check -----
    { from: 'The goal', name: 'goal', blur: 6, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 3.4 - 0.3 * ease(k), y: 1.4, cy: 1190 }); return { c, bg: blurBg((x, w) => city3d(x, w, t)), fg: x => { dim(x, 0.4); dave(x, c, 0, 4.6, { mood: t > at('thousand') ? 'worried' : 'smug', pose: 'idle', look: [0, 0], noShadow: true }); goalBar(x, pop(t, at('The goal'))); } }; } },
    { from: 'Oh no', name: 'ohNo', blur: 10, draw(t, lt, k) { const c = closeCam(0.05, 4.6, { dist: 1.5 - 0.35 * ease(k), y: 1.75, cy: 920 }); c.sx = Math.sin(t * 50) * 9 * (1 - k * 0.5); return { c, bg: blurBg((x, w) => city3d(x, w, t)), fg: x => { dim(x, 0.3 * ease(k * 2)); dave(x, c, 0, 4.6, { mood: 'shock', pose: 'panic', look: [0, 0], noShadow: true }); burst(x, 330, 560, 'OH NO', 1.1, (t - at('Oh no')) / 1.0); } }; } },
    // ----- 7. Gio's twist -----
    { from: 'A war needs', name: 'twoArmies', blur: 1, draw(t, lt, k) { const e = ease(k); const c = view({ y: lerp(2.6, 3.4, e), z: lerp(-0.6, -1.6, e), pitch: lerp(-0.16, -0.24, e) }); return { c, bg: x => city3d(x, c, t), fg: x => { armyFull(x, c, t, 0, { z: 7.2, s: 0.8, ox: -1.3, mood: 'worried', pose: 'idle' }); gio(x, c, 1.5, 4.3, { mood: 'smug', pose: 'hips', look: [-1, 0] }); weed(x, c, t + 0.7, 5.2); txt(x, 'A WAR NEEDS', 540, 300, 96, '#fff', pop(t, at('A war needs')), -0.03); card(x, '2 ARMIES', 540, 440, 110, '#ffd21f', INK, pop(t, at('armies') - 0.1), 0.03); } }; } },
    // ----- 8. the date and the three steps -----
    { from: 'Next battle', name: 'date', blur: 3, draw(t, lt, k) { const c = view({ y: lerp(2.3, 2.6, ease(k)), z: -0.6, pitch: -0.11 }); return { c, bg: x => city3d(x, c, t), fg: x => { sheet(x, t - at('Next battle')); card(x, 'NEXT BATTLE: DEC 23', 540, 850, 68, '#ff2f55', '#fff', pop(t, at('December') - 0.1), -0.03); } }; } },
    { from: 'The first 20', name: 'first20', blur: 1, draw(t, lt, k) { const e = ease(k); const c = view({ y: 1.6, z: lerp(0.0, 1.1, e), pitch: -0.03 }); return { c, bg: x => city3d(x, c, t), fg: x => { dave(x, c, -0.95, 4.4, { mood: 'angry', pose: 'hips', look: [1, 0] }); gio(x, c, 0.95, 4.4, { mood: 'smug', pose: 'hips', look: [-1, 0], flip: true }); card(x, 'FIRST 20 PER TEAM', 540, 330, 72, '#ffd21f', INK, pop(t, at('first 20') - 0.05), -0.03); card(x, 'THEY FIGHT: DEC 23', 540, 480, 66, '#ff2f55', '#fff', pop(t, at('fight') - 0.1), 0.03); } }; } },
    { from: 'One subscribe', name: 'step1', blur: 6, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 3.2, y: 1.4, cy: 1150 }); return { c, bg: blurBg((x, w) => city3d(x, w, t)), fg: x => { dave(x, c, -0.1, 4.6, { mood: 'happy', pose: 'point', noShadow: true }); step(x, 1, 'SUBSCRIBE', '', pop(t, at('One subscribe'))); subscribe(x, clamp((t - at('One subscribe') - 0.15) / 1.0, 0.01, 1), 540, 750); } }; } },
    { from: 'Two type', name: 'step2', blur: 6, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 3.2, y: 1.4, cy: 1190 }); const full = 'TEAM DAVE', n = Math.floor(clamp((t - at('TEAM DAVE', 2) + 0.05) / 0.7) * full.length); return { c, bg: blurBg((x, w) => city3d(x, w, t)), fg: x => { dave(x, c, 0, 4.6, { mood: 'laugh', pose: 'thumb', noShadow: true }); step(x, 2, 'COMMENT', 'TEAM DAVE', pop(t, at('Two type'))); commentBox(x, full.slice(0, n), pop(t, at('type')), t); } }; } },
    { from: 'or TEAM GIO', name: 'step2b', blur: 6, draw(t, lt, k) { const c = closeCam(0, 4.6, { dist: 3.0, y: 1.4, cy: 1190 }); const full = 'TEAM GIO', n = Math.floor(clamp((t - at('TEAM GIO', 3) + 0.05) / 0.6) * full.length); return { c, bg: blurBg((x, w) => city3d(x, w, t)), fg: x => { gio(x, c, 0, 4.6, { mood: 'smug', pose: 'present', noShadow: true }); step(x, 2, 'COMMENT', 'TEAM GIO', 1); commentBox(x, full.slice(0, n), 1, t); } }; } },
    { from: 'Three send', name: 'step3', blur: 6, draw(t, lt, k) { const c = closeCam(-0.2, 4.6, { dist: 3.2, y: 1.4, cy: 1150 }); const u = clamp((t - at('send') - 0.3) / 0.9); return { c, bg: blurBg((x, w) => city3d(x, w, t)), fg: x => { dave(x, c, -0.68, 4.6, { mood: 'happy', pose: 'wave', noShadow: true }); gio(x, c, 0.62, 5.0, { mood: u > 0.9 ? 'shock' : 'neutral', pose: u > 0.9 ? 'panic' : 'idle' }); step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('Three send'))); plane(x, lerp(330, 830, ease(u)), lerp(1000, 940, u) - Math.sin(u * 3.1416) * 260, 0.75, -0.25 + u * 0.6); } }; } },
    // ----- 9. back to the first picture (the loop) -----
    { from: 'Hello Anybody', name: 'loop', draw(t, lt, k) { const tt = t - DUR; const f = finale(tt, 0); return { c: f.c, bg: f.bg, fg: x => { f.fg(x); txt(x, 'HELLO?', 700, 620 + Math.sin(t * 6) * 8, 120, '#cdb4ff', pop(t, at('Hello Anybody')), 0.07); } }; } },
  ],
  sfx: () => [
    ['horn', 0.1], ['pop', at('Team Dave')], ['ooh', at('Team Gio')], ['bonk', at('Zero Wait')], ['whoosh', at('Where is')], ['thud', at('Not one')],
    ['pop', at('3 real') + 0.1], ['pop', at('3 real') + 0.52], ['pop', at('3 real') + 0.94], ['ding', at('22')], ['slide', at('The goal')], ['bonk', at('Oh no')], ['ooh', at('A war needs')],
    ['slide', at('Next battle')], ['click', at('One subscribe') + 0.7], ['ding', at('TEAM DAVE', 2) + 0.6], ['ding', at('TEAM GIO', 3) + 0.5], ['whoosh', at('send') + 0.3], ['ooh', at('Hello Anybody')],
  ],
});
