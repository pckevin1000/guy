// Thumbnail for the SUB WAR episodes (9:16): two big faces, VS, burning street. Few, big, bright things, so the eye
// knows where to look (vidIQ feedback the owner sent on 13 December 2026: too busy, dull colours, no focus).
// Own drawings and lettering only. Free. usage: node thumb_war.js <out.jpg> ["SUB WAR"] ["WHO WINS?"]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [out, big = 'SUB WAR', second = 'WHO WINS?'] = process.argv.slice(2);
  if (!out) { console.error('usage: node thumb_war.js <out.jpg> ["SUB WAR"] ["WHO WINS?"]'); process.exit(1); }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  const font = fs.readFileSync('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf').toString('base64');
  await page.setContent(`<html><head><style>@font-face{font-family:P;font-weight:700;src:url(data:font/ttf;base64,${font})}</style></head><body><canvas id="c" width="1080" height="1920"></canvas></body></html>`);
  await page.evaluate(async () => { await document.fonts.load('700 90px P'); });
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8') });
  const data = await page.evaluate(([big, second]) => {
    const c = cam({ x: 0, y: 1.45, z: 0, f: 1100 }), x = main;
    vice3d(lx, c, 3.1, { war: true });
    x.filter = 'blur(3px) saturate(1.4) brightness(1.15)'; x.drawImage(layer, 0, 0); x.filter = 'none';
    // team colours: teal half for Dave, purple half for Gio
    [[0, 'rgba(20,230,215,'], [1080, 'rgba(150,100,255,']].forEach(([px, col]) => { const g = x.createRadialGradient(px, 1150, 40, px, 1150, 900); g.addColorStop(0, col + '.6)'); g.addColorStop(1, col + '0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920); });
    // white glow around each figure so both stand out
    [[-0.5, { style: 'dave', pose: 'hips', mood: 'angry', look: [1, 0], tilt: 0.05 }], [0.5, { style: 'buddy', pose: 'hips', mood: 'angry', look: [-1, 0], tilt: -0.05 }]].forEach(([px, o]) => {
      const off = document.createElement('canvas'); off.width = 1080; off.height = 1920;
      actor(off.getContext('2d'), c, px, 2.22, Object.assign({ noShadow: true }, o));
      x.save(); x.shadowColor = '#fff'; x.shadowBlur = 48; x.drawImage(off, 0, 0); x.drawImage(off, 0, 0); x.restore(); x.drawImage(off, 0, 0);
    });
    const word = (s, px, py, size, col, rot = 0, max = 1000) => {
      x.save(); x.translate(px, py); x.rotate(rot); x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > max) x.scale(max / w, max / w);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.24; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore();
    };
    word(big, 540, 460, 230, '#ffe21f', -0.04);
    word(second, 540, 670, 150, '#ffffff', -0.04);
    x.save(); x.translate(540, 1350); star(x, 0, 0, 235, '#ff2f55', INK, 14, 0.2, 12); x.restore();
    word('VS', 540, 1360, 200, '#ffffff', -0.08);
    [['DAVE', 250, '#10b5ac'], ['GIO', 830, '#7b5cf0']].forEach(([s, px, col]) => { x.save(); x.translate(px, 1580); x.fillStyle = col; x.beginPath(); x.roundRect(-150, -68, 300, 136, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); x.restore(); word(s, px, 1586, 92, '#ffffff'); });
    return document.getElementById('c').toDataURL('image/jpeg', 0.92).slice(23);
  }, [big, second]);
  fs.writeFileSync(out, Buffer.from(data, 'base64'));
  await browser.close();
  console.log('thumb', out);
})();
