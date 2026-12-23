// Procedural 3D props for the Maravista renderer (owner wish 23 Dec 2026: complete, textured, lit assets instead of flat drawings).
// Loaded into the Maravista page by mv_render.js after window.VCS.ready; everything is built from three.js geometry and canvas
// textures, so there are no external files or other people's models.   window.MVP = { types, mount, tick, unmount }
// A plan shot may carry   props: [{ type:'airliner', opts:{...}, rel:{d,s,dy} | p:[x,y,z], yaw, scale, anim:[{u, ...}] }]
//   rel = metres ahead of / to the right of the shot anchor, dy above the ground there; yaw in radians (0 = nose to -z... see below);
//   anim = keyframes over the shot (u 0..1): numbers for p (offset), yaw, scale and any state key the prop understands.
(function () {
  const V = window.VCS, T = V.THREE;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const srgb = t => { if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace; else if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; return t; };
  const canvasTex = (w, h, draw, rep) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = srgb(new T.CanvasTexture(c)); t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  };
  const M = (color, o) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0.05 }, o || {}));
  const mesh = (geo, mat, parent, shadow) => { const m = new T.Mesh(geo, mat); m.castShadow = shadow !== false; m.receiveShadow = true; if (parent) parent.add(m); return m; };
  const v3 = (x, y, z) => new T.Vector3(x, y, z);

  // ---------- lofted surface: closed loops of points, joined section to section ----------
  function loftGeometry(sections, capEnd, capStart, colorFn) {
    const n = sections[0].length, S = sections.length, pos = [], col = [], idx = [];
    sections.forEach((sec, si) => sec.forEach((p, pi) => { pos.push(p.x, p.y, p.z); if (colorFn) { const c = colorFn(p, si, pi, S, n); col.push(c.r, c.g, c.b); } }));
    for (let s = 0; s < S - 1; s++) for (let i = 0; i < n; i++) {
      const a = s * n + i, b = s * n + (i + 1) % n, c = (s + 1) * n + i, d = (s + 1) * n + (i + 1) % n;
      idx.push(a, b, c, b, d, c);
    }
    const cap = (si, flip) => {
      const c = v3(0, 0, 0); sections[si].forEach(p => c.add(p)); c.multiplyScalar(1 / n);
      const ci = pos.length / 3; pos.push(c.x, c.y, c.z); if (colorFn) col.push(0.45, 0.47, 0.5);
      for (let i = 0; i < n; i++) { const a = si * n + i, b = si * n + (i + 1) % n; if (flip) idx.push(ci, b, a); else idx.push(ci, a, b); }
    };
    if (capEnd) cap(S - 1, false); if (capStart) cap(0, true);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    if (colorFn) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  // airfoil loop (upper surface from the leading edge back, then the lower one forward); x 0 = leading edge, 1 = trailing edge
  const AF = 14;
  function airfoil(thick, camber) {
    const up = [], lo = [];
    for (let i = 0; i <= AF; i++) {
      const t = i / AF, x = (1 - Math.cos(t * Math.PI)) / 2;
      const yt = 5 * thick * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
      const yc = camber * Math.sin(Math.PI * x) * 0.5;
      up.push([x, yc + yt]); if (i > 0 && i < AF) lo.push([x, yc - yt]);
    }
    return up.concat(lo.reverse());
  }

  // ---------- one wing (or a fin: rotated by the caller). side = +1 / -1 for the Z direction ----------
  function makeWing(d, mat, parent) {
    const grp = new T.Group(); parent.add(grp);
    const af = airfoil(1, 0.02), ST = 14;
    const stations = s => {   // s 0..1 along the half span
      const chord = lerp(d.rootChord, d.tipChord, Math.pow(s, 0.9)) * (s < d.kink ? lerp(1.18, 1, s / d.kink) : 1);
      const le = v3(d.rootLE.x - Math.tan(d.sweep * Math.PI / 180) * d.span * s, d.rootLE.y + d.dihedral * Math.pow(s, 1.3), d.side * d.span * s);
      const th = lerp(d.rootThick, d.tipThick, s);
      return { chord, le, th };
    };
    const build = (s0, s1, flex, capEnd) => {
      const secs = [];
      for (let i = 0; i <= ST; i++) {
        const s = lerp(s0, s1, i / ST), st = stations(s), tw = (d.twist || 0) * s * Math.PI / 180;
        const bend = flex * s * s;
        secs.push(af.map(([x, y]) => {
          const px = -(x) * st.chord, py = y * st.th * st.chord;
          return v3(st.le.x + px * Math.cos(tw) - py * Math.sin(tw), st.le.y + py * Math.cos(tw) + px * Math.sin(tw) + bend, st.le.z);
        }));
      }
      return loftGeometry(secs, capEnd, false, (p, si, pi, S, n) => {
        const x = pi / n, up = pi <= AF; const flap = up && pi > AF * 0.62 ? 0.93 : 1;
        const v = (d.col || 0.93) * flap; return { r: v, g: v + 0.005, b: v + 0.01 };
      });
    };
    return { grp, stations, build };
  }

  // ---------- tyre + hub ----------
  function wheel(parent, x, y, z, r, w) {
    const g = new T.Group(); g.position.set(x, y, z); g.userData.r = r; g.userData.y0 = y; parent.add(g);
    const tyre = mesh(new T.CylinderGeometry(r, r, w, 28), M(0x16181b, { roughness: 0.9 }), g); tyre.rotation.x = Math.PI / 2;
    const hub = mesh(new T.CylinderGeometry(r * 0.55, r * 0.55, w * 1.04, 20), M(0xb9c0c8, { metalness: 0.6, roughness: 0.35 }), g, false); hub.rotation.x = Math.PI / 2;
    const cap = mesh(new T.CylinderGeometry(r * 0.2, r * 0.2, w * 1.08, 12), M(0x6b737b, { metalness: 0.5 }), g, false); cap.rotation.x = Math.PI / 2;
    return g;
  }
  function strut(parent, a, b, r, color) {
    const d = b.clone().sub(a), len = d.length(), m = mesh(new T.CylinderGeometry(r, r, len, 12), M(color || 0xb0b6bc, { metalness: 0.55, roughness: 0.4 }), parent);
    m.position.copy(a.clone().add(b).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); return m;
  }

  // ---------- a jet engine pod: nacelle, fan face, spinner, exhaust ----------
  function engine(parent, x, y, z, sc, wood) {
    const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(sc); parent.add(g);
    const pts = []; const N = 30;
    for (let i = 0; i <= N; i++) { const t = i / N; const px = lerp(2.6, -3.4, t); // axis coordinate (front to back)
      let r = t < 0.12 ? lerp(1.18, 1.52, Math.sin(t / 0.12 * Math.PI / 2)) : t < 0.55 ? lerp(1.52, 1.4, (t - 0.12) / 0.43) : lerp(1.4, 0.82, Math.pow((t - 0.55) / 0.45, 1.2));
      pts.push(new T.Vector2(r, px)); }
    const lg = new T.LatheGeometry(pts, 40); lg.rotateZ(-Math.PI / 2);
    mesh(lg, M(wood ? 0x4b4f55 : 0xeef1f4, { roughness: 0.4, metalness: 0.15, side: T.DoubleSide }), g);
    // intake inside (dark) + fan blades texture + spinner
    const inner = mesh(new T.CylinderGeometry(1.16, 1.16, 2.2, 36, 1, true), M(0x1d2024, { roughness: 0.7, side: T.BackSide }), g, false); inner.rotation.z = Math.PI / 2; inner.position.x = 1.55;
    const fanTex = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#2b2f35'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2);
      for (let i = 0; i < 24; i++) { c.rotate(Math.PI * 2 / 24); c.fillStyle = i % 2 ? '#8a929b' : '#b8bfc7'; c.beginPath(); c.moveTo(14, 0); c.lineTo(122, -14); c.lineTo(122, 18); c.closePath(); c.fill(); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1b1e22'; c.beginPath(); c.arc(w / 2, h / 2, 30, 0, 7); c.fill(); });
    const fan = mesh(new T.CircleGeometry(1.15, 40), M(0xffffff, { map: fanTex, roughness: 0.5, metalness: 0.3 }), g, false); fan.rotation.y = Math.PI / 2; fan.position.x = 0.75;
    const sp = mesh(new T.SphereGeometry(0.36, 20, 14), M(0xd9dde2, { metalness: 0.4, roughness: 0.3 }), g, false); sp.scale.set(1.5, 1, 1); sp.position.x = 0.8;
    const ex = mesh(new T.CylinderGeometry(0.42, 0.78, 1.6, 24, 1, true), M(0x30343a, { metalness: 0.5, roughness: 0.5, side: T.DoubleSide }), g, false); ex.rotation.z = Math.PI / 2; ex.position.x = -3.5;
    const cone = mesh(new T.ConeGeometry(0.5, 1.8, 20), M(0x23262b, { metalness: 0.6 }), g, false); cone.rotation.z = Math.PI / 2; cone.position.x = -3.8;
    return g;
  }

  // ---------- a propeller engine pod (flying-boat variant) ----------
  function propEngine(parent, x, y, z, sc) {
    const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(sc); parent.add(g);
    const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new T.Vector2(t < 0.15 ? lerp(0.55, 1.0, Math.sin(t / 0.15 * Math.PI / 2)) : lerp(1.0, 0.5, Math.pow((t - 0.15) / 0.85, 1.4)), lerp(2.4, -3.6, t))); }
    const lg = new T.LatheGeometry(pts, 28); lg.rotateZ(-Math.PI / 2);
    mesh(lg, M(0x5a5f66, { roughness: 0.45, metalness: 0.35 }), g);
    const sp = mesh(new T.ConeGeometry(0.46, 1.1, 20), M(0xd8d2c4, { metalness: 0.4, roughness: 0.35 }), g, false); sp.rotation.z = -Math.PI / 2; sp.position.x = 2.9;
    for (let i = 0; i < 4; i++) { const bl = mesh(new T.BoxGeometry(0.07, 3.5, 0.46), M(0x1c1c1c, { roughness: 0.5 }), g, false); bl.geometry.translate(0, 1.9, 0); bl.rotation.x = i * Math.PI / 2 + 0.3; bl.rotation.y = 0.18; bl.position.x = 2.5; const tip = mesh(new T.BoxGeometry(0.075, 0.5, 0.47), M(0xf0c628, { roughness: 0.5 }), bl, false); tip.position.y = 3.15; }
    return g;
  }

  // ======================================================================================================
  //  AIRLINER  (a generic four-engine jumbo, 70 m: no real airline livery; "GIO" is our own name)
  //  local axes: nose +X, up +Y, right wing -Z ... the model faces +X; use yaw to turn it.
  //  opts: scale, text:'GIO JUMBO', wood:false (spruce-goose variant), engines:4|8, gear:true, flex, snap, tilt
  //  state (animated): flex (metres of wing bend at the tip), snap (0..1, outer wings break off), roll (rad), pitch (rad)
  // ======================================================================================================
  function airliner(o) {
    o = o || {};
    const wood = !!o.wood, root = new T.Group(), body = new T.Group(); root.add(body);
    const L = 70, R = o.wood ? 3.6 : 3.25, GROUND = o.wood ? -R * 0.62 : o.float ? -R * 0.72 : -(R + 3.0);
    root.userData.groundY = GROUND;
    // ---- fuselage ----
    const half = L / 2, N = 160, pts = [];
    const rad = x => {
      if (x > 24) { const t = (x - 24) / 11; return R * Math.pow(Math.max(0, 1 - Math.pow(t, 1.9)), 0.55); }
      if (x < -14) { const s = (-14 - x) / 21; return R * (1 - 0.9 * Math.pow(s, 1.7)); }
      return R;
    };
    for (let i = 0; i <= N; i++) { const x = -half + L * i / N; pts.push(new T.Vector2(Math.max(0.04, rad(x)), x)); }
    const fg = new T.LatheGeometry(pts, 192); fg.rotateZ(-Math.PI / 2);
    const fp = fg.attributes.position, fc = []; const white = new T.Color(wood ? 0xd8b072 : 0xf5f7f9), blue = new T.Color(0x2a5fd0), belly = new T.Color(wood ? 0x9c7440 : 0xa9b6c5), radome = new T.Color(wood ? 0xb48a52 : 0xc9d0d7);
    for (let i = 0; i < fp.count; i++) {
      const x = fp.getX(i), y = fp.getY(i); let c = white;
      if (!wood && y > 0.5 && y < 1.3 && x > -30 && x < 30.5) c = blue;
      else if (y < -R * 0.45) c = belly;
      if (x > 31.5) c = radome;
      fc.push(c.r, c.g, c.b);
      if (x < -12) fp.setY(i, y + 3.6 * Math.pow((-12 - x) / 23, 2));   // tail upsweep
    }
    fg.setAttribute('color', new T.Float32BufferAttribute(fc, 3)); fg.computeVertexNormals();
    const panel = canvasTex(2048, 512, (c, w, h) => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      c.strokeStyle = wood ? 'rgba(90,55,20,0.5)' : 'rgba(120,130,142,0.22)'; c.lineWidth = 1.2;
      for (let x = 0; x < w; x += w / 46) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = 0; y < h; y += h / 3) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      if (wood) { c.strokeStyle = 'rgba(110,70,30,0.22)'; for (let i = 0; i < 260; i++) { const y = Math.random() * h, x = Math.random() * w; c.lineWidth = Math.random() * 1.5 + 0.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70 + Math.random() * 200, y + (Math.random() - 0.5) * 6); c.stroke(); } }
      else { c.fillStyle = 'rgba(120,130,140,0.07)'; for (let i = 0; i < 1500; i++) c.fillRect(Math.random() * w, Math.random() * h, 3, 2); }
    });
    const fuseMat = M(0xffffff, { vertexColors: true, map: panel, roughness: wood ? 0.65 : 0.32, metalness: wood ? 0 : 0.18 });
    mesh(fg, fuseMat, body);
    // upper deck hump
    if (!wood) {
      const hump = mesh(new T.SphereGeometry(1, 64, 32), M(0xf5f7f9, { roughness: 0.32, metalness: 0.18 }), body); hump.scale.set(11.5, 2.15, 2.25); hump.position.set(17, R - 0.35, 0);
    }
    // ---- windows, doors, cockpit glass, text ----
    const glass = M(0x14202e, { roughness: 0.12, metalness: 0.7, emissive: 0x0a1626, emissiveIntensity: 0.6 });
    const frameMat = M(wood ? 0x5a3a1c : 0xd3d9df, { roughness: 0.5 });
    const rr = (w, h, r) => { const s = new T.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return new T.ShapeGeometry(s); };
    const winG = rr(0.34, 0.46, 0.14), winF = rr(0.46, 0.58, 0.18), doorG = rr(1.1, 2.3, 0.35), doorLine = rr(1.22, 2.42, 0.4);
    const place = (geo, mat, p, n, push, parent) => { const m = mesh(geo, mat, parent || body, false); m.position.copy(p).addScaledVector(n, push); m.lookAt(p.clone().add(n)); return m; };
    const wins = [], addWin = (p, n) => { place(winF, frameMat, p, n, 0.01); place(winG, glass, p, n, 0.025); };
    for (let x = -12; x <= 25.5; x += 1.05) {
      if ([22, 9, -9, -22].some(dx => Math.abs(x - dx) < 1.0)) continue;
      const y = 0.9, r = rad(x); if (r < 1.6) continue; const z = Math.sqrt(r * r - y * y);
      [1, -1].forEach(sd => addWin(v3(x, y, sd * z), v3(0, y / r, sd * z / r).normalize()));
    }
    if (!wood) {
      [22, 9, -9, -22].forEach(dx => { const y = 0.2, r = rad(dx), z = Math.sqrt(r * r - y * y); [1, -1].forEach(sd => { const n = v3(0, y / r, sd * z / r).normalize(), p = v3(dx, y, sd * z); place(doorLine, M(0x9aa4ae, { roughness: 0.6 }), p, n, 0.008); place(doorG, M(0xe6eaee, { roughness: 0.4 }), p, n, 0.018); }); });
      // upper deck windows
      for (let x = 8; x <= 26; x += 1.05) { const cx = 17, rx = 11.5, ry = 2.15, rz = 2.25, cy = R - 0.35, y = cy + 0.55; const ex = (x - cx) / rx, ey = (y - cy) / ry, q = 1 - ex * ex - ey * ey; if (q <= 0.05) continue; const z = rz * Math.sqrt(q); [1, -1].forEach(sd => addWin(v3(x, y, sd * z), v3(ex / rx, ey / ry, sd * z / (rz * rz)).normalize())); }
      // cockpit windscreen: a row of dark panes on the upper nose
      const paneMat = M(0x0c1420, { roughness: 0.08, metalness: 0.85, emissive: 0x050a12 });
      for (let k = 0; k < 6; k++) {
        const ph = (-50 + k * 20) * Math.PI / 180, x0 = 30.4, r0 = rad(x0) * 0.99, fpr = (rad(x0 + 0.05) - rad(x0 - 0.05)) / 0.1;
        place(rr(0.72, 0.55, 0.12), paneMat, v3(x0, r0 * Math.cos(ph), r0 * Math.sin(ph)), v3(-fpr, Math.cos(ph), Math.sin(ph)).normalize(), 0.02);
      }
    }
    // text along both sides
    const label = o.text === undefined ? 'GIO JUMBO' : o.text;
    if (label) {
      const tt = canvasTex(1024, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = '900 96px Arial, Helvetica, sans-serif'; c.fillStyle = wood ? '#4a2c12' : '#173f9a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w / 2, h / 2 + 4); });
      const tm = new T.MeshBasicMaterial({ map: tt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      [1, -1].forEach(sd => { const y = 2.05, z = Math.sqrt(R * R - y * y); place(new T.PlaneGeometry(14, 1.75), tm, v3(7, y, sd * z), v3(0, y / R, sd * z / R).normalize(), 0.014); });
    }
    // ---- tail ----
    const finCol = wood ? 0xcaa064 : 0x2a5fd0;
    const fin = new T.Group(); body.add(fin);
    const finW = makeWing({ span: 13.5, rootChord: 15, tipChord: 6, sweep: 40, dihedral: 0, rootThick: 0.09, tipThick: 0.09, rootLE: v3(-17.5, 0, 0), side: 1, twist: 0, kink: 0.001, col: 1 }, null, fin);
    fin.position.y = 2.6;
    // build the fin as a wing rotated upright: wing runs along +Z, we need it along +Y
    {
      const finGeo = finW.build(0, 1, 0, true), fm = mesh(finGeo, M(finCol, { roughness: 0.4, metalness: 0.1, vertexColors: false, side: T.DoubleSide }), fin); fm.rotation.x = -Math.PI / 2;
      // fin emblem: a round badge on both sides
      const badge = canvasTex(256, 256, (c, w, h) => { c.fillStyle = wood ? '#4a2c12' : '#ffd23a'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.fillStyle = wood ? '#e0c08a' : '#173f9a'; c.font = '900 150px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('G', 128, 138); });
      [1, -1].forEach(sd => { const m = mesh(new T.CircleGeometry(2.2, 40), new T.MeshBasicMaterial({ map: badge, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), fin, false); m.position.set(-23.5, 6.2, sd * 0.53); if (sd < 0) m.rotation.y = Math.PI; });
    }
    const stab = [1, -1].map(sd => { const w = makeWing({ span: 11.5, rootChord: 9.5, tipChord: 3.4, sweep: 38, dihedral: 1.2, rootThick: 0.1, tipThick: 0.09, rootLE: v3(-24.5, 3.4 + 0.6, 0), side: sd, kink: 0.001, col: 0.9 }, null, body); mesh(w.build(0, 1, 0, true), M(0xffffff, { vertexColors: true, roughness: 0.4, metalness: 0.1, side: T.DoubleSide }), w.grp); return w; });
    // ---- wings (inner + outer so the outer one can snap off) ----
    const wingDef = side => wood ? ({ span: 47, rootChord: 17, tipChord: 9, sweep: 3, dihedral: 2.2, rootThick: 0.17, tipThick: 0.12, rootLE: v3(8, 0.9, 0), side, twist: -2, kink: 0.15, col: 0.82 }) : ({ span: 32, rootChord: 15.5, tipChord: 3.6, sweep: 37, dihedral: 5.6, rootThick: 0.14, tipThick: 0.095, rootLE: v3(7.5, -1.55, 0), side, twist: -3, kink: 0.25, col: 0.93 });
    const wmat = M(0xffffff, { vertexColors: true, roughness: 0.38, metalness: 0.15, side: T.DoubleSide });
    const SNAP_S = 0.62, wings = [1, -1].map(sd => {
      const w = makeWing(wingDef(sd), null, body), inner = mesh(w.build(0, SNAP_S, 0, true), wmat, w.grp), outer = new T.Group(); w.grp.add(outer);
      let outerMesh = mesh(w.build(SNAP_S, 1, 0, true), wmat, outer);
      return { w, inner, outer, outerMesh, sd };
    });
    if (wood) [1, -1].forEach(sd => { const fl = mesh(new T.SphereGeometry(1, 24, 14), M(0xcaa064, { roughness: 0.6 }), body); fl.scale.set(4.2, 0.8, 0.9); fl.position.set(0, -1.6, sd * 44); const st = mesh(new T.BoxGeometry(0.3, 2.6, 0.3), M(0x6a4a2a), body); st.position.set(0, -0.3, sd * 44); });
    // engines + pylons
    const nEng = o.engines || (wood ? 8 : 4), engs = [];
    const spans = nEng === 8 ? [0.14, 0.27, 0.40, 0.53] : [0.30, 0.52];
    wings.forEach(({ w, sd }) => spans.forEach((s, k) => {
      const st = w.stations(s), ex = st.le.x + 2.2 - (nEng === 8 ? 0.4 : 0), ey = st.le.y - (nEng === 8 ? 0.2 : 2.0), sc = nEng === 8 ? 0.8 : 1;
      const eng = wood ? propEngine(body, st.le.x + 1.5, st.le.y + 0.35, st.le.z, 0.85) : engine(body, ex, ey, st.le.z, sc, wood); eng.rotation.y = 0;
      if (!wood) { const pyl = mesh(new T.BoxGeometry(5.2 * sc, 1.5, 0.42), M(0xe9edf0), body); pyl.position.set(ex - 1.0, ey + 1.5, st.le.z); }
      engs.push({ eng, s, sd });
    }));
    // ---- landing gear ----
    let gearGroup = null;
    if (o.gear !== false && !wood && !o.float) {
      const gear = new T.Group(); body.add(gear); gearGroup = gear;
      const gy = GROUND, wr = 0.55;
      // nose gear
      strut(gear, v3(24, -R + 0.4, 0), v3(24, gy + wr, 0), 0.17); [-0.42, 0.42].forEach(z => wheel(gear, 24, gy + wr, z, wr, 0.42));
      mesh(new T.BoxGeometry(2.4, 0.18, 1.7), M(0x3a4047), gear, false).position.set(24.5, -R + 0.1, 0);
      // wing gears + body gears
      [[-0.5, 5.6, 1], [-0.5, 5.6, -1], [-6.2, 2.1, 1], [-6.2, 2.1, -1]].forEach(([x, z, sd]) => {
        const zz = z * (sd || 1), top = v3(x + 2.5 * (z > 4 ? 1 : 0), z > 4 ? -2.3 : -R + 0.2, zz);
        strut(gear, top, v3(x, gy + 1.1, zz), 0.26);
        [[-0.75, -0.5], [-0.75, 0.5], [0.75, -0.5], [0.75, 0.5]].forEach(([dx, dz]) => wheel(gear, x + dx * 1.0, gy + wr, zz + dz * 0.95, wr, 0.42));
        mesh(new T.BoxGeometry(3.4, 0.22, 1.9), M(0x3a4047), gear, false).position.set(x, gy + 1.15, zz);
      });
    }
    // ---- state ----
    const st = { flex: o.flex || 0, snap: o.snap || 0, roll: 0, pitch: 0, squash: 0 };
    const rebuild = () => {
      wings.forEach(({ w, inner, outer, outerMesh, sd }) => {
        inner.geometry.dispose(); inner.geometry = w.build(0, SNAP_S, st.flex, true);
        outerMesh.geometry.dispose(); outerMesh.geometry = w.build(SNAP_S, 1, st.flex, true);
        const k = sm(st.snap), tip = w.stations(SNAP_S);
        outer.position.set(0, 0, 0); outer.rotation.set(0, 0, 0);
        if (k > 0) { // the outer wing tears off at the joint: it swings down and away
          const P = v3(tip.le.x, tip.le.y + st.flex * SNAP_S * SNAP_S, tip.le.z);
          outer.rotation.set(sd * k * 1.1, sd * k * 0.35, -k * 0.7);
          outer.position.copy(P).sub(P.clone().applyEuler(outer.rotation)).add(v3(0, -9 * k * k, sd * 6 * k));
        }
      });
      if (gearGroup) gearGroup.children.forEach(c => { if (c.userData.r) { const q = st.squash; c.scale.set(1 + 0.18 * q, 1 - 0.42 * q, 1 + 0.18 * q); c.position.y = c.userData.y0 - c.userData.r * 0.42 * q; } });
      if (o.hideOuter) wings.forEach(w => { w.outer.visible = false; });
      body.rotation.set(0, 0, 0); body.rotation.x = st.roll; body.rotation.z = st.pitch;
      engs.forEach(({ eng, s, sd }) => { const w = wings.find(q => q.sd === sd).w, p = w.stations(s); eng.position.y = (wood ? p.le.y + 0.35 : p.le.y - 2.0) + st.flex * s * s; });
    };
    let last = '';
    const set = s => { Object.assign(st, s); const key = [st.flex, st.snap, st.roll, st.pitch, st.squash].join(','); if (key !== last) { last = key; rebuild(); } };
    set({});
    return { group: root, set, groundY: GROUND, size: { L: 70, span: 64, R } };
  }

  // ---------- mounting, animation, cleanup ----------
  const types = { airliner };
  const mounted = [];
  let hidden = null;
  function mount(specs, anchor, iso) {
    (specs || []).forEach(sp => {
      const make = types[sp.type]; if (!make) throw new Error('unknown prop type ' + sp.type);
      const obj = make(sp.opts || {}); let base = sp.p;
      const scale = sp.scale || 1;
      if (sp.rel && anchor) {
        const F = [-Math.sin(anchor.yaw), -Math.cos(anchor.yaw)], Rr = [Math.cos(anchor.yaw), -Math.sin(anchor.yaw)];
        const x = anchor.p[0] + F[0] * sp.rel.d + Rr[0] * sp.rel.s, z = anchor.p[2] + F[1] * sp.rel.d + Rr[1] * sp.rel.s;
        const gy = sp.rel.y !== undefined ? sp.rel.y : V.groundAt(x, z, 2);
        base = [x, gy + (sp.rel.dy || 0), z];
      }
      if (obj.groundY !== undefined && sp.onGround !== false) base = [base[0], base[1] - obj.groundY * scale, base[2]];
      V.scene.add(obj.group); mounted.push({ obj, sp, base, scale });
    });
    if (iso) { // hide the whole world: only the mounted props (and their own lights) are drawn
      const mine = new Set(mounted.map(m => m.obj.group)); hidden = { list: [], bg: V.scene.background, fog: V.scene.fog };
      V.scene.children.forEach(c => { if (!mine.has(c) && c.visible) { hidden.list.push(c); c.visible = false; } });
      V.scene.background = new T.Color(iso.bg || '#0b0d11'); V.scene.fog = null;
    }
  }
  const KEYS = ['dx', 'dy', 'dz', 'yaw', 'scale'];
  function tick(u) {
    mounted.forEach(({ obj, sp, base, scale }) => {
      let s = Object.assign({ dx: 0, dy: 0, dz: 0, yaw: sp.yaw || 0, scale: 1 }, sp.state || {});
      const a = sp.anim;
      if (a && a.length) {
        let i = 0; while (i + 1 < a.length - 1 && u > a[i + 1].u) i++;
        const A = a[i], B = a[Math.min(i + 1, a.length - 1)], f = B.u === A.u ? 1 : sm((u - A.u) / (B.u - A.u));
        const keys = new Set(Object.keys(A).concat(Object.keys(B))); keys.delete('u');
        keys.forEach(k => { const x = A[k] !== undefined ? A[k] : s[k] !== undefined ? s[k] : 0, y = B[k] !== undefined ? B[k] : x; s[k] = lerp(x, y, clamp(f, 0, 1)); });
      }
      obj.group.position.set(base[0] + s.dx, base[1] + s.dy, base[2] + s.dz);
      obj.group.rotation.y = s.yaw; obj.group.scale.setScalar(scale * s.scale);
      if (obj.set) obj.set(s);
    });
  }
  function unmount() {
    if (hidden) { hidden.list.forEach(c => { c.visible = true; }); V.scene.background = hidden.bg; V.scene.fog = hidden.fog; hidden = null; }
    mounted.splice(0).forEach(({ obj }) => { V.scene.remove(obj.group); obj.group.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }); }
  window.MVP = { types, mount, tick, unmount, THREE: T };
})();
