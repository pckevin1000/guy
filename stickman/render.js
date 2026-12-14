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
  await page.addScriptTag({ content: fs.readFileSync(epFile, 'utf8') });
  const meta = await page.evaluate(() => window.META);
  if (!meta) { console.error('episode did not call episode()'); process.exit(1); }
  fs.writeFileSync(metaFile, JSON.stringify(meta));
  const grab = t => page.evaluate(t => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92).slice(23); }, t);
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
