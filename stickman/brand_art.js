// Channel art (banner 2048x1152, profile picture 800x800) made from the owner's Maravista set plus the stickman engine.
// usage: node brand_art.js spec.json
// spec: { out, W, H, plate:{place, light, p:[x,y,z], yaw, pitch, fov}, rim, actors:[{style, d, s, o:{...}}],
//         overlay:'banner'|'none', crop:[x,y,w,h]|null, final:[w,h]|null, quality }
//   d and s = metres ahead of / to the right of the camera (like the marks in an episode plan), o = actor options (pose, mood, look...).
// Step 1 renders the 3D plate in 16:9 with the Maravista API (software WebGL, a few seconds), step 2 draws the characters on it
// with the engine (W and H of the engine are replaced by the size of the picture), step 3 adds the text.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const { W, H, plate: pl } = spec;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // ---- 1. the plate ----
  const mvp = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  mvp.on('pageerror', e => console.error('PAGEERR', String(e).slice(0, 200)));
  await mvp.goto('file://' + path.resolve(__dirname, 'maravista/Maravista_Studio_V3.html') + '#inspect', { waitUntil: 'load', timeout: 180000 });
  await mvp.waitForFunction(() => window.VCS && window.VCS.ready, null, { timeout: 240000 });
  const F = [-Math.sin(pl.yaw), -Math.cos(pl.yaw)], R = [Math.cos(pl.yaw), -Math.sin(pl.yaw)];
  const marks = spec.actors.map(a => [pl.p[0] + F[0] * a.d + R[0] * a.s, pl.p[2] + F[1] * a.d + R[1] * a.s]);
  const plateW = spec.plateWidth || Math.max(W, Math.round(H * 16 / 9));
  const res = await mvp.evaluate(([pl, marks, plateW]) => {
    const V = window.VCS; V.setPaused(true); V.portrait(false); V.go(pl.place); V.configure({ weather: 0, traffic: false, freeze: true, walk: false });
    V.light(pl.light === undefined ? 4 : pl.light); V.setPaused(true); V.portrait(false); V.refresh();
    V.move({ p: pl.p, yaw: pl.yaw, pitch: pl.pitch, fov: pl.fov }); V.render(0);
    const d = V.exportFrame({ width: plateW, type: 'image/jpeg', quality: 0.95 });
    return { d, g: marks.map(([x, z]) => V.groundAt(x, z, 2)) };
  }, [pl, marks, plateW]);
  await mvp.close();
  const PW = plateW, PH = Math.round(plateW * 9 / 16);
  // ---- 2. characters and text ----
  const page = await browser.newPage({ viewport: { width: PW, height: PH } });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  const font = fs.readFileSync('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf').toString('base64');
  await page.setContent(`<html><head><style>@font-face{font-family:P;font-weight:700;src:url(data:font/ttf;base64,${font})}</style></head><body style="margin:0"><canvas id="c" width="${PW}" height="${PH}"></canvas></body></html>`);
  await page.evaluate(async () => { await document.fonts.load('700 90px P'); });
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8').replace('const W = 1080, H = 1920;', `const W = ${PW}, H = ${PH};`) });
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'mvlib.js'), 'utf8') });
  const dataUrl = await page.evaluate(async ([spec, res, marks, PW, PH]) => {
    const im = new Image(); im.src = res.d; await im.decode();
    main.drawImage(im, 0, 0, PW, PH);
    RIM = spec.rim || null;
    const pl = spec.plate, gy = res.g[0];
    const c = MVLIB.engineCam({ p: pl.p, yaw: pl.yaw, pitch: pl.pitch, fov: pl.fov }, gy, cam, PW, PH);
    spec.actors.forEach((a, i) => actor(main, c, marks[i][0], -marks[i][1], Object.assign({ style: a.style }, a.o || {}), res.g[i] - gy));

    (spec.flags || []).forEach(f => {
      const bx = marks[f.a][0] + f.off, bz = -marks[f.a][1], by = res.g[f.a] - gy, x = main;
      const P = (dx, h) => proj(c, [bx + dx, by + h, bz]);
      const b0 = P(0, 0), b1 = P(0, f.top);
      x.lineCap = 'round'; x.strokeStyle = '#171219'; x.lineWidth = 11; x.beginPath(); x.moveTo(b0[0], b0[1]); x.lineTo(b1[0], b1[1]); x.stroke();
      x.strokeStyle = '#f2e3c6'; x.lineWidth = 5; x.beginPath(); x.moveTo(b0[0], b0[1]); x.lineTo(b1[0], b1[1]); x.stroke();
      const n = 10, top = [], bot = [];
      for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(u * 3.2 + f.ph) * 0.045 * u; top.push(P(f.dir * u * f.len, f.top + w)); bot.push(P(f.dir * u * f.len, f.top - f.hgt + w)); }
      x.beginPath(); top.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); bot.slice().reverse().forEach(q => x.lineTo(q[0], q[1])); x.closePath();
      x.fillStyle = f.col; x.fill(); x.lineWidth = 8; x.lineJoin = 'round'; x.strokeStyle = '#171219'; x.stroke();
      const m0 = top[5], m1 = bot[5], fh = Math.abs(m1[1] - m0[1]);
      x.font = `700 ${fh * 0.5}px P`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = fh * 0.1; x.strokeStyle = '#171219'; x.strokeText(f.text, (m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2 + 3); x.fillStyle = '#fff'; x.fillText(f.text, (m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2 + 3);
      const kn = P(0, f.top + 0.04); x.fillStyle = '#ffd21f'; x.beginPath(); x.arc(kn[0], kn[1], 9, 0, 7); x.fill(); x.lineWidth = 4; x.stroke();
    });
    if (spec.overlay === 'banner') {
      const x = main, cx = PW / 2;
      // soft dark glow behind the text so it reads on any part of the picture
      const gl = x.createRadialGradient(cx, 560, 40, cx, 560, 480); gl.addColorStop(0, 'rgba(25,5,45,.55)'); gl.addColorStop(1, 'rgba(25,5,45,0)');
      x.fillStyle = gl; x.fillRect(0, 0, PW, PH);
      const bs = x.createLinearGradient(0, 760, 0, PH); bs.addColorStop(0, 'rgba(15,0,30,0)'); bs.addColorStop(1, 'rgba(15,0,30,.5)'); x.fillStyle = bs; x.fillRect(0, 760, PW, PH - 760);
      const fit = (txt, px, maxW) => { x.font = `700 ${px}px P`; const w = x.measureText(txt).width; return w > maxW ? px * maxW / w : px; };
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      // channel name, small
      let s1 = fit('VICE CITY STICKMAN', 40, 560); x.font = `700 ${s1}px P`; x.lineWidth = 10; x.strokeStyle = '#171219'; x.strokeText('VICE CITY STICKMAN', cx, 452); x.fillStyle = '#ffffff'; x.fillText('VICE CITY STICKMAN', cx, 452);
      // the title with a solid 3D edge
      const T = 'SUB WAR'; const s2 = fit(T, 190, 650); x.font = `700 ${s2}px P`;
      x.lineWidth = s2 * 0.17; x.strokeStyle = '#171219';
      for (let o = 14; o >= 0; o -= 2) { x.strokeText(T, cx, 548 + o); }
      x.fillStyle = '#e07b13'; x.fillText(T, cx, 548 + 12);
      x.strokeText(T, cx, 548); x.fillStyle = '#ffe04d'; x.fillText(T, cx, 548);
      // red subscribe button
      const B = 'SUBSCRIBE  &  PICK A TEAM'; const s3 = fit(B, 38, 640); x.font = `700 ${s3}px P`; const bw = x.measureText(B).width + 70, bh = 68, by = 672;
      x.fillStyle = '#e8262f'; x.beginPath(); x.roundRect(cx - bw / 2, by - bh / 2, bw, bh, bh / 2); x.fill(); x.lineWidth = 8; x.strokeStyle = '#171219'; x.stroke();
      x.fillStyle = '#fff'; x.fillText(B, cx, by + 2);
    }
    const out = document.createElement('canvas');
    const cr = spec.crop || [0, 0, PW, PH], fin = spec.final || [cr[2], cr[3]];
    out.width = fin[0]; out.height = fin[1]; const ox = out.getContext('2d'); ox.imageSmoothingQuality = 'high';
    ox.drawImage(document.getElementById('c'), cr[0], cr[1], cr[2], cr[3], 0, 0, fin[0], fin[1]);
    return out.toDataURL(spec.out.endsWith('.png') ? 'image/png' : 'image/jpeg', spec.quality || 0.93);
  }, [spec, res, marks, PW, PH]);
  fs.mkdirSync(path.dirname(spec.out), { recursive: true });
  fs.writeFileSync(spec.out, Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log('wrote', spec.out, fs.statSync(spec.out).size, 'bytes; ground', res.g.map(v => +v.toFixed(2)).join(','));
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
