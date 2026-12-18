// Maravista shots inside the stickman engine (browser side). The plates come from mv_render.js, the camera path from the plan.
//   const m = mv('shotName', k);          // k = progress through the shot (0..1), the same k the shot gets
//   bg: x => mvPlate(x, m)                // draws the rendered plate (blends two frames of a moving shot), sets the rim light
//   fg: x => mvActor(x, m, 'dave', {...}) // stands an actor on the mark 'dave' of the plan
// Engine world = Maravista world with X = x, Z = -z, yaw = -yaw and the ground at y = 0 (gy = ground height of the first mark).
function mv(name, k) {
  const shot = window.MVPLAN.shots.find(s => s.name === name); if (!shot) throw new Error('no Maravista shot ' + name);
  const marks = (window.MVMARKS || {})[name] || {}, first = Object.values(marks)[0];
  const gy = shot.gy !== undefined ? shot.gy : (first ? first[2] : 0);
  const cm = MVLIB.camAt(shot, k);
  return { name, shot, cm, gy, k, c: MVLIB.engineCam(cm, gy, cam, W, H), marks };
}
function mvPlate(x, m) {
  const A = window.PLATE_A, B = window.PLATE_B, f = window.PLATE_F || 0;
  if (!A) { x.fillStyle = '#556'; x.fillRect(0, 0, W, H); return; }
  x.drawImage(A, 0, 0, W, H);
  if (B && f > 0.02) { x.globalAlpha = f; x.drawImage(B, 0, 0, W, H); x.globalAlpha = 1; }
  const sc = (window.MVPLAN.scenes || {})[m.shot.scene] || {}; RIM = m.shot.rim || sc.rim || null;
}
// where a mark stands: engine x, z and the height of the ground there, relative to the shot's ground
function mvAt(m, mark) { const p = m.marks[mark]; if (!p) throw new Error('no mark ' + mark + ' in ' + m.name); return { x: p[0], z: -p[1], y: p[2] - m.gy }; }
function mvActor(x, m, mark, o = {}, dx = 0, dz = 0) { const p = mvAt(m, mark); actor(x, m.c, p.x + dx, p.z + dz, o, p.y); return p; }
// a flat soft shadow at a mark (for props drawn by the episode)
function mvScreen(m, mark, h = 0) { const p = mvAt(m, mark); return proj(m.c, [p.x, p.y + h, p.z]); }

// a point of the world as an engine position: [x, y, z] (y relative to the shot's ground)
function mvPos(m, wx, wz, wy = 0) { return [wx, wy, -wz]; }
// something that rolls through the shot, from mark a to mark b (u 0..1), drawn by fn(g) in a billboard
function mvBillboard(x, m, mark, fn, dx = 0, dy = 0, dz = 0) { const p = mvAt(m, mark); billboard(x, m.c, [p.x + dx, p.y + dy, p.z + dz], fn); }
