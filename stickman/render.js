// usage: node render.js <episode.js> <timings.json|-> <meta.json> video <out.mp4>
//        node render.js <episode.js> <timings.json|-> <meta.json> stills <dir> <t> [t ...]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
(async () => {
  const [epFile, timings, metaFile, mode, out, ...times] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  const font = fs.readFileSync('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf').toString('base64');
  await page.setContent(`<html><head><style>@font-face{font-family:P;font-weight:700;src:url(data:font/ttf;base64,${font})}</style></head><body style="margin:0"><canvas id="c" width="1080" height="1920"></canvas></body></html>`);
  await page.evaluate(async () => { await document.fonts.load('700 90px P'); });
  if (timings !== '-') await page.addScriptTag({ content: 'window.TIMINGS=' + fs.readFileSync(timings, 'utf8') });
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8') });
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'worlds.js'), 'utf8') });
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'story.js'), 'utf8') });
  // Maravista plates (optional): MV_PLAN = plan.json, MV_PLATES = the folder mv_render.js wrote
  const MV_PLAN = process.env.MV_PLAN, MV_PLATES = process.env.MV_PLATES;
  if (MV_PLAN) {
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'mvlib.js'), 'utf8') });
    await page.addScriptTag({ content: 'window.MVPLAN=' + fs.readFileSync(MV_PLAN, 'utf8') });
    const mf = path.join(MV_PLATES, 'marks.json');
    await page.addScriptTag({ content: 'window.MVMARKS=' + (fs.existsSync(mf) ? fs.readFileSync(mf, 'utf8') : '{}') });
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'mv.js'), 'utf8') });
  }
  await page.addScriptTag({ content: fs.readFileSync(epFile, 'utf8') });
  if (process.env.THUMB_TITLE) await page.evaluate(t => { window.THUMB_TITLE = t; }, process.env.THUMB_TITLE);
  const meta = await page.evaluate(() => window.META);
  if (!meta) { console.error('episode did not call episode()'); process.exit(1); }
  fs.writeFileSync(metaFile, JSON.stringify(meta));
  // load the plate frame(s) of the shot that is on screen at time t (a moving shot blends two neighbouring frames)
  const have = new Set();
  const loadPlate = async t => {
    if (!MV_PLATES) return;
    const sh = meta.shots; let i = 0; while (i + 1 < sh.length && t >= sh[i + 1].start) i++;
    const end = sh[i + 1] ? sh[i + 1].start : meta.dur, dir = path.join(MV_PLATES, sh[i].plate || sh[i].name), inf = path.join(dir, 'info.json');
    if (!fs.existsSync(inf)) { await page.evaluate(() => { window.PLATE_A = null; window.PLATE_B = null; }); return; }
    const info = JSON.parse(fs.readFileSync(inf, 'utf8'));
    const pos = info.still ? 0 : Math.max(0, Math.min(1, (t - sh[i].start) / (end - sh[i].start))) * (info.n - 1);
    const a = Math.floor(pos), b = Math.min(info.n - 1, a + 1), f = pos - a;
    const need = [a, b].map(j => path.join(dir, `f_${String(j).padStart(4, '0')}.jpg`));
    for (const file of need) if (!have.has(file)) {
      await page.evaluate(async ([file, b64]) => { const im = new Image(); im.src = 'data:image/jpeg;base64,' + b64; await im.decode(); (window.PL = window.PL || {})[file] = im; }, [file, fs.readFileSync(file).toString('base64')]);
      have.add(file);
    }
    await page.evaluate(([fa, fb, f, keep]) => { window.PLATE_A = window.PL[fa]; window.PLATE_B = window.PL[fb]; window.PLATE_F = f; for (const k of Object.keys(window.PL)) if (!keep.includes(k)) delete window.PL[k]; }, [need[0], need[1], f, need]);
    for (const k of [...have]) if (!need.includes(k)) have.delete(k);
  };
  // Optional TV track (tvtrack.py): TV_FRAMES = folder with tv_00000.jpg ... at 30 fps. The frame for time t is put in window.TVF
  // (an Image, 854x480) for the episode to draw on a TV screen. Without TV_FRAMES nothing changes.
  const TV = process.env.TV_FRAMES; let tvLast = -1;
  const nTV = TV ? fs.readdirSync(TV).filter(f => /^tv_\d+\.jpg$/.test(f)).length : 0;
  const loadTv = async t => {
    if (!TV || !nTV) return;
    const idx = Math.max(0, Math.min(nTV - 1, Math.round(t * 30)));
    if (idx === tvLast) return; tvLast = idx;
    await page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/jpeg;base64,' + b64; await im.decode(); window.TVF = im; }, fs.readFileSync(path.join(TV, `tv_${String(idx).padStart(5, '0')}.jpg`)).toString('base64'));
  };
  const grab = async t => { await loadPlate(t); await loadTv(t); return page.evaluate(t => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92).slice(23); }, t); };
  if (mode === 'stills') {
    for (const t of times) fs.writeFileSync(path.join(out, `s_${t}.jpg`), Buffer.from(await grab(parseFloat(t)), 'base64'));
  } else {
    const fps = 30, n = Math.round(meta.dur * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) if (!ff.stdin.write(Buffer.from(await grab(i / fps), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  console.log('dur', meta.dur.toFixed(2), meta.shots.map(s => s.name + '@' + s.start.toFixed(2)).join(' '));
  await browser.close();
})();
