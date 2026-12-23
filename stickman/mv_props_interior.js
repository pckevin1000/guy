// Interiors for the Maravista renderer: an airliner cabin (3-4-3 seats, windows, overhead bins, carpet) and a cockpit (windscreen,
// glareshield with screens, pedestal with throttles, yokes, overhead panel, two seats). Built from three.js geometry and canvas
// textures only.   Use with shot.isolate = {bg:'#..'} so the rest of the world is hidden and the set gets its own lights.
// Registers window.MVP.types.cabin / cockpit.  Set origin: the cabin axis runs along X (camera looks along +X toward the front).
(function () {
  const MVP = window.MVP, T = MVP.THREE;
  const lerp = (a, b, t) => a + (b - a) * t;
  const srgb = t => { if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace; else if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; return t; };
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = srgb(new T.CanvasTexture(c)); t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const M = (color, o) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.6, metalness: 0.03 }, o || {}));
  const B = (color) => new T.MeshBasicMaterial({ color });
  const add = (parent, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m; };
  const v3 = (x, y, z) => new T.Vector3(x, y, z);
  // a box with rounded edges (seat cushions, headrests): vertices pushed out from a shrunken inner box, smooth normals
  const rbox = (w, h, d, r, seg) => {
    const g = new T.BoxGeometry(w, h, d, seg || 4, seg || 4, seg || 4), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
    const hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r, cl = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); c.set(cl(v.x, -hw, hw), cl(v.y, -hh, hh), cl(v.z, -hd, hd));
      const dir = v.clone().sub(c); if (dir.lengthSq() < 1e-12) continue; dir.normalize();
      n.setXYZ(i, dir.x, dir.y, dir.z); p.setXYZ(i, c.x + dir.x * r, c.y + dir.y * r, c.z + dir.z * r);
    }
    return g;
  };

  // sky seen through a window: gradient with a few clouds (bright, unlit)
  const skyTex = () => canvasTex(512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3f86d8'); g.addColorStop(0.55, '#9ccbf2'); g.addColorStop(0.62, '#e8f3fb'); g.addColorStop(0.64, '#7fa86a'); g.addColorStop(1, '#5d8a4d');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.85)'; [[90, 120, 70], [200, 90, 90], [330, 140, 60], [430, 80, 80], [260, 190, 50]].forEach(([x, y, r]) => { for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + k * r * 0.35 - r, y + Math.sin(k * 2) * 8, r * 0.45, 0, 7); c.fill(); } });
  });

  // ============================ CABIN ============================
  function cabin(o) {
    o = o || {};
    const root = new T.Group(), L = o.length || 36, RAD = 3.1, FY = -1.3, PITCH = 0.82;
    // ---- walls ----
    const wallTex = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#ece8de'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(110,105,95,0.28)'; c.lineWidth = 2; for (let x = 0; x < w; x += w / 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.fillStyle = 'rgba(0,0,0,0.025)'; for (let i = 0; i < 1200; i++) c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }, [4, 1]);
    const shell = new T.Mesh(new T.CylinderGeometry(RAD, RAD, L, 72, 1, true), M(0xffffff, { map: wallTex, roughness: 0.85, side: T.BackSide })); shell.rotation.z = Math.PI / 2; root.add(shell);
    // floor carpet
    const carpet = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1d2e57'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f4a8c'; c.lineWidth = 3; for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x + 16, y); c.lineTo(x + 32, y + 16); c.lineTo(x + 16, y + 32); c.lineTo(x, y + 16); c.closePath(); c.stroke(); } }, [L / 1.6, 3.4]);
    add(root, new T.BoxGeometry(L, 0.1, 5.65), M(0xffffff, { map: carpet, roughness: 0.95 }), 0, FY - 0.05, 0);
    // lower side panels (a darker band under the windows)
    [1, -1].forEach(sd => add(root, new T.BoxGeometry(L, 1.0, 0.1), M(0xc9c3b4, { roughness: 0.8 }), 0, FY + 0.5, sd * 2.82));
    // ---- windows along both sides, one per seat row ----
    const skyT = skyTex(); skyT.repeat.set(1, 0.5); skyT.offset.set(0, 0.5); const sky = new T.MeshBasicMaterial({ map: skyT });
    const rr = (w, h, r) => { const s = new T.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return new T.ShapeGeometry(s); };
    const frameG = rr(0.5, 0.68, 0.2), glassG = rr(0.38, 0.54, 0.15), shadeG = rr(0.38, 0.2, 0.04);
    const frameM = M(0xd9d4c6, { roughness: 0.7 }), shadeM = M(0xf3f1ea, { roughness: 0.9 });
    for (let x = -L / 2 + 1.2; x < L / 2 - 1.2; x += PITCH) {
      [1, -1].forEach(sd => {
        const y = 0.45, r = RAD, z = Math.sqrt(r * r - y * y), p = v3(x, y, sd * z), n = v3(0, -y / r, -sd * z / r).normalize();
        const place = (geo, mat, push, dy) => { const m = new T.Mesh(geo, mat); m.position.copy(p).addScaledVector(n, push); if (dy) m.position.y += dy; m.lookAt(m.position.clone().add(n)); root.add(m); return m; };
        place(frameG, frameM, 0.02); place(glassG, sky, 0.035);
        place(shadeG, shadeM, 0.045, 0.17 - (Math.floor(x * 3) % 3) * 0.06);
      });
    }
    // ---- overhead bins + ceiling strip ----
    const binTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#dcd8cc'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,85,75,0.6)'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = 'rgba(90,85,75,0.5)'; c.fillRect(w / 2 - 40, h - 26, 80, 8); }, [L / 1.64, 1]);
    [1, -1].forEach(sd => {
      const bin = add(root, new T.BoxGeometry(L, 0.95, 1.25), M(0xffffff, { map: binTex, roughness: 0.6 }), 0, 1.6, sd * 1.72); bin.rotation.x = sd * 0.0;
      add(root, new T.BoxGeometry(L, 0.06, 0.5), M(0x8a8678), 0, 1.1, sd * 1.35);
    });
    const strip = new T.MeshBasicMaterial({ color: 0xfff4dc });
    add(root, new T.BoxGeometry(L, 0.04, 0.55), strip, 0, 3.02, 0);
    // reading lights + signs above the aisles
    for (let x = -L / 2 + 1; x < L / 2 - 1; x += PITCH * 2) { [-1.15, 1.15].forEach(z => add(root, new T.BoxGeometry(0.34, 0.03, 0.08), new T.MeshBasicMaterial({ color: 0xffe9c0 }), x, 1.1 - 0.02, z * 1.0 * 0.98)); }
    const seatBelt = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#10261a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2fe36a'; c.font = 'bold 36px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FASTEN', w / 2, 20); c.fillText('SEAT BELT', w / 2, 46); });
    for (let x = -L / 2 + 3; x < L / 2 - 2; x += 9) [-0.62, 0.62].forEach(z => add(root, new T.BoxGeometry(0.42, 0.21, 0.04), new T.MeshBasicMaterial({ map: seatBelt }), x, 2.55, z * 2.2));
    // ---- seats (instanced): 3-4-3 ----
    const blocks = [3, 4, 3], seatW = 0.46, aisleW = 0.52, rows = Math.floor((L - 3) / PITCH);
    const zs = []; let z0 = -(blocks.reduce((a, b) => a + b, 0) * seatW + (blocks.length - 1) * aisleW) / 2;
    blocks.forEach((n, bi) => { for (let i = 0; i < n; i++) { zs.push(z0 + seatW / 2); z0 += seatW; } z0 += aisleW; });
    const cnt = rows * zs.length, mk = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, cnt); root.add(m); return m; };
    const fabric = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#25479e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { c.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,20,0.10)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1; for (let i = 0; i < w; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, [1, 1]);
    const matFab = M(0xffffff, { map: fabric, roughness: 0.95 }), matHead = M(0xeef1f5, { roughness: 0.85 }), matFrame = M(0x2b2f36, { roughness: 0.5, metalness: 0.4 });
    const matScreen = M(0x05080d, { roughness: 0.25, metalness: 0.2, emissive: 0x1d4a86, emissiveIntensity: 0.9 }), matTray = M(0xdadde2, { roughness: 0.5 }), matPocket = M(0x20232a, { roughness: 0.7 });
    const BW = 0.42;
    const cushion = mk(rbox(0.5, 0.14, BW, 0.05), matFab), back = mk(rbox(0.11, 0.78, BW, 0.045), matFab), head = mk(rbox(0.13, 0.27, 0.34, 0.06), matHead), base = mk(new T.BoxGeometry(0.46, 0.36, 0.4), matFrame), arm = mk(rbox(0.42, 0.05, 0.06, 0.02, 2), matFrame);
    const screen = mk(new T.BoxGeometry(0.02, 0.2, 0.31), matScreen), tray = mk(new T.BoxGeometry(0.02, 0.27, 0.35), matTray), pocket = mk(rbox(0.04, 0.2, 0.34, 0.015, 2), matPocket), latch = mk(new T.BoxGeometry(0.03, 0.03, 0.05), matFrame);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = v3(1, 1, 1);
    const TILT = 0.16, ct = Math.cos(TILT), st = Math.sin(TILT);
    const onBack = (x, z, ly, lx) => v3(x - 0.24 + (lx * ct - ly * st), FY + 0.9 + (lx * st + ly * ct), z);   // a point on the rear face of the tilted seat back (local lx out of the face, ly up the face)
    let k = 0;
    for (let r = 0; r < rows; r++) zs.forEach(z => {
      const x = -L / 2 + 2 + r * PITCH, put = (mesh, p, tilt) => { q.setFromEuler(e.set(0, 0, tilt || 0)); m4.compose(p, q, one); mesh.setMatrixAt(k, m4); };
      put(cushion, v3(x + 0.05, FY + 0.42, z)); put(base, v3(x, FY + 0.18, z));
      put(back, v3(x - 0.24, FY + 0.9, z), TILT); put(head, v3(x - 0.31, FY + 1.43, z), TILT);
      put(screen, onBack(x, z, 0.2, -0.062), TILT); put(tray, onBack(x, z, -0.05, -0.062), TILT);
      put(pocket, onBack(x, z, -0.28, -0.07), TILT); put(latch, onBack(x, z, 0.06, -0.075), TILT);
      put(arm, v3(x + 0.05, FY + 0.68, z + seatW / 2));
      k++;
    });
    [cushion, back, head, base, arm, screen, tray, pocket, latch].forEach(m => { m.instanceMatrix.needsUpdate = true; m.castShadow = false; });
    // aisle lights on the floor
    [(zs[2] + zs[3]) / 2, (zs[6] + zs[7]) / 2].forEach(az => { for (let x = -L / 2 + 1; x < L / 2 - 1; x += 1.64) [-1, 1].forEach(sd => add(root, new T.BoxGeometry(0.16, 0.02, 0.03), new T.MeshBasicMaterial({ color: 0xffd9a0 }), x, FY + 0.02, az + sd * 0.22)); });
    // far wall: galley door + exit sign
    const endTex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#e4dfd2'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9b3a2'; c.fillRect(150, 90, 212, 380); c.strokeStyle = '#8c8676'; c.lineWidth = 6; c.strokeRect(150, 90, 212, 380); c.fillStyle = '#c9c3b3'; c.fillRect(330, 260, 18, 50); c.fillStyle = '#10261a'; c.fillRect(196, 30, 120, 44); c.fillStyle = '#2fe36a'; c.font = 'bold 34px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', 256, 53); });
    const end = add(root, new T.PlaneGeometry(5.8, 5.8), M(0xffffff, { map: endTex, roughness: 0.8 }), L / 2 - 0.05, 0, 0); end.rotation.y = -Math.PI / 2;
    const endBack = add(root, new T.PlaneGeometry(5.8, 5.8), M(0xe4dfd2, { roughness: 0.8 }), -L / 2 + 0.05, 0, 0); endBack.rotation.y = Math.PI / 2;
    // lights (the set has its own: the world is hidden)
    root.add(new T.AmbientLight(0xfff3e0, o.ambient === undefined ? 1.25 : o.ambient));
    for (let x = -L / 2 + 4; x < L / 2; x += 8) { const pl = new T.PointLight(0xfff0d8, o.light === undefined ? 14 : o.light, 18, 1.6); pl.position.set(x, 2.7, 0); root.add(pl); }
    return { group: root, groundY: 0, size: { L, RAD, FY }, floorY: FY };
  }

  // ============================ COCKPIT ============================
  function cockpit(o) {
    o = o || {};
    const root = new T.Group(), W = 3.3, H = 2.5, D = 4.2;   // x forward (the windscreen is at x = D/2), z sideways, y up, floor y = 0
    const wall = M(0x3a3f47, { roughness: 0.8 }), panel = M(0x23272d, { roughness: 0.55, metalness: 0.2 });
    add(root, new T.BoxGeometry(D, 0.1, W), M(0x2a2d33, { roughness: 0.9 }), 0, -0.05, 0);
    add(root, new T.BoxGeometry(D, 0.1, W), M(0xc9c4b6, { roughness: 0.8 }), 0, H, 0);
    [1, -1].forEach(sd => add(root, new T.BoxGeometry(D, H, 0.1), M(0x6d727a, { roughness: 0.75 }), 0, H / 2, sd * W / 2));
    add(root, new T.BoxGeometry(0.1, H, W), M(0x6d727a, { roughness: 0.75 }), -D / 2, H / 2, 0);
    // windscreen: frame with six panes + the sky behind it
    const frameTex = canvasTex(1024, 512, (c, w, h) => {
      c.fillStyle = '#2b2f36'; c.fillRect(0, 0, w, h);
      const panes = [[40, 60, 140, 260], [200, 40, 200, 300], [420, 30, 200, 320], [640, 40, 180, 300], [840, 60, 144, 260]];
      c.globalCompositeOperation = 'destination-out'; panes.forEach(([x, y, pw, ph]) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, pw, ph, 28) : c.rect(x, y, pw, ph); c.fill(); });
    });
    const win = new T.Mesh(new T.PlaneGeometry(W - 0.2, H - 0.7), new T.MeshStandardMaterial({ map: frameTex, transparent: true, roughness: 0.7, color: 0x30343b })); win.rotation.y = -Math.PI / 2; win.position.set(D / 2 - 0.05, H / 2 + 0.35, 0); root.add(win);
    const skyP = new T.Mesh(new T.PlaneGeometry(14, 9), new T.MeshBasicMaterial({ map: skyTex() })); skyP.rotation.y = -Math.PI / 2; skyP.position.set(D / 2 + 3, H / 2 + 0.6, 0); root.add(skyP);
    // instrument panel: a slanted dash facing the pilots, screens on it
    const dash = new T.Group(); dash.position.set(D / 2 - 0.55, 0.95, 0); dash.rotation.z = -0.55; root.add(dash);
    add(dash, new T.BoxGeometry(0.12, 0.62, W - 0.3), panel, 0.07, 0, 0);
    add(root, new T.BoxGeometry(0.5, 0.75, W - 0.25), panel, D / 2 - 0.3, 0.38, 0);
    const screen = (kind) => canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#05080c'; c.fillRect(0, 0, w, h);
      if (kind === 'pfd') { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a6fd0'); g.addColorStop(0.5, '#2a6fd0'); g.addColorStop(0.5, '#7a5a34'); g.addColorStop(1, '#7a5a34'); c.fillStyle = g; c.fillRect(24, 24, w - 48, h - 48); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(24, h / 2); c.lineTo(w - 24, h / 2); c.stroke(); c.fillStyle = '#ffe14a'; c.fillRect(w / 2 - 40, h / 2 - 2, 30, 4); c.fillRect(w / 2 + 10, h / 2 - 2, 30, 4); c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(24, 24, 44, h - 48); c.fillRect(w - 68, 24, 44, h - 48); c.fillStyle = '#fff'; c.font = 'bold 18px monospace'; c.fillText('250', 28, h / 2 + 6); c.fillText('FL350', w - 66, h / 2 + 6); }
      else if (kind === 'nd') { c.strokeStyle = '#2cff7a'; c.lineWidth = 2; c.beginPath(); c.arc(w / 2, h * 0.8, 100, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(w / 2, h * 0.8, 60, Math.PI, 0); c.stroke(); c.beginPath(); c.moveTo(w / 2, h * 0.8); c.lineTo(w / 2, 40); c.stroke(); c.fillStyle = '#2cff7a'; c.font = 'bold 20px monospace'; c.fillText('GIO', w / 2 - 20, 30); c.fillStyle = '#ff4adf'; c.fillRect(w / 2 + 30, 110, 12, 12); }
      else { c.strokeStyle = '#d8d8d8'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const cx = 52 + i * 50, cy = 70; c.beginPath(); c.arc(cx, cy, 20, Math.PI * 0.8, Math.PI * 2.2); c.stroke(); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 14, cy - 10); c.stroke(); } c.fillStyle = '#2cff7a'; c.font = 'bold 17px monospace'; c.fillText('N1  92.0 92.1 91.8 92.0', 10, 140); c.fillText('EGT 612 609 615 611', 10, 170); c.fillText('FUEL KG 84200', 10, 200); }
    });
    ['pfd', 'nd', 'eicas', 'nd', 'pfd'].forEach((kd, i) => { const m = new T.Mesh(new T.PlaneGeometry(0.4, 0.4), new T.MeshBasicMaterial({ map: screen(kd) })); m.position.set(-0.001, 0, -0.94 + i * 0.47); m.rotation.y = -Math.PI / 2; dash.add(m); });
    // center pedestal with four throttle levers
    add(root, new T.BoxGeometry(1.7, 0.5, 0.46), panel, 0.1, 0.25, 0);
    for (let i = 0; i < 4; i++) { const lv = add(root, new T.BoxGeometry(0.05, 0.22, 0.045), M(0xe9e9e9, { roughness: 0.4 }), 0.5 - 0.01 * i, 0.62, -0.15 + i * 0.1); lv.rotation.z = -0.35; add(lv, new T.SphereGeometry(0.035, 12, 8), M(0x111111), 0, 0.12, 0); }
    const gearLever = add(root, new T.CylinderGeometry(0.012, 0.012, 0.18, 10), M(0xdddddd), 0.85, 0.58, 0.17); add(gearLever, new T.SphereGeometry(0.04, 14, 10), M(0xe8b52a), 0, 0.1, 0);
    // overhead panel with switches
    const ovTex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#2c3037'; c.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) for (let q = 0; q < 16; q++) { const x = 20 + q * 30, y = 20 + r * 38, t = (r * 7 + q * 3) % 5; c.fillStyle = t === 0 ? '#f0b13a' : t === 1 ? '#7fd1ff' : t === 2 ? '#d9d9d9' : '#4a4f58'; c.fillRect(x, y, 18, 18); c.fillStyle = '#111'; c.fillRect(x + 6, y + 4, 6, 10); } });
    const ov = new T.Mesh(new T.PlaneGeometry(1.5, 1.0), new T.MeshStandardMaterial({ map: ovTex, roughness: 0.6 })); ov.position.set(-0.1, 2.38, 0); ov.rotation.x = Math.PI / 2; ov.rotation.z = Math.PI / 2; root.add(ov);
    // seats + yokes
    [-0.85, 0.85].forEach(z => {
      const seat = new T.Group(); seat.position.set(-0.85, 0, z); root.add(seat);
      add(seat, new T.BoxGeometry(0.62, 0.18, 0.62), M(0x3b2f27, { roughness: 0.8 }), 0, 0.5, 0);
      const bk = add(seat, new T.BoxGeometry(0.14, 0.85, 0.58), M(0x3b2f27, { roughness: 0.8 }), -0.34, 0.98, 0); bk.rotation.z = 0.12;
      add(seat, new T.BoxGeometry(0.12, 0.26, 0.34), M(0x3b2f27, { roughness: 0.8 }), -0.4, 1.58, 0).rotation.z = 0.12;
      add(seat, new T.CylinderGeometry(0.2, 0.25, 0.5, 14), M(0x2a2d33, { metalness: 0.5 }), 0, 0.25, 0);
      const col = add(root, new T.CylinderGeometry(0.03, 0.03, 0.55, 10), M(0x1b1e24, { metalness: 0.6 }), 0.25, 0.9, z); col.rotation.z = 1.0;
      const wh = add(root, new T.TorusGeometry(0.17, 0.025, 10, 24, Math.PI * 1.4), M(0x14161a, { roughness: 0.5 }), 0.05, 1.13, z); wh.rotation.y = Math.PI / 2; wh.rotation.z = -Math.PI * 0.7;
    });
    root.add(new T.AmbientLight(0xeef3ff, o.ambient === undefined ? 1.1 : o.ambient));
    const sun = new T.PointLight(0xfff6e6, o.light === undefined ? 14 : o.light, 12, 1.5); sun.position.set(D / 2 - 0.4, 2.0, 0); root.add(sun);
    const l2 = new T.PointLight(0xffffff, o.light === undefined ? 7 : o.light / 2, 8, 1.6); l2.position.set(-0.8, 2.1, 0); root.add(l2);
    return { group: root, groundY: 0, size: { W, H, D } };
  }
  MVP.types.cabin = cabin; MVP.types.cockpit = cockpit;
})();
