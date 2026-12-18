// Shared by the Node plate renderer (mv_render.js) and the stickman engine (browser): the camera path of one Maravista shot.
// A shot has `cam: [{u, p:[x,y,z], yaw, pitch, fov}, ...]` with u from 0 to 1 over the length of the shot (Maravista world,
// three.js conventions: yaw turns about Y, pitch > 0 looks up, fov is vertical degrees).
(function (root) {
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const turn = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
  function camAt(shot, u) {
    const k = shot.cam; if (k.length === 1) return Object.assign({}, k[0]);
    u = Math.max(0, Math.min(1, u));
    let i = 0; while (i + 2 < k.length && u > k[i + 1].u) i++;
    const a = k[i], b = k[i + 1], f = sm((u - a.u) / Math.max(1e-6, b.u - a.u));
    return { u, p: [0, 1, 2].map(j => lerp(a.p[j], b.p[j], f)), yaw: a.yaw + turn(a.yaw, b.yaw) * f, pitch: lerp(a.pitch, b.pitch, f), fov: lerp(a.fov, b.fov, f) };
  }
  // the engine's camera for a Maravista camera: engine X = x, Z = -z, yaw = -yaw; gy = ground height under the actors
  function engineCam(cam, gy, cam_ctor, W, H) {
    const f = (H / 2) / Math.tan(cam.fov * Math.PI / 360);
    return cam_ctor({ x: cam.p[0], y: cam.p[1] - gy, z: -cam.p[2], yaw: -cam.yaw, pitch: cam.pitch, f: f, cy: H / 2, noBoost: true });
  }
  const api = { camAt, engineCam, sm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MVLIB = api;
})(typeof window !== 'undefined' ? window : globalThis);
