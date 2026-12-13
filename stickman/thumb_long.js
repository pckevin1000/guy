// Thumbnail for a LONG (16:9) video: big words on the left, our own stickman big on the right, sunset city behind.
// Own drawings and own lettering only: no official logos, no game characters, no art from others. Free (no vidIQ credits).
// Sample only (13 December 2026): the owner prefers the thumbnails he makes himself. Use this only if he asks for it,
// and never replace a thumbnail he placed.
// usage: node thumb_long.js <out.jpg> "<BIG WORD>" "<SECOND LINE>" [badge] [mood] [pose]
//   node thumb_long.js out/long_01_thumb.jpg "GTA 6" "REALLY BAD?"
//   node thumb_long.js out/long_02_thumb.jpg "GTA 6" "VS CYBERPUNK" "2/5" angry hips
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [out, big, second, badge = '', mood = 'shock', pose = 'panic'] = process.argv.slice(2);
  if (!out || !big || !second) { console.error('usage: node thumb_long.js <out.jpg> "<BIG WORD>" "<SECOND LINE>" [badge] [mood] [pose]'); process.exit(1); }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  const b64 = f => fs.readFileSync('/usr/share/fonts/truetype/google-fonts/' + f).toString('base64');
  await page.setContent(`<html><head><style>@font-face{font-family:P;font-weight:700;src:url(data:font/ttf;base64,${b64('Poppins-Bold.ttf')})}@font-face{font-family:A;src:url(data:font/ttf;base64,${b64('ofl/anton/Anton-Regular.ttf')})}</style></head><body><canvas id="c" width="1080" height="1920"></canvas></body></html>`);
  await page.evaluate(async () => { await document.fonts.load('700 90px P'); await document.fonts.load('90px A'); });
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8') });
  const data = await page.evaluate(o => {
    const TW = 1280, TH = 720;
    const cv2 = document.createElement('canvas'); cv2.width = TW; cv2.height = TH;
    const x = cv2.getContext('2d');
    // sky and sun
    const g = x.createLinearGradient(0, 0, 0, TH);
    [[0, '#241458'], [0.38, '#8a2f9e'], [0.68, '#ff4f86'], [1, '#ffb347']].forEach(s => g.addColorStop(s[0], s[1]));
    x.fillStyle = g; x.fillRect(0, 0, TW, TH);
    const sun = x.createRadialGradient(930, 360, 20, 930, 360, 520);
    sun.addColorStop(0, 'rgba(255,240,190,1)'); sun.addColorStop(0.45, 'rgba(255,190,90,.55)'); sun.addColorStop(1, 'rgba(255,150,100,0)');
    x.fillStyle = sun; x.fillRect(0, 0, TW, TH);
    // rays behind the character
    x.save(); x.translate(930, 340); x.fillStyle = 'rgba(255,255,255,.08)';
    for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(0, 0); x.lineTo(-90, -1100); x.lineTo(90, -1100); x.fill(); }
    x.restore();
    // skyline with lit windows
    for (let i = 0; i < 16; i++) {
      const bw = 70 + rnd(i) * 60, bx = i * 86 - 20, bh = 90 + rnd(i + 5) * 190;
      x.fillStyle = i % 2 ? '#3a1760' : '#4a1f70'; x.fillRect(bx, 610 - bh, bw, bh + 120);
      for (let r = 0; r < Math.floor(bh / 30); r++) for (let k = 0; k < Math.floor(bw / 22); k++) if (rnd(i * 31 + r * 7 + k) > 0.6) { x.fillStyle = ['#ffd21f', '#4fe3d8', '#ff9ec4'][(i + r + k) % 3]; x.fillRect(bx + 8 + k * 22, 620 - bh + r * 30, 9, 13); }
    }
    // road
    x.fillStyle = '#2b1440'; x.fillRect(0, 610, TW, 110);
    x.fillStyle = '#ffd21f'; for (let i = 0; i < 12; i++) x.fillRect(i * 120 + 20, 672, 66, 9);
    // palms (screen space)
    const palm2 = (px, py, s, seed) => {
      x.save(); x.translate(px, py); x.scale(s, -s);
      line(x, [[0, 0], [(rnd(seed) - 0.5) * 0.9, 2.2], [0.15, 4.2]], '#1a0b2e', 0.26);
      for (let i = 0; i < 7; i++) {
        const a = -0.5 + i * 0.66, L = 1.6 + rnd(seed + i * 3) * 0.5, h = 4.2, ex = 0.15 + Math.cos(a) * L, ey = h + Math.sin(a) * L * 0.6 - 0.3;
        x.beginPath(); x.moveTo(0.15, h); x.quadraticCurveTo(0.15 + Math.cos(a) * L * 0.5, h + Math.sin(a) * L * 0.6 + 0.6, ex, ey);
        x.quadraticCurveTo(0.15 + Math.cos(a) * L * 0.5, h + Math.sin(a) * L * 0.4 + 0.05, 0.15, h); x.fillStyle = '#1a0b2e'; x.fill();
      }
      x.restore();
    };
    palm2(40, 640, 105, 2); palm2(690, 640, 78, 7); palm2(1240, 660, 110, 4);
    // our own pink convertible on the road
    x.save(); x.translate(300 - 540, 0);
    car(x, cam({ x: 0, y: 1.5, z: -3, f: 900, cy: 505, noBoost: true }), { x: 0, z: 4.6, h: 0.22 });
    x.restore();
    // Dave huge in front (white glow so he pops off the background)
    const person = (px, feet, s, opts) => { x.save(); x.translate(px, feet); x.scale(s, -s); guy(x, opts); x.restore(); };
    x.save(); x.shadowColor = 'rgba(255,255,255,.95)'; x.shadowBlur = 36;
    const tmp = document.createElement('canvas'); tmp.width = TW; tmp.height = TH; const t = tmp.getContext('2d');
    t.save(); t.translate(1010, 1120); t.scale(490, -490); guy(t, { style: 'dave', pose: o.pose, mood: o.mood, look: [-0.7, 0] }); t.restore();
    x.drawImage(tmp, 0, 0); x.drawImage(tmp, 0, 0); x.restore();
    // words
    const fit = (text, size, max) => { x.font = `${size}px A`; const w = x.measureText(text).width; return w > max ? Math.floor(size * max / w) : size; };
    const word = (text, px, py, size, col, rot) => {
      x.save(); x.translate(px, py); x.rotate(rot); x.font = `${size}px A`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
      x.lineWidth = size * 0.16; x.strokeStyle = '#000'; x.strokeText(text, 8, 10); x.strokeText(text, 0, 0); x.fillStyle = col; x.fillText(text, 0, 0); x.restore();
    };
    const s1 = fit(o.big, 270, 650), s2 = fit(o.second, 150, 640);
    word(o.big, 52, 292, s1, '#ffe600', -0.035);
    x.save(); x.translate(52, 385); x.rotate(-0.035); x.font = `${s2}px A`; const w2 = x.measureText(o.second).width;
    x.fillStyle = '#e62117'; x.beginPath(); x.roundRect(-18, -s2 * 0.5, w2 + 52, s2 * 1.34, 22); x.fill(); x.lineWidth = 11; x.strokeStyle = '#000'; x.stroke(); x.restore();
    word(o.second, 60, 385 + s2 * 0.6, s2, '#ffffff', -0.035);
    if (o.badge) {
      x.save(); x.translate(1180, 100); x.rotate(0.08); x.fillStyle = '#ffe600'; x.beginPath(); x.roundRect(-85, -55, 170, 110, 24); x.fill(); x.lineWidth = 12; x.strokeStyle = '#000'; x.stroke();
      x.fillStyle = '#000'; x.font = '78px A'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.badge, 0, 6, 150); x.restore();
    }
    return cv2.toDataURL('image/jpeg', 0.92).slice(23);
  }, { big, second, badge, mood, pose });
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, Buffer.from(data, 'base64'));
  console.log('thumb', out, Math.round(fs.statSync(out).size / 1e3), 'KB');
  await browser.close();
})();
