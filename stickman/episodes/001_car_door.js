// Episode 001: the car door (hidden controls). Voice: Liam. See README.md.
// The published video has the "Click the left stick" sentence cut out: sources disagree on that control.
episode({
  // title: big words for the first 3 seconds (the thumbnail). Added after episode 001 was published.
  title: 'CAR DOOR\nvs COP',
  text: 'This man opened his car door and flattened a cop! Dave thought a door was just for getting in. His buddy laughed: "Nice door, Dave!" But you see, in GTA 6, press square while driving, and that door swings out like a hammer! Car stuck? Click the left stick and push it! In a hurry? Tap triangle twice and bail with the engine running! Dave did exactly that. And his buddy drove off in his car! Like and subscribe, before your buddy takes yours!',
  drop: 'And his buddy',
  shots: [
  { from: 0, name: 'hook', blur: 2, draw(t, lt, k) {
    const hit = at('flattened') + 0.05, tau = t - hit;
    const cx = tau < 0 ? 1.35 + tau * 0.95 : 1.35 + 1.5 * (1 - Math.exp(-tau * 1.2));
    const sh = tau > 0 && tau < 0.3 ? Math.sin(tau * 90) * 22 * (1 - tau / 0.3) : 0;
    const c = cam({ x: lerp(0.75, 1.45, ease(k)), y: 1.35, z: lerp(-3.4, -2.4, ease(k)), f: 1650, cy: 1010, sx: sh, sy: sh * 0.6 });
    return { c, bg: x => street(x, c), fg: x => {
      const door = clamp((t - (hit - 0.3)) / 0.22);
      const tip = car(x, c, { x: cx, z: 5.3, spin: -cx * 3, door: back(door), driver: { mood: tau < 0 ? 'happy' : 'shock', look: [1, 0] } });
      if (tau < 0) actor(x, c, 1.95, 3.45, { style: 'cop', pose: 'stop', mood: t > hit - 0.35 ? 'shock' : 'neutral', look: [-1, 0] });
      else { const land = easeOut(tau / 0.85);
        const px = 1.95 + land * 0.5, py = Math.sin(clamp(tau / 0.85) * Math.PI) * 1.0 - 0.55 * clamp((tau - 0.5) / 0.35), pz = 3.45 - land * 0.45; shadow(x, c, px, pz, 0.45); actor(x, c, px, pz, { style: 'cop', pose: 'fly', mood: 'dizzy', rot: -land * Math.PI * 1.5, noShadow: true }, py);
        const hd = proj(c, [px, py + 1.9, pz]); dizzyStars(x, hd[0], hd[1], 95, t); }
      if (tau < 0 && t > 0.4) speedLines(x, 0.35, t);
      burst(x, clamp(tip[0] - 40, 270, 790), tip[1] - 390, 'BONK!', 1.0, tau / 1.1);
    } };
  } },
  { from: 'Dave thought', name: 'proud', blur: 5, draw(t, lt, k) {
    const c = cam({ x: -0.15, y: 1.35, z: lerp(-0.9, -0.1, ease(k)), f: 1500, cy: 1000, yaw: lerp(-0.03, 0.03, k) });
    return { c, bg: x => street(x, c), fg: x => {
      car(x, c, { x: -1.0, z: 5.4, door: 1 });
      const sw = ease((t - at('was')) / 0.4);
      actor(x, c, 0.12, 2.5, { pose: 'present', arms: mix(POSES.present, [[-0.55, 1.05, -0.86, 1.34], [0.5, 1.0, 0.28, 1.28]], sw), mood: 'happy', look: t > at('just') ? [0, 0] : [-1, 0], tilt: Math.sin(lt * 3) * 0.05, bob: Math.abs(Math.sin(lt * 5)) * 0.025 });
    } };
  } },
  { from: 'His buddy', name: 'mock', blur: 6, draw(t, lt, k) {
    const c = cam({ x: lerp(-0.1, 0.12, k), y: 1.45, z: -0.7, f: 1500, cy: 1000 });
    return { c, bg: x => street(x, c), fg: x => {
      car(x, c, { x: -1.6, z: 6.4, door: 1 });
      actor(x, c, -0.72, 3.9, { mood: t > at('Nice') ? 'angry' : 'worried', pose: 'hips', look: [1, -0.3] });
      const lf = Math.abs(Math.sin(lt * 13)) * 0.05;
      actor(x, c, 0.32, 1.9, { style: 'buddy', pose: 'belly', mood: 'laugh', tilt: 0.1 + Math.sin(lt * 13) * 0.05, bob: lf, noShadow: true });
    } };
  } },
  { from: 'But you see', name: 'smug', blur: 5, draw(t, lt, k) {
    const vx = 3.2 * lt;
    const c = cam({ x: vx + lerp(0.55, 0.15, ease(k)), y: 1.55, z: lerp(1.0, 1.9, ease(k)), f: 1500, cy: 1000 });
    return { c, bg: x => street(x, c), fg: x => {
      car(x, c, { x: vx + 0.2, z: 5.0, spin: -vx * 3, shake: Math.sin(t * 40) * 0.006, driver: { mood: 'smug', look: [0, 0], shades: (t - at('you see')) / 0.35, tilt: -0.06 } });
      speedLines(x, 0.25, t);
    } };
  } },
  { from: 'press square', name: 'square', blur: 0, draw(t, lt, k) {
    const press = ease((t - at('square')) / 0.12);
    return { c: cam({}), bg: x => pad(x, { k, btn: 'sq', press, rip: t * 1.6 }), fg: () => {} };
  } },
  { from: 'and that door', name: 'hammer', blur: 2, draw(t, lt, k) {
    const hit = at('hammer'), tau = t - hit;
    const cx = tau < 0 ? tau * 0.85 : 1.8 * (1 - Math.exp(-tau * 0.9));
    const sh = tau > 0 && tau < 0.35 ? Math.sin(tau * 80) * 30 * (1 - tau / 0.35) : 0;
    const c = cam({ x: lerp(-0.2, 0.9, ease(k)), y: 0.95, z: -2.6, pitch: 0.07, f: 1600, cy: 1080, sx: sh, sy: sh * 0.5 });
    return { c, bg: x => street(x, c), fg: x => {
      const door = back(clamp((t - at('swings')) / 0.25));
      const tip = car(x, c, { x: cx, z: 5.2, spin: -cx * 3, door, driver: { mood: tau > 0 ? 'happy' : 'smug', look: [1, -0.4], shades: 1 } });
      const bx = tau < 0 ? 0.75 - tau * 2.4 : 0.75 + tau * 0.9, pz = 3.35;
      if (tau < 0) { scooter(x, c, bx + 0.1, pz, {}); billboard(x, c, [bx + 0.3, 0.28, pz - 0.05], g => { line(g, [[-0.05, 0.62], [-0.45, 0.66], [-0.52, 0.12]], INK, 0.085); ell(g, -0.58, 0.12, 0.13, 0.07, INK); guy(g, { style: 'biker', sit: true, pose: 'wheel', flip: true, mood: t > hit - 0.4 ? 'shock' : 'neutral' }); }); }
      else { scooter(x, c, bx, pz, { rot: -tau * 5, y: Math.max(0, tau * 2.4 - tau * tau * 4) }); const py = Math.max(0.0, 0.3 + tau * 2.8 - tau * tau * 3.0); billboard(x, c, [bx + tau * 0.3, py, pz - 0.4], g => guy(g, { style: 'biker', pose: 'fly', mood: 'dizzy', rot: -tau * 8 })); }
      if (tau < 0) speedLines(x, 0.3, t);
      burst(x, clamp(tip[0] - 120, 270, 760), tip[1] - 480, 'WHAM!', 1.05, tau / 1.0);
    } };
  } },
  { from: 'Car stuck', name: 'stuck', blur: 4, draw(t, lt, k) {
    const c = cam({ x: lerp(0.3, 0.0, k), y: 1.5, z: lerp(-0.1, 0.5, easeOut(k)), f: 1500, cy: 1020 });
    return { c, bg: x => swamp(x, c), fg: x => {
      const tip = car(x, c, { x: 0, z: 5.0, y: -0.24, spin: t * 25, shake: Math.sin(t * 60) * 0.02, driver: { mood: 'worried', look: [Math.sin(t * 9), -0.5], pose: 'panic' } });
      [-1.38, 1.38].forEach(u => { const p = proj(c, [u, 0.1, 4.0]); splash(x, p[0], p[1], (t * 2.4 + u) % 1, '#5a3a21'); });
    } };
  } },
  { from: 'Click the', name: 'l3', blur: 0, draw(t, lt, k) {
    const press = ease((t - at('the left')) / 0.12);
    return { c: cam({}), bg: x => pad(x, { k, btn: 'ls', press, rip: t * 1.6 }), fg: () => {} };
  } },
  { from: 'and push', name: 'push', blur: 3, draw(t, lt, k) {
    const pop = at('it', 1), tau = t - pop;
    const cx = tau < 0 ? 0.55 + Math.sin(t * 14) * 0.09 : 0.55 + tau * tau * 9 + tau * 1.5;
    const sh = tau > 0 && tau < 0.25 ? Math.sin(tau * 80) * 20 : 0;
    const c = cam({ x: -1.0, y: 1.3, z: lerp(-1.1, -0.7, k), f: 1500, cy: 1000, sx: sh });
    return { c, bg: x => swamp(x, c), fg: x => {
      car(x, c, { x: cx, z: 4.3, y: tau < 0 ? -0.22 : -0.22 + clamp(tau * 1.4) * 0.22, spin: -t * 20, driver: null });
      const dx = -1.95;
      if (tau < 0.05) actor(x, c, dx + Math.sin(t * 14) * 0.05, 3.75, { pose: 'push', mood: 'effort', lean: 0.16, tilt: -0.14, bob: Math.sin(t * 28) * 0.012 });
      else { const f = easeOut((tau - 0.05) / 0.28); actor(x, c, dx + f * 0.25, 3.7, { pose: 'panic', mood: 'shock', rot: -f * 1.45, noShadow: true }, -f * 0.55);
        const p = proj(c, [dx + 1.3, 0.1, 3.6]); splash(x, p[0], p[1], (tau - 0.3) / 0.6, '#5a3a21'); }
      burst(x, 760, 700, 'POP!', 0.8, tau / 0.8);
    } };
  } },
  { from: 'In a hurry', name: 'cops', blur: 4, draw(t, lt, k) {
    const vx = 4 * lt;
    const c = cam({ x: vx + 0.0, y: 1.55, z: lerp(0.2, 1.0, ease(k)), f: 1500, cy: 1000, yaw: -0.02 });
    return { c, bg: x => street(x, c), fg: x => {
      car(x, c, { x: vx - 2.0 + lt * 0.8, z: 8.4, barAt: -0.95, col: '#f4f4fa', dark: '#23233a', stripe: '#23233a', spin: -vx * 3, lights: t, driver: { style: 'cop', mood: 'angry', look: [1, 0] } });
      car(x, c, { x: vx + 0.55, z: 5.0, spin: -vx * 3, shake: Math.sin(t * 40) * 0.01, driver: { mood: 'worried', look: [-1, 0], tilt: 0.08 } });
      const on = Math.floor(t * 8) % 2; x.fillStyle = on ? 'rgba(255,30,60,.16)' : 'rgba(40,110,255,.18)'; x.fillRect(0, 0, W, H);
    } };
  } },
  { from: 'Tap triangle', name: 'triangle', blur: 0, draw(t, lt, k) {
    const a = t - at('triangle'), b = t - at('twice');
    const tap = v => v < 0 ? 0 : v < 0.09 ? v / 0.09 : v < 0.2 ? 1 - (v - 0.09) / 0.11 : 0;
    const press = b >= 0 ? clamp(b / 0.09) : tap(a);
    return { c: cam({}), bg: x => pad(x, { k, btn: 'tri', press, rip: t * 2, label: b >= 0 ? 'x2' : (a >= 0 ? 'x1' : '') }), fg: () => {} };
  } },
  { from: 'and bail', name: 'bail', blur: 2, draw(t, lt, k) {
    const jump = at('bail') - 0.1, tau = t - jump;
    const c = cam({ x: lerp(-0.9, 0.2, ease(k)), y: 1.5, z: -2.2, f: 1500, cy: 1000 });
    const cx = -1.2 + lt * 1.7;
    return { c, bg: x => street(x, c), fg: x => {
      car(x, c, { x: cx, z: 5.4, spin: -cx * 3, shake: Math.sin(t * 50) * 0.018, door: back(clamp((t - jump + 0.15) / 0.2)), driver: tau < 0 ? { mood: 'effort' } : null });
      puffs(x, c, cx - 2.3, 0.45, 4.6, t);
      if (tau >= 0) { const f = clamp(tau / 0.7); const px = -1.2 + jump * 0 + f * 0.6 - 0.2, pz = lerp(4.2, 2.8, f), py = Math.sin(f * Math.PI) * 1.5;
        actor(x, c, px, pz, { pose: f < 1 ? 'fly' : 'hips', mood: f < 1 ? 'effort' : 'smug', rot: f < 1 ? -f * Math.PI * 2 : 0 }, py);
        if (f >= 1) { const p = proj(c, [px, 0, pz]); splash(x, p[0], p[1], (tau - 0.7) / 0.4, '#e9d5cf'); } }
    } };
  } },
  { from: 'Dave did', name: 'exactly', blur: 6, draw(t, lt, k) {
    const c = cam({ x: lerp(0.1, -0.05, k), y: 1.45, z: lerp(-0.6, -0.2, ease(k)), f: 1500, cy: 1000 });
    return { c, bg: x => street(x, c), fg: x => {
      car(x, c, { x: 1.35, z: 5.6, door: 1, shake: Math.sin(t * 50) * 0.018 });
      puffs(x, c, -0.95, 0.45, 4.8, t);
      actor(x, c, lerp(2.3, 1.15, ease(k)), 4.2, { style: 'buddy', pose: 'sneak', mood: 'smug', look: [-1, 0], walk: lt * 9, crouch: 0.1 });
      actor(x, c, -0.33, 2.15, { pose: 'thumb', mood: t > at('exactly') ? 'smug' : 'happy', shades: 1, noShadow: true, tilt: Math.sin(lt * 4) * 0.04 });
      const p = proj(c, [0.45, 1.5, 2.15]); x.save(); x.translate(p[0], p[1]); star(x, 0, 0, 34 + Math.sin(t * 12) * 12, '#fff6b0', INK, 5, t * 2, 4); x.restore();
    } };
  } },
  { from: 'And his buddy', name: 'twist', blur: 3, draw(t, lt, k) {
    const go = at('buddy drove') - 0.3, tau = Math.max(0, t - go);
    const cx = 0.3 + tau * tau * 0.7 + tau * 0.5;
    const end = t - at('Like and') + 0.08;
    const z = end > 0 ? easeOut(end / 0.35) : 0;
    const c = cam({ noBoost: true, x: lerp(0.0, -0.45, z), y: 1.5, z: lerp(-1.4, -0.55, ease(k * 0.5)) + z * 0.5, f: 1560, cy: 1030 });
    return { c, bg: x => street(x, c), fg: x => {
      car(x, c, { x: cx, z: 6.0, spin: -cx * 3, driver: { style: 'buddy', mood: 'laugh', pose: 'wave', look: [-1, 0], bob: Math.abs(Math.sin(t * 8)) * 0.03 } });
      if (t > go) puffs(x, c, cx - 2.4, 0.4, 5.2, t * 1.6);
      const shocked = t > go + 0.15;
      actor(x, c, -0.62, 2.0, { mood: shocked ? 'shock' : 'happy', pose: shocked ? 'panic' : 'idle', look: shocked ? [end > 0 ? 0 : 1, 0] : [0, 0], noShadow: true, bob: shocked && end < 0 ? Math.sin(t * 30) * 0.012 : 0 });
      if (end > 0) subscribe(x, t > at('subscribe') ? 0.6 + t - at('subscribe') : Math.min(end, 0.5), 520, 520);
    } };
  } },
  ],
  sfx: () => [
    ['engine', 0, at('flattened')], ['whoosh', at('flattened') - 0.25], ['bonk', at('flattened') + 0.05], ['slide', at('was')], ['pop', at('Nice')],
    ['ding', at('you see') + 0.3], ['click', at('square')], ['whoosh', at('swings')], ['bonk', at('hammer')], ['crash', at('hammer') + 0.3],
    ['mud', at('Car stuck'), at('Click') - 0.1], ['click', at('the left')], ['strain', at('and push'), at('it', 1)], ['pop', at('it', 1)], ['splat', at('it', 1) + 0.33],
    ['siren', at('In a hurry'), at('Tap') - 0.06], ['click', at('triangle')], ['click', at('twice')], ['whoosh', at('bail') - 0.1], ['thud', at('bail') + 0.6],
    ['engine', at('bail'), at('And his buddy')], ['ding', at('exactly')], ['rev', at('buddy drove') - 0.3], ['horn', at('in his car')],
    ['pop', at('Like and')], ['click', at('subscribe') + 0.05], ['ding', at('subscribe') + 0.1],
  ],
});
