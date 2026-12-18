// Look around in Maravista: one default view per place, as a contact sheet.  usage: node mv_scout.js out.png CODE [CODE ...]
// (each place is shown from its own start camera, portrait 9:16, light 0-4 with env MV_LIGHT, default 4 = sunset)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [out, ...codes] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(__dirname, 'maravista/Maravista_Studio_V3.html') + '#inspect', { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.VCS && window.VCS.ready, null, { timeout: 240000 });
  await page.evaluate(() => { window.VCS.setPaused(true); window.VCS.portrait(true); });
  const dir = fs.mkdtempSync('/tmp/mvscout_'); const files = [];
  for (const code of codes) {
    const b64 = await page.evaluate(([code, light]) => { const V = window.VCS; V.go(code); V.configure({ traffic: false, freeze: true }); V.light(light); V.setPaused(true); V.refresh(); V.render(0.02); V.render(0.02); const p = V.camera.position.toArray().map(v => +v.toFixed(2)); window.__p = p; return document.getElementById('view').toDataURL('image/jpeg', 0.85).slice(23); }, [code, parseInt(process.env.MV_LIGHT || '4')]);
    const info = await page.evaluate(() => { const V = window.VCS; return { p: V.camera.position.toArray().map(v => +v.toFixed(2)), fov: V.camera.fov, rot: [V.camera.rotation.x, V.camera.rotation.y].map(v => +v.toFixed(3)) }; });
    const f = path.join(dir, code + '.jpg'); fs.writeFileSync(f, Buffer.from(b64, 'base64')); files.push([code, f]); console.log(code, JSON.stringify(info));
  }
  await browser.close();
  require('child_process').execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
files=${JSON.stringify(files)}
cols=min(6,len(files)); rows=(len(files)+cols-1)//cols; w,h=270,480
im=Image.new('RGB',(cols*w,rows*h),'white')
for i,(c,f) in enumerate(files):
    t=Image.open(f).resize((w,h)); d=ImageDraw.Draw(t); d.rectangle([0,0,60,18],fill='black'); d.text((4,4),c,fill='white'); im.paste(t,((i%cols)*w,(i//cols)*h))
im.save(${JSON.stringify(out)})
`]);
  console.log('sheet', out);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
