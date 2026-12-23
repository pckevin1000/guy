// Procedural 3D props for the Sub War battle (episode 011), same system as mv_props.js: window.MVP.types.<name> = (opts) => ({ group, set(state), groundY })
// Built only from three.js geometry and canvas textures (no downloads, nobody else's models). Registered by plan key propJs.
//   bucketTrap  a wooden gantry with a pulley, a rope and a heavy paint bucket; state: tilt 0..1 (pour), sway (rad), t (time for drips); optional pour 0..1, puddle 0..1 (override the values derived from tilt), empty (1 = no paint in the bucket)
//   flag        a team flag on a metal pole, waving cloth with a letter; opts: col, letter, ink; state: t (wave time)
//   sandbags    a curved wall of sandbags (burlap texture); opts: n (bags per row), rows, r (curve radius), arc (rad)
(function () {
  const V = window.VCS, T = V.THREE, MVP = window.MVP;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const srgb = t => { if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace; return t; };
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = srgb(new T.CanvasTexture(c)); t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const M = (color, o) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.05 }, o || {}));
  const mesh = (geo, mat, parent) => { const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; };

  const woodTex = () => tex(256, 256, (g, w, h) => {
    g.fillStyle = '#a8764a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const y = rnd(i) * h, a = 0.08 + rnd(i + 9) * 0.18; g.strokeStyle = rnd(i + 4) > 0.5 ? `rgba(70,40,18,${a})` : `rgba(210,160,110,${a})`; g.lineWidth = 1 + rnd(i + 2) * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 3); g.stroke(); }
    for (let k = 0; k < 4; k++) { const cx = rnd(k + 30) * w, cy = rnd(k + 40) * h; g.fillStyle = 'rgba(60,34,16,.55)'; g.beginPath(); g.ellipse(cx, cy, 7, 12, 0, 0, 6.3); g.fill(); }
  }, [1, 3]);
  const burlapTex = () => tex(256, 256, (g, w, h) => {
    g.fillStyle = '#c9b184'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { g.strokeStyle = `rgba(120,92,52,${0.18 + rnd(y) * 0.25})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + rnd(y + 1) * 2); g.stroke(); }
    for (let x = 0; x < w; x += 4) { g.strokeStyle = `rgba(250,235,190,${0.1 + rnd(x + 7) * 0.2})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + rnd(x + 3) * 2, h); g.stroke(); }
  }, [1, 1]);

  // ---------- the bucket trap ----------
  function bucketTrap(o) {
    const root = new T.Group(), wood = M('#ffffff', { map: woodTex(), roughness: 0.8 });
    const steel = M('#b9c0cc', { metalness: 0.75, roughness: 0.32 }), rope = M('#d8c08a', { roughness: 0.95 });
    const H = o.h || 5.6, SP = o.span || 2.3;
    [-SP, SP].forEach(sx => {
      mesh(new T.CylinderGeometry(0.17, 0.2, H, 14), wood, root).position.set(sx, H / 2, 0);
      mesh(new T.BoxGeometry(0.9, 0.12, 0.9), wood, root).position.set(sx, 0.06, 0);
      const br = mesh(new T.BoxGeometry(0.14, 1.5, 0.14), wood, root); br.position.set(sx * 0.82, H - 0.85, 0); br.rotation.z = sx > 0 ? 0.74 : -0.74;
    });
    mesh(new T.BoxGeometry(SP * 2 + 0.6, 0.3, 0.3), wood, root).position.set(0, H, 0);
    const pul = mesh(new T.CylinderGeometry(0.2, 0.2, 0.12, 20), steel, root); pul.rotation.x = Math.PI / 2; pul.position.set(0, H - 0.34, 0);
    mesh(new T.BoxGeometry(0.06, 0.5, 0.2), steel, root).position.set(0, H - 0.12, 0);
    // swinging part: pivot at the pulley
    const swing = new T.Group(); swing.position.set(0, H - 0.34, 0); root.add(swing);
    const BY = o.by || 3.15;            // bucket rim height above the ground
    const ropeLen = (H - 0.34) - (BY + 0.55);
    const r1 = mesh(new T.CylinderGeometry(0.03, 0.03, ropeLen, 8), rope, swing); r1.position.set(0, -ropeLen / 2, 0);
    // bucket: pivot at the front rim so it tips forward (towards +z)
    const piv = new T.Group(); piv.position.set(0, -(H - 0.34) + BY, 0.42); swing.add(piv);
    const prof = [[0.26, 0], [0.4, 0], [0.43, 0.04], [0.5, 0.62], [0.53, 0.66], [0.5, 0.66], [0.47, 0.6], [0.4, 0.06], [0.26, 0.04]].map(p => new T.Vector2(p[0], p[1]));
    const bodyTex = tex(256, 128, (g, w, h) => {
      g.fillStyle = '#c9d0dc'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${rnd(i) * 0.1})`; g.fillRect(rnd(i + 5) * w, 0, 2, h); }
      g.fillStyle = '#7b5cf0'; g.fillRect(0, 34, w, 60); g.fillStyle = '#ffffff'; g.font = '700 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PURPLE PAINT', w / 2, 66);
    }, [1, 1]);
    const body = mesh(new T.LatheGeometry(prof.map(p => new T.Vector2(p.x, p.y - 0.0)), 36), M('#ffffff', { map: bodyTex, metalness: 0.5, roughness: 0.42, side: T.DoubleSide }), piv);
    body.position.set(0, -0.62, -0.42 + 0.0); // rim front at the pivot
    const paintMat = M('#7b2ff0', { roughness: 0.18, metalness: 0.0, emissive: '#2a0a60', emissiveIntensity: 0.25 });
    const surf = mesh(new T.CircleGeometry(0.46, 28), paintMat, body); surf.rotation.x = -Math.PI / 2; surf.position.set(0, 0.52, 0);
    // handle: half ring over the top, joined to the rope
    const hdl = mesh(new T.TorusGeometry(0.5, 0.025, 8, 28, Math.PI), steel, body); hdl.position.set(0, 0.66, 0); hdl.rotation.z = 0;
    // stream, drops and puddle (world-aligned in the root)
    const streamMat = M('#8a45ff', { roughness: 0.15, emissive: '#3a1090', emissiveIntensity: 0.3 });
    const stream = mesh(new T.CylinderGeometry(0.11, 0.09, 1, 14), streamMat, root); stream.visible = false;
    const drops = []; for (let i = 0; i < 12; i++) { const d = mesh(new T.SphereGeometry(0.07 + rnd(i) * 0.06, 10, 8), streamMat, root); d.visible = false; drops.push(d); }
    const pud = mesh(new T.CircleGeometry(1, 40), M('#7b2ff0', { roughness: 0.12, emissive: '#3a1090', emissiveIntensity: 0.25 }), root); pud.rotation.x = -Math.PI / 2; pud.position.y = 0.02; pud.visible = false;
    const st = { tilt: 0, sway: 0, t: 0 };
    const set = s => {
      Object.assign(st, { tilt: s.tilt || 0, sway: s.sway || 0, t: s.t || 0 });
      swing.rotation.z = st.sway * Math.sin(st.t * 2.2); swing.rotation.x = st.sway * 0.35 * Math.sin(st.t * 1.7 + 1);
      piv.rotation.x = st.tilt * 2.15; piv.rotation.z = -swing.rotation.z * 0.5;
      const pour = s.pour !== undefined ? s.pour : clamp((st.tilt - 0.42) / 0.3, 0, 1); surf.visible = !s.empty;
      // world position of the lip (front rim) in root space
      swing.updateMatrix(); piv.updateMatrix();
      const lip = new T.Vector3(0, 0, 0.1).applyMatrix4(piv.matrix).applyMatrix4(swing.matrix);
      stream.visible = pour > 0;
      if (pour > 0) { const top = lip.y, h = Math.max(0.2, top - 0.02); stream.scale.set(pour, h, pour); stream.position.set(lip.x, top - h / 2, lip.z + 0.06); }
      drops.forEach((d, i) => { const u = (st.t * 1.9 + i / drops.length) % 1; d.visible = pour > 0.3; d.position.set(lip.x + (rnd(i + 3) - 0.5) * 0.5 * u, lip.y * (1 - u * u) + 0.05, lip.z + 0.1 + (rnd(i + 8) - 0.5) * 0.5 * u); });
      const pk = s.puddle !== undefined ? s.puddle : clamp((st.tilt - 0.5) / 0.5, 0, 1); pud.visible = pk > 0; pud.scale.set(0.1 + pk * 1.15, 0.1 + pk * 0.95, 1); pud.position.set(lip.x, 0.02, lip.z + 0.1);
    };
    set({});
    return { group: root, set, groundY: 0, size: { H, SP } };
  }

  // ---------- a team flag ----------
  function flag(o) {
    const root = new T.Group(), col = o.col || '#16b8b0', ink = o.ink || '#ff7a59', H = o.h || 4.6;
    const steel = M('#c9ced8', { metalness: 0.8, roughness: 0.3 });
    mesh(new T.CylinderGeometry(0.05, 0.07, H, 12), steel, root).position.y = H / 2;
    mesh(new T.SphereGeometry(0.1, 14, 10), M('#ffd21f', { metalness: 0.7, roughness: 0.3 }), root).position.y = H + 0.08;
    mesh(new T.CylinderGeometry(0.28, 0.34, 0.16, 18), M('#555b6a', { roughness: 0.6 }), root).position.y = 0.08;
    const clothTex = tex(256, 160, (g, w, h) => {
      g.fillStyle = col; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${rnd(i) * 0.05})`; g.fillRect(0, rnd(i + 2) * h, w, 2); }
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = ink; g.font = '700 118px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#1b1038'; g.lineWidth = 10; g.strokeText(o.letter || 'D', w / 2, h / 2 + 6); g.fillText(o.letter || 'D', w / 2, h / 2 + 6);
    });
    const cw = o.w || 2.0, ch = 1.25, SX = 16, SY = 10;
    const geo = new T.PlaneGeometry(cw, ch, SX, SY);
    const cloth = mesh(geo, M('#ffffff', { map: clothTex, side: T.DoubleSide, roughness: 0.85 }), root); cloth.position.set(0, H - ch / 2 - 0.12, 0);
    const base = Array.from(geo.attributes.position.array);
    const set = s => {
      const t = s.t || 0, p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x0 = base[i * 3] + cw / 2, u = x0 / cw; p.setXYZ(i, base[i * 3] + cw / 2, base[i * 3 + 1], Math.sin(x0 * 3.2 - t * 3.4 + base[i * 3 + 1] * 1.3) * 0.16 * u); }
      p.needsUpdate = true; geo.computeVertexNormals();
    };
    set({});
    return { group: root, set, groundY: 0, size: { H } };
  }

  // ---------- sandbag wall ----------
  function sandbags(o) {
    const root = new T.Group(), n = o.n || 9, rows = o.rows || 3, R = o.r || 5, arc = o.arc || 1.2;
    const mat = M('#ffffff', { map: burlapTex(), roughness: 0.95 });
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
      const a = ((i + (r % 2) * 0.5) / n - 0.5) * arc, g = new T.SphereGeometry(1, 16, 10);
      const b = mesh(g, mat, root); b.scale.set(0.56, 0.2, 0.3);
      b.position.set(Math.sin(a) * R, 0.2 + r * 0.36, -Math.cos(a) * R + R); b.rotation.y = -a + (rnd(i + r * 11) - 0.5) * 0.16; b.rotation.z = (rnd(i + r * 7 + 1) - 0.5) * 0.12;
      const knot = mesh(new T.SphereGeometry(0.07, 8, 6), mat, root); knot.position.set(b.position.x + Math.cos(a) * 0.5, b.position.y + 0.03, b.position.z + Math.sin(a) * 0.5);
    }
    return { group: root, set() {}, groundY: 0, size: {} };
  }

  Object.assign(MVP.types, { bucketTrap, flag, sandbags });
})();
