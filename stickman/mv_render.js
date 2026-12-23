// Renders the background plates of an episode from the owner's own Maravista set (maravista/Maravista_Studio_V3.html, three.js,
// automation API window.VCS). Software WebGL: about 3 s a frame at 1080x1920, so moving shots are rendered at a low fps and
// still shots once.   usage: node mv_render.js plan.json outdir [shotName ...]   (env MV_SCALE=0.5 for quick looks)
// plan: { shots: [{ name, place:'BLV', light:0-4, weather:0-2, traffic:bool, freeze:bool, dur:seconds, fps:8,
//                   cam:[{u,p,yaw,pitch,fov}, ...], marks:{name:[x,z]} }] }   -> outdir/<name>/f_0000.jpg ... and outdir/marks.json
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { camAt } = require('./mvlib.js');
(async () => {
  const [planFile, outDir, ...only] = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
  const scale = parseFloat(process.env.MV_SCALE || '1');
  // MV_META = the meta.json make.py/render.js wrote: every shot gets the real length it has in the episode
  if (process.env.MV_META) { const meta = JSON.parse(fs.readFileSync(process.env.MV_META, 'utf8')); plan.shots.forEach(sh => { const i = meta.shots.findIndex(m => m.name === sh.name); if (i >= 0) sh.dur = (meta.shots[i + 1] ? meta.shots[i + 1].start : meta.dur) - meta.shots[i].start; }); }
  const Wp = Math.round(1080 * scale), Hp = Math.round(1920 * scale);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: Wp, height: Hp }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGEERR', String(e).slice(0, 300)));
  await page.goto('file://' + path.resolve(__dirname, plan.html || 'maravista/Maravista_Studio_V3.html') + '#inspect', { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.VCS && window.VCS.ready, null, { timeout: 240000 });
  await page.evaluate(() => { const V = window.VCS; V.setPaused(true); V.portrait(true); });
  for (const pf of (plan.propJs || ['mv_props.js', 'mv_props_interior.js'])) { const fp = path.resolve(__dirname, pf); if (fs.existsSync(fp)) await page.addScriptTag({ path: fp }); }
  fs.mkdirSync(outDir, { recursive: true });
  const marksFile = path.join(outDir, 'marks.json');
  const marks = fs.existsSync(marksFile) ? JSON.parse(fs.readFileSync(marksFile, 'utf8')) : {};
  // scenes: { name: {place, light, weather, traffic, freeze, rim, anchor:{p,yaw}, marks:{ name: [x,z] | {d,s} }} }; {d,s} = metres ahead
  // of / to the right of the anchor camera. A shot with scene:'name' inherits everything and may override it.
  const resolveMarks = (m, anchor) => Object.fromEntries(Object.entries(m || {}).map(([k, v]) => {
    if (Array.isArray(v)) return [k, v];   // [x, z] or [x, z, y] (y overrides the ground height, for sets built in the air)
    const F = [-Math.sin(anchor.yaw), -Math.cos(anchor.yaw)], R = [Math.cos(anchor.yaw), -Math.sin(anchor.yaw)];
    return [k, [anchor.p[0] + F[0] * v.d + R[0] * v.s, anchor.p[2] + F[1] * v.d + R[1] * v.s]];
  }));
  for (const base of plan.shots) {
    const sc = (plan.scenes || {})[base.scene] || {};
    const shot = Object.assign({}, sc, base); shot.marks = resolveMarks(Object.assign({}, sc.marks, base.marks), shot.anchor || sc.anchor || { p: shot.cam[0].p, yaw: shot.cam[0].yaw });
    if (only.length && !only.includes(shot.name)) continue;
    const sz = shot.scale || scale;
    await page.setViewportSize({ width: Math.round(1080 * sz), height: Math.round(1920 * sz) });
    await page.evaluate(() => { window.dispatchEvent(new Event('resize')); window.VCS.portrait(true); });
    const t0 = Date.now();
    await page.evaluate(s => {
      const V = window.VCS; if (window.MVP) window.MVP.unmount();
      V.go(s.place); V.configure({ weather: s.weather || 0, traffic: !!s.traffic, freeze: !!s.freeze, walk: false });
      V.light(s.light === undefined ? 4 : s.light); V.setPaused(true); V.portrait(true); V.refresh();
    }, shot);
    if (shot.props && shot.props.length) await page.evaluate(([sp, an, iso]) => { window.MVP.unmount(); window.MVP.mount(sp, an, iso); }, [shot.props, shot.anchor || { p: shot.cam[0].p, yaw: shot.cam[0].yaw }, shot.isolate || null]);
    else await page.evaluate(() => window.MVP && window.MVP.unmount());
    // ground heights under the marks (where the actors stand)
    marks[shot.name] = await page.evaluate(m => Object.fromEntries(Object.entries(m || {}).map(([k, [x, z, y]]) => [k, [x, z, y !== undefined ? y : window.VCS.groundAt(x, z, 2)]])), shot.marks);
    const still = shot.cam.length === 1 || shot.still;
    const n = still ? 1 : Math.max(2, Math.ceil(shot.dur * (shot.fps || 8)) + 1);
    const dir = path.join(outDir, shot.name); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < n; i++) {
      const c = camAt(shot, n === 1 ? 0 : i / (n - 1));
      const b64 = await page.evaluate(([c, dt, u]) => { const V = window.VCS; V.move({ p: c.p, yaw: c.yaw, pitch: c.pitch, fov: c.fov }); if (window.MVP) window.MVP.tick(u); V.render(dt); return document.getElementById('view').toDataURL('image/jpeg', 0.9).slice(23); }, [c, 1 / (shot.fps || 8), n === 1 ? 0 : i / (n - 1)]);
      fs.writeFileSync(path.join(dir, `f_${String(i).padStart(4, '0')}.jpg`), Buffer.from(b64, 'base64'));
    }
    fs.writeFileSync(path.join(dir, 'info.json'), JSON.stringify({ n, still: n === 1, fps: shot.fps || 8, dur: shot.dur }));
    console.log(shot.name, shot.place, n + ' frames', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  }
  fs.writeFileSync(marksFile, JSON.stringify(marks, null, 1));
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
