// Episode 002: GTA VI at The Game Awards 2026 (8 wins, lost Best Art Direction to the Zelda: Ocarina of Time remake).
// Voice: Liam. See README.md. Sources: dotesports.com, keengamer.com and thepinknews.com, 11 December 2026.
// No logos, award statuettes or game art: the trophy, grandpa and sets are our own drawings.

// ---------- props ----------
function cup(g, o = {}) {
  const gold = g.createLinearGradient(-0.25, 0, 0.25, 0); gold.addColorStop(0, '#c98a12'); gold.addColorStop(0.45, '#ffe066'); gold.addColorStop(1, '#f2b320');
  [-1, 1].forEach(s => { g.beginPath(); g.arc(s * 0.23, 0.45, 0.11, -Math.PI / 2, Math.PI / 2, s < 0); g.strokeStyle = INK; g.lineWidth = 0.085; g.stroke(); g.strokeStyle = '#f2b320'; g.lineWidth = 0.045; g.stroke(); });
  path(g, [[-0.19, 0], [0.19, 0], [0.15, 0.13], [-0.15, 0.13]], '#4a2b4f', INK, 0.028);
  path(g, [[-0.05, 0.13], [0.05, 0.13], [0.035, 0.25], [-0.035, 0.25]], gold, INK, 0.026);
  g.beginPath(); g.moveTo(-0.23, 0.6); g.bezierCurveTo(-0.23, 0.32, -0.1, 0.23, 0, 0.23); g.bezierCurveTo(0.1, 0.23, 0.23, 0.32, 0.23, 0.6); g.closePath(); g.fillStyle = gold; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.032; g.stroke();
  ell(g, 0, 0.6, 0.23, 0.045, '#fff0a0', INK, 0.026);
  star(g, 0, 0.42, 0.085, '#fff7cf', INK, 0.014);
}
const trophy3 = (x, c, px, py, pz, s, rot = 0) => billboard(x, c, [px, py, pz], g => { g.scale(s, s); g.rotate(rot); cup(g); });
// trophy held in the front hand of a character
const holdCup = (s, dx = 0, dy = -0.04) => (g, arms) => { g.save(); g.translate(arms[1][2] + dx, arms[1][3] + dy); g.scale(s, s); cup(g); g.restore(); };
const holdCane = ang => (g, arms) => { g.save(); g.translate(arms[1][2], arms[1][3]); g.rotate(ang); line(g, [[0, -0.12], [0, 0.95]], INK, 0.11); line(g, [[0, -0.12], [0, 0.95]], '#b5793f', 0.06); line(g, [[0, 0.95], [0.02, 1.14], [-0.2, 1.06]], INK, 0.11); line(g, [[0, 0.95], [0.02, 1.14], [-0.2, 1.06]], '#b5793f', 0.06); g.restore(); };

function txt(x, s, px, py, size, col, o = {}) {
  x.save(); x.translate(px, py); if (o.rot) x.rotate(o.rot); const k = o.k === undefined ? 1 : back(o.k); x.scale(k, k);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > 900) x.scale(900 / w, 900 / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore();
}
function pill(x, s, px, py, size, bg, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = Math.min(920, x.measureText(s).width + size * 1.1);
  x.fillStyle = bg; x.beginPath(); x.roundRect(-w / 2, -size * 0.85, w, size * 1.7, size * 0.45); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, size * 0.06, w - size * 0.6); x.restore();
}
function confetti(x, t, n = 70) {
  for (let i = 0; i < n; i++) { const px = rnd(i) * W, py = ((rnd(i + 4) * 1900 + t * (260 + rnd(i + 2) * 320)) % 1900) - 60; x.save(); x.translate(px + Math.sin(t * 3 + i) * 24, py); x.rotate(t * 4 + i); x.fillStyle = ['#ffd21f', '#ff4f86', '#4fe3d8', '#ffffff', '#9b7bff'][i % 5]; x.fillRect(-12, -6, 24, 12); x.restore(); }
}

// ---------- set: awards stage ----------
function stage(x, c, t = 0) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#140a2e'); g.addColorStop(0.55, '#4a1a63'); g.addColorStop(1, '#2a1040');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,230,180,${0.25 + 0.5 * Math.abs(Math.sin(i * 3 + t * 2))})`; x.beginPath(); x.arc(rnd(i) * W, 180 + rnd(i + 1) * 760, 3 + rnd(i + 2) * 5, 0, 7); x.fill(); }
  const flat = (z0, z1, col, y = 0) => poly(x, c, [[c.x - 40, y, z0], [c.x + 40, y, z0], [c.x + 40, y, z1], [c.x - 40, y, z1]], col);
  flat(-20, 9, '#8a4a36');
  for (let i = -18; i < 19; i++) poly(x, c, [[i * 0.9, 0.002, -6], [i * 0.9 + 0.03, 0.002, -6], [i * 0.9 + 0.03, 0.002, 9], [i * 0.9, 0.002, 9]], 'rgba(40,10,10,.35)');
  flat(8.8, 9, '#ffd34d', 0.004);
  [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) poly(x, c, [[s * (3.0 + i * 0.7), 0, 8.7], [s * (3.7 + i * 0.7), 0, 8.7], [s * (3.7 + i * 0.7), 9, 8.7], [s * (3.0 + i * 0.7), 9, 8.7]], i % 2 ? '#9c1f4d' : '#c72f62', INK, 0.03); });
  [[220, -0.28], [860, 0.28]].forEach(([sx, a], i) => { x.save(); x.translate(sx, -60); x.rotate(a + Math.sin(t * 1.3 + i * 2) * 0.09); const gl = x.createLinearGradient(0, 0, 0, 1700); gl.addColorStop(0, 'rgba(255,245,200,.34)'); gl.addColorStop(1, 'rgba(255,245,200,0)'); x.fillStyle = gl; x.beginPath(); x.moveTo(-30, 0); x.lineTo(30, 0); x.lineTo(260, 1700); x.lineTo(-260, 1700); x.fill(); x.restore(); });
}
function pedestal(x, c, px, pz) {
  billboard(x, c, [px, 0, pz], g => { path(g, [[-0.34, 0], [0.34, 0], [0.27, 0.68], [-0.27, 0.68]], '#e9e2f4', INK, 0.04); path(g, [[-0.36, 0.68], [0.36, 0.68], [0.36, 0.8], [-0.36, 0.8]], '#ffd34d', INK, 0.035); });
}
function rocker(x, c, px, pz, rock) {
  billboard(x, c, [px, 0, pz], g => { g.translate(0, 0.1); g.rotate(rock); line(g, [[-0.62, 0.02], [0, -0.14], [0.62, 0.02]], INK, 0.12); line(g, [[-0.62, 0.02], [0, -0.14], [0.62, 0.02]], '#b5793f', 0.07);
    [[-0.36, -0.04, -0.36, 0.55], [0.36, -0.04, 0.36, 0.55]].forEach(l => line(g, [[l[0], l[1]], [l[2], l[3]]], INK, 0.09));
    path(g, [[-0.44, 0.5], [0.44, 0.5], [0.44, 0.62], [-0.44, 0.62]], '#b5793f', INK, 0.035);
    path(g, [[-0.36, 0.62], [0.36, 0.62], [0.3, 1.45], [-0.3, 1.45]], '#8a5a2c', INK, 0.04);
  });
}
function scoreBg(x, t) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#22104d'); g.addColorStop(0.6, '#7a2f8a'); g.addColorStop(1, '#ff8a6b');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(540, 900); x.rotate(t * 0.18); x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 14; i++) { x.rotate(Math.PI * 2 / 14); x.beginPath(); x.moveTo(0, 0); x.lineTo(-130, -1500); x.lineTo(130, -1500); x.fill(); } x.restore();
}
// nine award slots; won = how many are filled (fractional part pops the next one), lost = red cross on the last one
function slots(x, won, lost = 0) {
  for (let i = 0; i < 9; i++) {
    const col = i % 3, row = Math.floor(i / 3), px = 270 + col * 270, py = 620 + row * 250;
    x.fillStyle = 'rgba(20,8,40,.55)'; x.beginPath(); x.roundRect(px - 115, py - 110, 230, 220, 38); x.fill(); x.lineWidth = 8; x.strokeStyle = i === 8 && lost > 0 ? '#ff2f55' : '#ffd34d'; x.stroke();
    if (i < won) { const k = back(clamp(won - i)); x.save(); x.translate(px, py + 85); x.scale(260 * k, -260 * k); cup(x); x.restore(); }
    else if (i === 8 && lost > 0) { const k = back(clamp(lost)); x.save(); x.translate(px, py); x.scale(k, k); line(x, [[-60, -60], [60, 60]], INK, 46); line(x, [[-60, 60], [60, -60]], INK, 46); line(x, [[-60, -60], [60, 60]], '#ff2f55', 28); line(x, [[-60, 60], [60, -60]], '#ff2f55', 28); x.restore(); }
    else txt(x, '?', px, py, 110, '#b9a7e8');
  }
}

episode({
  title: 'GTA 6\nBEATEN?!',
  tail: 0.7,
  text: 'GTA 6 just got beaten by a remake of a 1998 game! So Dave went to steal that trophy. His buddy laughed: "Bro, it\'s ONE trophy!" But you see, at The Game Awards, GTA 6 was up for nine and won eight, including Game of the Year! The only loss? Best Art Direction, to Zelda: Ocarina of Time. Dave didn\'t care. He grabbed it and woke up grandpa! Now the nineties have beaten Dave too! Like and subscribe before grandpa finds you. Robbed, or fair?',
  drop: 'and woke',
  shots: [
  { from: 0, name: 'hook', blur: 3, draw(t, lt, k) {
    const hit = 0.5, tau = t - hit;
    const sh = tau > 0 && tau < 0.35 ? Math.sin(tau * 85) * 30 * (1 - tau / 0.35) : 0;
    const punch = ease((t - at('game') + 0.05) / 0.18);
    const c = cam({ x: lerp(0, 0.05, k), y: 1.4, z: -1.5 + punch * 0.55 - ease(k) * 0.1, f: 1500, cy: 1010, sx: sh, sy: sh * 0.6 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      const sq = tau > 0 ? Math.max(0, 0.16 - tau * 0.5) : 0;
      actor(x, c, 0, 2.6, { pose: tau < 0 ? 'panic' : (t > at('remake') ? 'hips' : 'fly'), mood: tau < 0 ? 'shock' : (t > at('remake') ? (t > at('game') ? 'angry' : 'worried') : 'dizzy'), crouch: sq, look: [0, tau < 0 ? 1 : 0] });
      // the old trophy falls on his head and bounces off to the side
      let px = 0, py = lerp(3.15, 2.0, clamp(t / hit) ** 2), rot = 0;
      if (tau > 0) { px = Math.min(1.05, tau * 1.5); py = Math.max(0, 2.0 + tau * 1.6 - tau * tau * 4.6); rot = -Math.min(tau * 5, Math.PI * 2); }
      trophy3(x, c, px, py, 2.45, 1.25, rot);
      if (tau > 0.02 && t < at('remake') + 0.3) { const p = proj(c, [0, 2.0, 2.6]); dizzyStars(x, p[0], p[1] - 10, 150, t); }
      burst(x, 265, 900, 'BONK!', 1.0, tau / 1.1);
      if (t > at('remake')) pill(x, 'A REMAKE', 330, 745, 82, '#ffffff', '#d11149', clamp((t - at('remake')) / 0.18), -0.07);
      if (t > at('1998')) pill(x, 'OF A 1998 GAME', 540, 1470, 72, '#ffd21f', INK, clamp((t - at('1998')) / 0.18), 0.04);
    } };
  } },
  { from: 'So Dave', name: 'sneak', blur: 4, draw(t, lt, k) {
    const c = cam({ x: lerp(0.35, -0.15, ease(k)), y: 1.35, z: lerp(-1.3, -0.7, k), f: 1500, cy: 1010 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      pedestal(x, c, -0.6, 3.0); trophy3(x, c, -0.6, 0.8, 2.98, 1.25);
      actor(x, c, lerp(1.35, 0.15, ease(lt / 1.7)), 2.7, { pose: 'sneak', mood: 'smug', look: [-1, 0], walk: lt * 10, crouch: 0.16, lean: -0.08, tilt: -0.08 });
      if (t > at('steal')) txt(x, 'SNEAK 100', 700, 640, 80, '#8ff7c6', { k: clamp((t - at('steal')) / 0.2), rot: 0.08 });
    } };
  } },
  { from: 'His buddy', name: 'laugh', blur: 6, draw(t, lt, k) {
    const c = cam({ x: lerp(-0.12, 0.08, k), y: 1.42, z: -0.55, f: 1500, cy: 1000 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      actor(x, c, -0.95, 3.9, { pose: 'sneak', mood: 'worried', look: [1, -0.2] });
      const lf = Math.abs(Math.sin(lt * 14)) * 0.05;
      actor(x, c, 0.22, 2.0, { style: 'buddy', pose: 'belly', mood: 'laugh', tilt: 0.1 + Math.sin(lt * 14) * 0.06, bob: lf, noShadow: true });
      txt(x, 'HA HA!', 760, 640 + Math.sin(lt * 14) * 14, 96, '#ffffff', { k: clamp(lt / 0.2), rot: 0.14 });
    } };
  } },
  { from: 'Bro', name: 'one', blur: 6, draw(t, lt, k) {
    const c = cam({ x: lerp(0.06, -0.04, k), y: 1.45, z: lerp(-0.2, 0.15, ease(k)), f: 1500, cy: 1000 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      actor(x, c, -0.3, 2.35, { style: 'buddy', pose: 'wave', mood: 'happy', look: [0.4, 0], tilt: Math.sin(lt * 5) * 0.06, noShadow: true, hold: holdCup(0.8) });
      if (t > at('ONE')) pill(x, 'JUST ONE?', 540, 640, 100, '#ffffff', INK, clamp((t - at('ONE')) / 0.18), -0.05);
    } };
  } },
  { from: 'But you', name: 'awards', blur: 4, draw(t, lt, k) {
    const c = cam({ x: lerp(0.3, -0.1, ease(k)), y: 1.45, z: lerp(-1.6, -0.9, ease(k)), f: 1500, cy: 1020 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      pedestal(x, c, -1.05, 3.6); trophy3(x, c, -1.05, 0.8, 3.58, 1.1);
      pedestal(x, c, 1.15, 3.9); trophy3(x, c, 1.15, 0.8, 3.88, 1.1);
      actor(x, c, 0.0, 2.6, { style: 'buddy', pose: 'present', mood: 'smug', look: [0, 0], shades: (t - at('you see')) / 0.3, tilt: Math.sin(lt * 4) * 0.05, noShadow: true });
      if (t > at('at The')) pill(x, 'THE GAME AWARDS', 540, 600, 74, '#ffd21f', INK, clamp((t - at('at The')) / 0.2));
      if (t > at('at The')) txt(x, '10 DECEMBER', 540, 730, 60, '#ffffff', { k: clamp((t - at('Awards')) / 0.2) });
    } };
  } },
  { from: 'GTA 6 was', name: 'count', blur: 0, captions: true, draw(t, lt, k) {
    const c = cam({});
    const n = t < at('won') ? 0 : clamp((t - at('won')) / 0.5) * 8;
    return { c, bg: x => scoreBg(x, t), fg: x => {
      slots(x, n);
      txt(x, 'GTA 6', 540, 300, 150, '#ffe04d', { k: clamp(lt / 0.2) });
      if (t > at('nine') && n <= 0) pill(x, '9 NOMINATIONS', 540, 440, 66, '#ffffff', INK, clamp((t - at('nine')) / 0.18));
      if (n > 0) pill(x, Math.max(1, Math.floor(n + 0.001)) + (n < 2 ? ' WIN' : ' WINS'), 540, 440, 72, '#1fbf75', '#ffffff', 1);
    } };
  } },
  { from: 'including', name: 'goty', blur: 3, draw(t, lt, k) {
    const c = cam({ x: 0, y: 1.4, z: lerp(-1.5, -1.0, easeOut(k)), f: 1500, cy: 1010 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      const hop = Math.abs(Math.sin(lt * 9)) * 0.12;
      trophy3(x, c, 0, 2.02 + hop, 2.6, 1.05);
      actor(x, c, 0, 2.62, { pose: 'panic', mood: 'laugh', bob: hop, noShadow: false });
      confetti(x, t);
      if (t > at('Game', 2)) pill(x, 'GAME OF THE YEAR', 540, 420, 76, '#ffd21f', INK, clamp((t - at('Game', 2)) / 0.18), -0.04);
    } };
  } },
  { from: 'The only', name: 'loss', blur: 0, draw(t, lt, k) {
    const lost = t < at('loss') ? 0 : clamp((t - at('loss')) / 0.18);
    return { c: cam({}), bg: x => scoreBg(x, t), fg: x => {
      const sh = t > at('loss') && t < at('loss') + 0.3 ? Math.sin((t - at('loss')) * 90) * 20 : 0;
      x.save(); x.translate(sh, 0); slots(x, 8, lost); x.restore();
      txt(x, 'ONE LOSS', 540, 300, 140, '#ff5c7a', { k: clamp(lt / 0.2) });
      if (t > at('Best')) pill(x, 'BEST ART DIRECTION', 540, 440, 66, '#ffffff', INK, clamp((t - at('Best')) / 0.18));
    } };
  } },
  { from: 'to Zelda', name: 'zelda', blur: 0, draw(t, lt, k) {
    return { c: cam({}), bg: x => scoreBg(x, t), fg: x => {
      txt(x, 'WINNER', 540, 320, 130, '#8ff7c6', { k: clamp(lt / 0.2) });
      // a plain green name card, no game art
      x.save(); x.translate(540, 800); const sc = back(clamp(lt / 0.3)); x.scale(sc, sc); x.rotate(Math.sin(t * 2.4) * 0.025);
      x.fillStyle = '#146b4a'; x.beginPath(); x.roundRect(-400, -320, 800, 640, 60); x.fill(); x.lineWidth = 16; x.strokeStyle = INK; x.stroke(); x.lineWidth = 8; x.strokeStyle = '#ffd34d'; x.beginPath(); x.roundRect(-368, -288, 736, 576, 44); x.stroke();
      x.save(); x.translate(0, -30); x.scale(330, -330); cup(x); x.restore();
      txt(x, 'ZELDA', 0, 45, 130, '#ffffff'); txt(x, 'OCARINA OF TIME', 0, 165, 70, '#ffe9a8');
      x.restore();
      if (t > at('Ocarina')) pill(x, 'THE REMAKE', 540, 1170, 72, '#ffd21f', INK, clamp((t - at('Ocarina')) / 0.18), -0.05);
      confetti(x, t, 34);
    } };
  } },
  { from: "Dave didn't", name: 'care', blur: 6, draw(t, lt, k) {
    const c = cam({ x: 0.03, y: 1.5, z: lerp(0.05, 0.4, ease(k)), f: 1500, cy: 1010 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      actor(x, c, 0, 2.55, { pose: 'hips', mood: 'angry', shades: (t - at('care') + 0.15) / 0.25, tilt: -0.05, noShadow: true });
      if (t > at('care')) txt(x, "DON'T CARE", 540, 520, 100, '#ffffff', { k: clamp((t - at('care')) / 0.18), rot: -0.06 });
    } };
  } },
  { from: 'He grabbed', name: 'grab', blur: 3, draw(t, lt, k) {
    const took = t > at('grabbed') + 0.15, up = t > at('woke');
    const c = cam({ x: lerp(-0.12, 0.14, ease((t - at('woke') + 0.1) / 0.4)), y: 1.3, z: -1.7, f: 1500, cy: 1010 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      rocker(x, c, 0.9, 3.15, up ? 0 : Math.sin(lt * 3) * 0.05);
      actor(x, c, 0.9, 3.05, { style: 'grandpa', sit: true, pose: up ? 'panic' : 'idle', mood: up ? (t > at('grandpa') ? 'angry' : 'shock') : 'sleep', look: [-1, 0], tilt: up ? 0 : 0.16, noShadow: true }, 0.12);
      pedestal(x, c, -0.1, 3.0);
      if (!took) trophy3(x, c, -0.1, 0.8, 2.98, 1.2);
      actor(x, c, -0.8, 2.7, { pose: took ? 'wave' : 'push', mood: took ? (up ? 'shock' : 'smug') : 'effort', look: [1, 0], lean: took ? 0 : 0.14, hold: took ? holdCup(0.85) : null });
      if (!up) for (let i = 0; i < 3; i++) { const q = (lt * 0.9 + i / 3) % 1, p = proj(c, [0.55 + q * 0.3, 2.15 + q * 0.75, 3.0]); txt(x, 'z', p[0], p[1], 60 + q * 45, '#cfe8ff'); }
      else { const p = proj(c, [0.9, 2.55, 3.0]); txt(x, '!', p[0], p[1], 180, '#ff2f55', { k: clamp((t - at('woke')) / 0.18) }); }
    } };
  } },
  { from: 'Now the', name: 'cane', blur: 2, draw(t, lt, k) {
    const hit = at('beaten', 2) + 0.02, tau = t - hit;
    const sh = tau > 0 && tau < 0.35 ? Math.sin(tau * 85) * 32 * (1 - tau / 0.35) : 0;
    const c = cam({ x: lerp(-0.05, -0.15, k), y: 1.35, z: -1.5, f: 1500, cy: 1010, sx: sh, sy: sh * 0.5 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      const f = tau > 0 ? easeOut(tau / 0.7) : 0;
      const dx = -0.5 - f * 0.22, dy = tau > 0 ? Math.sin(clamp(tau / 0.7) * Math.PI) * 0.75 : 0;
      if (tau > 0) shadow(x, c, dx, 2.7, 0.45);
      actor(x, c, dx, 2.7, { pose: tau < 0 ? 'wave' : 'fly', mood: tau < 0 ? 'shock' : 'dizzy', rot: f * 1.25, hold: tau < 0 ? holdCup(0.85) : null, noShadow: tau > 0 }, dy - f * 0.12);
      if (tau > 0) { const q = clamp(tau / 0.8); trophy3(x, c, lerp(-0.1, 0.55, q), Math.max(0.9, 2.3 + q * 1.3 - q * q * 1.9), 2.6, 1.1, -q * Math.PI * 2); const p = proj(c, [dx - 0.5, dy + 1.5, 2.7]); dizzyStars(x, clamp(p[0], 180, 900), p[1], 110, t); }
      const swing = t < hit - 0.22 ? 0.45 : lerp(0.45, -1.35, ease((t - hit + 0.22) / 0.22));
      actor(x, c, lerp(1.15, 0.68, ease(lt / 0.8)), 2.75, { style: 'grandpa', flip: true, pose: 'wave', mood: tau > 0 ? 'smug' : 'angry', look: [1, 0], walk: lt < 0.8 ? lt * 9 : undefined, hold: holdCane(swing) });
      if (t > at('nineties')) pill(x, 'THE 90s', 750, 690, 80, '#ffd21f', INK, clamp((t - at('nineties')) / 0.18), 0.08);
      burst(x, 340, 800, 'WHACK!', 1.05, tau / 1.1);
    } };
  } },
  { from: 'Like and', name: 'ask', blur: 3, draw(t, lt, k) {
    const toss = DUR - 0.55, tau = t - toss;
    const c = cam({ noBoost: true, x: lerp(0.05, -0.05, k), y: 1.4, z: lerp(-2.0, -1.6, ease(k)), f: 1600, cy: 1070 });
    return { c, bg: x => stage(x, c, t), fg: x => {
      // grandpa keeps the trophy, then throws it up so the loop starts with it landing on Dave
      actor(x, c, 0.45, 2.7, { style: 'grandpa', pose: tau > 0 ? 'panic' : 'wave', mood: tau > 0 ? 'happy' : 'smug', shades: (t - at('grandpa', 2)) / 0.3, bob: Math.abs(Math.sin(lt * 5)) * 0.03, look: [0, 0], hold: tau > 0 ? null : holdCup(1.0) });
      if (tau > 0) { const p = clamp(tau / 0.55); trophy3(x, c, lerp(1.1, 0, p), 1.64 + p * 3.2, 2.6, 1.15, p * 2); }
      shadow(x, c, -0.55, 2.4, 0.7);
      actor(x, c, -0.05, 2.4, { pose: 'fly', mood: t > at('Robbed') ? 'worried' : 'dizzy', rot: 1.5, noShadow: true }, -0.62);
      const hd = proj(c, [-1.0, 0.75, 2.4]); dizzyStars(x, hd[0], hd[1], 80, t);
      if (t < at('Robbed')) subscribe(x, t > at('subscribe') ? 0.3 + t - at('subscribe') : Math.min(lt, 0.3), 520, 560);
      else {
        pill(x, 'ROBBED?', 300, 560, 84, '#ff2f55', '#ffffff', clamp((t - at('Robbed')) / 0.18), -0.07);
        if (t > at('fair')) pill(x, 'FAIR?', 775, 560, 84, '#1fbf75', '#ffffff', clamp((t - at('fair')) / 0.18), 0.07);
        if (t > at('fair')) txt(x, 'COMMENT!', 540, 730, 72, '#ffffff', { k: clamp((t - at('fair') - 0.2) / 0.2) });
      }
    } };
  } },
  ],
  sfx: () => [
    ['whoosh', 0.14], ['bonk', 0.5], ['ding', 0.62], ['pop', at('remake')], ['pop', at('1998')], ['slide', at('So Dave') + 0.1], ['click', at('steal')],
    ['whoosh', at('His buddy') - 0.1], ['pop', at('ONE')], ['ding', at('you see') + 0.2], ['pop', at('at The')], ['click', at('nine')],
    ['pop', at('won') + 0.05], ['pop', at('won') + 0.17], ['pop', at('won') + 0.29], ['pop', at('won') + 0.41], ['ding', at('won') + 0.52],
    ['ding', at('Game', 2)], ['pop', at('Game', 2) + 0.1], ['crash', at('loss')], ['click', at('Best')], ['whoosh', at('to Zelda') - 0.1], ['ding', at('Zelda') + 0.1], ['pop', at('Ocarina')],
    ['slide', at('care') - 0.15], ['pop', at('grabbed') + 0.15], ['thud', at('woke')],
    ['whoosh', at('beaten', 2) - 0.2], ['bonk', at('beaten', 2) + 0.02], ['crash', at('beaten', 2) + 0.12], ['splat', at('beaten', 2) + 0.6],
    ['pop', at('Like and')], ['click', at('subscribe') + 0.25], ['ding', at('subscribe') + 0.3], ['pop', at('Robbed')], ['pop', at('fair')], ['whoosh', DUR - 0.55],
  ],
});
