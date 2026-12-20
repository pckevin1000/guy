// Episode 008: 20 MILLION VIEWS (20 December 2026). Series "Dave becomes a YouTuber" (owner yes, 18 Dec), part 2: what YouTube asks before it pays.
// FACTS (YouTube Blog, "YouTube Partner Program updates", dated 10 Aug 2026, read 20 Dec; the Help Center page could not be opened, so only
// the blog is quoted): the new terms take effect on 1 Feb 2027; new creators applying for the program need 8,000 qualified watch hours in the
// last 365 days OR 20 million qualified Shorts views in the last 90 days. Own channel numbers (Windsor, 20 Dec): Dave's Shorts have about 1,200
// views each (1,190 to 1,464), the channel has 48 subscribers. Maths: 20,000,000 / 1,200 = 16,667 Shorts = 185 a day for 90 days;
// 8,000 hours / 24 = 333 days of non-stop watching. Made in Maravista: the HOTEL lobby (hook, facts, ask, loop), the BLV boulevard (plan one)
// and the PALM square (the two doors). New this time: a views pill that grows by one on the last beat (loop), doors with labels,
// spinning clock, flipping calendar, 36 shots (average under 2 s), three DIFFERENT comment triggers (guess the number, pick a door, one word).
// Voices from episode 008 on: narrator George, Dave Liam, Gio (one dialogue track).

const TEXT = 'YouTube\'s new price for ad money: twenty million Shorts views. Twenty MILLION?! From February first. For new creators. Or eight thousand watch hours. In one year. Dave, your Shorts get about twelve hundred views. Guess how many Shorts a day that is. Type your number. Ten? A hundred and eighty-five. Every day. For ninety days. Dave has three plans. Plan three is the weird one. Plan one: Shorts at breakfast, lunch and dinner. I\'m so tired. Plan two: the other door. Eight thousand hours. That\'s three hundred thirty-three days of watching. Non-stop. No sleeping?! Which door is worse? One: twenty million views. Two: non-stop watching. Type one or two. Plan three. Hello, you! One viewer is a start. One: subscribe. Two: type your door. Three: send this to one friend. Type one word, and Dave might do it.';
const WL = TEXT.split(/\s+/).map(w => w.toLowerCase().replace(/[^a-z0-9]/g, ''));
const WI = (p, n = 1) => { const q = p.toLowerCase().split(' ').map(w => w.replace(/[^a-z0-9]/g, '')).filter(Boolean); for (let i = 0; i + q.length <= WL.length; i++) if (q.every((w, j) => WL[i + j] === w) && --n === 0) return i; throw new Error('no phrase ' + p); };

const pop = (t, t0, d = 0.18) => clamp((t - t0) / d);
const dim = (x, a) => { x.fillStyle = `rgba(14,4,34,${a})`; x.fillRect(0, 0, W, H); };

function txt(x, s, px, py, size, col, k = 1, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.font = `700 ${size}px P`; const w = x.measureText(s).width; if (w > 960) x.scale(960 / w, 960 / w);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = '#000'; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); x.textBaseline = 'alphabetic';
}
const gio = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'buddy' }, o), dx, dz);
const dave = (x, m, mark, o, dx, dz) => mvActor(x, m, mark, Object.assign({ style: 'dave' }, o), dx, dz);
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// the views pill: DAVE'S VIEWS 1,190 (grows to 1,191 on the last beat)
function pill(x, px, py, n, col, k = 1, scale = 1, bump = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); const sc = back(k) * scale * (1 + 0.1 * bump); x.scale(sc, sc);
  x.beginPath(); x.roundRect(-300, -110, 600, 220, 46); x.fillStyle = '#14101f'; x.fill(); x.lineWidth = 12; x.strokeStyle = col; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#c9c2e8'; x.font = '700 44px P'; x.fillText('DAVE\'S SHORT VIEWS', 0, -62);
  x.fillStyle = col; x.font = '700 124px P'; x.fillText(fmt(n), 0, 28); x.restore(); x.textBaseline = 'alphabetic';
}
// a calendar page
function calendar(x, px, py, top, big, small, k, rot = 0, s = 1) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k) * s; x.scale(sc, sc);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-190, -210, 380, 420, 34); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  x.fillStyle = '#e8263f'; x.beginPath(); x.roundRect(-190, -210, 380, 112, [34, 34, 0, 0]); x.fill(); x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 62px P'; x.fillText(top, 0, -152);
  x.fillStyle = INK; x.font = '700 ' + (big.length > 3 ? 130 : 190) + 'px P'; x.fillText(big, 0, -6, 340); x.font = '700 54px P'; x.fillText(small, 0, 140, 340);
  x.restore(); x.textBaseline = 'alphabetic';
}
// a spinning clock face
function clock(x, px, py, r, t, k) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); const sc = back(k); x.scale(sc, sc);
  ell(x, 0, 0, r, r, '#fff', INK, 14);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(x, [[Math.sin(a) * r * 0.8, -Math.cos(a) * r * 0.8], [Math.sin(a) * r * 0.92, -Math.cos(a) * r * 0.92]], INK, 8); }
  const hh = t * 6, mm = t * 60;
  line(x, [[0, 0], [Math.sin(mm) * r * 0.78, -Math.cos(mm) * r * 0.78]], '#e8263f', 9); line(x, [[0, 0], [Math.sin(hh) * r * 0.5, -Math.cos(hh) * r * 0.5]], INK, 14);
  ell(x, 0, 0, 14, 14, INK, INK, 2); x.restore();
}
function door(x, px, py, col, label, sub, k, t = 0, open = 0, scale = 1) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); const sc = back(k) * scale; x.scale(sc, sc);
  x.fillStyle = '#2a1840'; x.beginPath(); x.roundRect(-150, -330, 300, 660, [150, 150, 12, 12]); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  const w = 270 * (1 - 0.45 * open);
  x.fillStyle = col; x.beginPath(); x.roundRect(-135, -315, w, 630, [135, 135, 8, 8]); x.fill(); x.stroke();
  ell(x, w - 190, 20, 16, 16, '#ffd21f', INK, 6);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.lineJoin = 'round'; x.font = '700 70px P'; x.lineWidth = 14; x.strokeStyle = INK; x.strokeText(label, 0, -170); x.fillText(label, 0, -170);
  if (sub) { x.font = '700 40px P'; x.strokeText(sub, 0, -90, 250); x.fillText(sub, 0, -90, 250); }
  x.restore(); x.textBaseline = 'alphabetic';
}
function phoneIcon(x, px, py, n, k, rot = 0) {
  if (k <= 0) return;
  x.save(); x.translate(px, py); x.rotate(rot); const sc = back(k); x.scale(sc, sc);
  x.fillStyle = '#14101f'; x.beginPath(); x.roundRect(-95, -165, 190, 330, 30); x.fill(); x.lineWidth = 9; x.strokeStyle = '#7ff0e6'; x.stroke();
  ell(x, 0, -55, 46, 46, '#ffd21f', INK, 6); path(x, [[-14, -78], [-14, -32], [26, -55]], '#e8263f', INK, 5);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 44px P'; x.fillText(fmt(n), 0, 60); x.font = '700 28px P'; x.fillStyle = '#c9c2e8'; x.fillText('views', 0, 105);
  x.restore(); x.textBaseline = 'alphabetic';
}
function step(x, n, s1, s2, k) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, 430); x.scale(sc, sc);
  x.fillStyle = 'rgba(16,12,28,.93)'; x.beginPath(); x.roundRect(-470, -175, 940, 350, 50); x.fill(); x.lineWidth = 13; x.strokeStyle = '#ffd21f'; x.stroke();
  ell(x, -325, 0, 108, 108, '#ffd21f', INK, 12);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = INK; x.font = '700 140px P'; x.fillText(String(n), -325, 10);
  x.fillStyle = '#fff'; x.font = '700 88px P'; x.fillText(s1, 120, s2 ? -55 : 4, 610);
  if (s2) { x.fillStyle = '#4ff0e0'; x.fillText(s2, 120, 62, 610); }
  x.restore(); x.textBaseline = 'alphabetic';
}
function commentBox(x, typed, k, t, py = 800) {
  if (k <= 0) return;
  const sc = back(k); x.save(); x.translate(540, py); x.scale(sc, sc);
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-440, -110, 880, 220, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
  ell(x, -330, 0, 62, 62, '#7b5cf0', INK, 8); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 60px P'; x.fillText('?', -330, 4);
  x.textAlign = 'left'; x.fillStyle = typed ? INK : '#9a96a8'; x.font = '700 76px P'; x.fillText(typed || 'Add a comment...', -240, 6, 640);
  if (Math.sin(t * 9) > 0) { const w = Math.min(640, x.measureText(typed).width); x.fillStyle = '#2f6fe0'; x.fillRect(-232 + w, -44, 8, 88); }
  x.restore(); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
}
function plane(x, px, py, s, rot) {
  x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s);
  path(x, [[-150, 10], [160, -90], [30, 120], [-10, 40]], '#ffffff', INK, 12); path(x, [[-10, 40], [160, -90], [-30, 90]], '#cfe2ff', INK, 9);
  x.restore();
}
// the typed text of a comment box: grows letter by letter from time t0
const typed = (full, t, t0, dur = 0.7) => full.slice(0, Math.floor(clamp((t - t0) / dur) * full.length));

const SH = (name, from, f, o = {}) => Object.assign({ from, name, draw(t, lt, k) { const m = mv(name, k); return { c: m.c, bg: x => mvPlate(x, m), fg: x => f(x, m, t, lt, k) }; } }, o);
const shake = (t, a = 0.03, sp = 22) => Math.sin(t * sp) * a;
const Z = 'twenty million'; // helper for readability

episode({
  title: '20 MILLION\nVIEWS?',
  titleEnd: 2.6,
  tail: 0.55,
  maxWords: 2,
  maxChars: 14,
  text: TEXT,
  colors: [['Plan three is the weird one', '#cdb4ff'], ['Type your number', '#7ff0e6'], ['Type one or two', '#7ff0e6'], ['Type one word, and Dave might do it', '#7ff0e6'], ['Which door is worse', '#ffb3b3']],
  shots: [
    // ----- hook and the facts (HOTEL lobby) -----
    SH('hook', 0, (x, m, t, lt, k) => { dave(x, m, 'dave', { pose: 'present', mood: t > 1.6 ? 'shock' : 'worried', look: [0, 0.1], bob: Math.abs(Math.sin(t * 7)) * 0.04 }); pill(x, 540, 1150, 1190, '#ff6b6b', pop(t, 0.05, 0.01), 0.82); }),
    SH('sign', WI('million Shorts'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'panic', mood: 'shock', look: [0, 0.1] }); const k = pop(t, at('million Shorts') - 0.1, 0.25); card(x, '20,000,000', 540, 560, 150, '#e8263f', '#fff', k, shake(t, 0.025, 18)); txt(x, 'SHORTS VIEWS', 540, 735, 70, '#ffe04d', pop(t, at('Shorts views')), 0.02); burst(x, 800, 880, 'WOW', 0.8, clamp((t - at('Shorts views')) / 0.5)); }),
    SH('shock', WI('Twenty MILLION', 2), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'panic', mood: 'shock', look: [0, 0.1], bob: Math.abs(Math.sin(t * 14)) * 0.05 }); txt(x, '20 MILLION?!', 540, 480, 140, '#ff5c5c', pop(t, at('Twenty MILLION', 2)), shake(t, 0.03, 25)); }),
    SH('gio1', WI('From February'), (x, m, t, lt) => { gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [-1, 0], tilt: -0.04 }); dave(x, m, 'dave', { pose: 'idle', mood: 'worried', look: [1, 0] }); calendar(x, 790, 640, 'FEB', '1', '2027', pop(t, at('February')), 0.07); }),
    SH('cal', WI('For new'), (x, m, t, lt) => { gio(x, m, 'gio', { pose: 'present', mood: 'smug' }); dave(x, m, 'dave', { pose: 'idle', mood: 'worried', look: [1, 0.1] }); card(x, 'NEW CREATORS', 540, 520, 96, '#4ff0e0', INK, pop(t, at('For new')), -0.03); card(x, 'ONLY', 540, 690, 80, '#ffd21f', INK, pop(t, at('creators')), 0.03); }),
    SH('clock', WI('Or eight'), (x, m, t, lt) => { gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [0, 0.2] }); clock(x, 540, 640, 170, t, pop(t, at('Or eight'), 0.25)); card(x, '8,000 WATCH HOURS', 540, 910, 70, '#ffd21f', INK, pop(t, at('eight thousand')), 0.03); }),
    SH('year', WI('In one year'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'idle', mood: 'worried', look: [0, 0.2] }); const u = clamp((t - at('In one year')) / 1.1), n = Math.max(1, Math.round(lerp(1, 365, ease(u)))); calendar(x, 540, 640, 'DAY', String(n), 'of 365', pop(t, at('In one year') - 0.05), -0.04 + shake(t, 0.01, 30)); }),
    SH('gio2', WI('Dave your'), (x, m, t, lt) => { gio(x, m, 'gio', { pose: 'point', mood: 'smug', look: [1, 0] }); dave(x, m, 'dave', { pose: 'idle', mood: 'worried', look: [-1, 0] }); [[290, 1257, 0], [540, 1190, 1], [790, 1243, 2]].forEach(([px, n, i]) => phoneIcon(x, px, 600, n, pop(t, at('Dave your') + 0.15 * i), [-0.08, 0.02, 0.08][i])); }),
    SH('phone', WI('about twelve'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'present', mood: 'worried', look: [0, 0.1], bob: Math.abs(Math.sin(t * 6)) * 0.03 }); txt(x, '~1,200', 540, 520, 200, '#ffe04d', pop(t, at('about twelve')), -0.04); txt(x, 'VIEWS EACH', 540, 690, 100, '#fff', pop(t, at('hundred views')), 0.03); }),
    SH('guess', WI('Guess how'), (x, m, t, lt) => { gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [0, 0.2] }); txt(x, 'HOW MANY', 540, 440, 120, '#ffe04d', pop(t, at('Guess how')), -0.03); txt(x, 'SHORTS A DAY?', 540, 590, 110, '#fff', pop(t, at('how many Shorts') + 0.1), 0.03); txt(x, '?', 250, 800, 150, '#7ff0e6', pop(t, at('a day that')), -0.2); txt(x, '?', 830, 800, 150, '#7ff0e6', pop(t, at('that is')), 0.2); }),
    SH('type1', WI('Type your number'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'hips', mood: 'worried', look: [0, 0.2] }); card(x, 'GUESS IN THE COMMENTS', 540, 480, 66, '#4ff0e0', INK, pop(t, at('Type your number')), -0.02); commentBox(x, typed('???', t, at('Type your number') + 0.4, 0.5), pop(t, at('Type your number') + 0.15), t, 700); }),
    SH('ten', WI('Ten'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'hips', mood: 'worried', look: [0, 0.3], tilt: shake(t, 0.03, 10) }); txt(x, 'TEN?', 540, 470, 190, '#fff', pop(t, at('Ten')), -0.05); }),
    SH('n185', WI('A hundred'), (x, m, t, lt) => { gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [0, 0.1] }); const k = pop(t, at('A hundred') + 0.05, 0.3); txt(x, '185', 540, 520, 330, '#ffe04d', k, shake(t, 0.02, 20)); txt(x, 'SHORTS A DAY', 540, 760, 92, '#ff5c5c', pop(t, at('A hundred') + 0.3), 0.02); if (t > at('A hundred') + 0.5) sparkle(x, 820, 380, 30, t); }),
    SH('everyday', WI('Every day'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'idle', mood: 'dizzy', look: [0, 0.2] }); txt(x, 'EVERY DAY', 540, 420, 120, '#ffe04d', pop(t, at('Every day')), -0.03); ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => { const k = pop(t, at('Every day') + 0.12 * i, 0.15); if (k > 0) { card(x, d, 150 + i * 130, 640, 54, i > 4 ? '#ff7a59' : '#fff', INK, k, 0); } }); }),
    SH('ninety', WI('For ninety'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'idle', mood: 'dizzy', look: [0, 0.2], tilt: shake(t, 0.04, 8) }); txt(x, '90 DAYS', 540, 400, 150, '#ff5c5c', pop(t, at('For ninety')), 0.03); const n = Math.round(clamp((t - at('For ninety')) / 0.8) * 90); for (let i = 0; i < n; i++) ell(x, 150 + (i % 15) * 56, 560 + Math.floor(i / 15) * 56, 20, 20, i % 2 ? '#ffd21f' : '#7ff0e6', INK, 4); }),
    // ----- plan one (BLV boulevard) -----
    SH('plans', WI('Dave has three'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'point', mood: 'smug', look: [0, 0.1] }); [1, 2, 3].forEach(i => card(x, 'PLAN ' + i, 200 + (i - 1) * 340, 560, 64, i === 3 ? '#cdb4ff' : '#fff', INK, pop(t, at('three plans') - 0.1 + i * 0.3), (i - 2) * 0.05)); }),
    SH('weird', WI('Plan three is'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'hips', mood: 'smug', look: [1, 0], shades: true }); txt(x, 'PLAN 3 = ???', 540, 470, 130, '#cdb4ff', pop(t, at('Plan three is')), shake(t, 0.03, 12)); txt(x, '?', 220, 700, 140, '#ffe04d', pop(t, at('weird')), -0.2); txt(x, '?', 860, 720, 140, '#ffe04d', pop(t, at('weird one')), 0.2); }),
    SH('p1', WI('Plan one'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'present', mood: 'happy', look: [0, 0.1], bob: Math.abs(Math.sin(t * 8)) * 0.05 }); card(x, 'PLAN 1: BREAKFAST', 540, 470, 76, '#ffd21f', INK, pop(t, at('Plan one')), -0.02); card(x, 'SHORTS TODAY: 1 / 185', 540, 640, 54, '#fff', INK, pop(t, at('Shorts at'), 0.2), 0.02); }),
    SH('lunch', WI('lunch'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'present', mood: 'laugh', look: [0, 0.1], bob: Math.abs(Math.sin(t * 9)) * 0.06 }); card(x, 'LUNCH', 540, 470, 110, '#ff7a59', '#fff', pop(t, at('lunch')), 0.03); card(x, 'SHORTS TODAY: 2 / 185', 540, 650, 54, '#fff', INK, pop(t, at('lunch') + 0.1, 0.2), -0.02); burst(x, 790, 950, 'CLICK', 0.65, clamp((t - at('lunch') - 0.3) / 0.4)); }),
    SH('dinner', WI('dinner'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'present', mood: 'effort', look: [0, 0.1], bob: Math.abs(Math.sin(t * 11)) * 0.07 }); card(x, 'DINNER', 540, 470, 110, '#7b5cf0', '#fff', pop(t, at('dinner')), -0.03); card(x, 'SHORTS TODAY: 3 / 185', 540, 650, 54, '#fff', INK, pop(t, at('dinner') + 0.1, 0.2), 0.02); }),
    SH('tired', WI('Im so'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'idle', mood: 'dizzy', look: [0, 0.4], lean: 0.2, tilt: 0.12 + shake(t, 0.03, 5) }); txt(x, 'SO TIRED', 540, 470, 130, '#ff9a9a', pop(t, at('Im so')), -0.04); ['Z', 'z', 'Z'].forEach((z, i) => txt(x, z, 600 + i * 70, 650 - i * 80 - ((t * 60) % 40), 90 - i * 10, '#fff', pop(t, at('so tired') + 0.15 * i))); }),
    // ----- plan two (PALM square, the doors) -----
    SH('p2', WI('Plan two'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'present', mood: 'worried', look: [1, 0.1] }); card(x, 'PLAN 2: THE OTHER DOOR', 540, 440, 66, '#4ff0e0', INK, pop(t, at('Plan two')), -0.02); door(x, 820, 880, '#3a7bff', 'DOOR 2', '', pop(t, at('other door'), 0.3), 0, 0, 0.62); }),
    SH('clock2', [WI('Eight thousand', 2)][0], (x, m, t, lt) => { gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [0, 0.2] }); clock(x, 540, 640, 175, t * 3, pop(t, at('Eight thousand', 2), 0.25)); card(x, '8,000 HOURS', 540, 920, 90, '#ffd21f', INK, pop(t, at('Eight thousand', 2) + 0.1), 0.03); }),
    SH('days', WI('Thats three'), (x, m, t, lt) => { gio(x, m, 'gio', { pose: 'hips', mood: 'smug', look: [-1, 0.1] }); const u = clamp((t - at('Thats three')) / 1.2), n = Math.round(lerp(1, 333, ease(u))); calendar(x, 540, 640, 'DAYS', String(n), 'non-stop', pop(t, at('Thats three') - 0.05), -0.03); }),
    SH('nonstop', WI('nonstop'), (x, m, t, lt) => { gio(x, m, 'gio', { pose: 'present', mood: 'smug', look: [1, 0.1], bob: Math.abs(Math.sin(t * 9)) * 0.03 }); const k = pop(t, at('nonstop') - 0.03, 0.2); calendar(x, 300, 560, 'DAYS', '333', '', 1, -0.08, 0.7); txt(x, 'NON-STOP', 610, 700, 112, '#ffe04d', k, shake(t, 0.02, 24)); }),
    SH('nosleep', WI('No sleeping'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'panic', mood: 'shock', look: [0, 0.1], bob: Math.abs(Math.sin(t * 12)) * 0.05 }); txt(x, 'ZZZ', 540, 470, 190, '#fff', pop(t, at('No sleeping')), -0.03); const k = pop(t, at('sleeping') - 0.05, 0.15); if (k > 0) { x.save(); x.lineCap = 'round'; line(x, [[260, 360], [820, 580]], '#ff2f55', 26 * k); x.restore(); } }),
    SH('doors', WI('Which door'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'hips', mood: 'worried', look: [Math.sin(t * 2.5), 0.1] }); door(x, 250, 860, '#e8263f', 'DOOR 1', '', pop(t, at('Which door'), 0.3), 0, 0, 0.78); door(x, 830, 860, '#3a7bff', 'DOOR 2', '', pop(t, at('Which door') + 0.15, 0.3), 0, 0, 0.78); txt(x, 'WHICH IS WORSE?', 540, 380, 100, '#ffb3b3', pop(t, at('worse')), -0.02); }),
    SH('door1', WI('One twenty'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'present', mood: 'shock', look: [-1, 0.1] }); door(x, 300, 840, '#e8263f', 'DOOR 1', '', 1, t, clamp((t - at('One twenty')) / 0.8)); card(x, '20,000,000', 700, 520, 100, '#ffd21f', INK, pop(t, at('One twenty') + 0.2), 0.04); card(x, 'VIEWS', 740, 680, 76, '#fff', INK, pop(t, at('twenty million views') + 0.35), -0.03); }),
    SH('door2', WI('Two nonstop'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'present', mood: 'dizzy', look: [1, 0.1] }); door(x, 780, 840, '#3a7bff', 'DOOR 2', '', 1, t, clamp((t - at('Two nonstop')) / 0.8)); card(x, '333 DAYS', 360, 520, 100, '#4ff0e0', INK, pop(t, at('Two nonstop') + 0.2), -0.04); card(x, 'NON-STOP', 330, 680, 70, '#fff', INK, pop(t, at('nonstop watching') + 0.1), 0.03); }),
    SH('type2', WI('Type one or'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'thumb', mood: 'smug', look: [0, 0.1] }); card(x, 'PICK A DOOR', 540, 470, 80, '#ffd21f', INK, pop(t, at('Type one or')), -0.02); commentBox(x, typed('1 OR 2?', t, at('Type one or') + 0.35, 0.6), pop(t, at('Type one or') + 0.1), t, 700); }),
    // ----- plan three, the ask, the loop (HOTEL lobby) -----
    SH('three', WI('Plan three', 2), (x, m, t, lt) => { dim(x, 0.45 * (1 - clamp((t - at('Plan three', 2)) / 0.3))); dave(x, m, 'dave', { pose: 'hips', mood: 'smug', look: [0, 0.1], shades: true }); txt(x, 'PLAN 3', 540, 460, 200, '#cdb4ff', pop(t, at('Plan three', 2)), 0.03); }),
    SH('you', WI('Hello you'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'point', mood: 'happy', look: [0, 0.1], bob: Math.abs(Math.sin(t * 7)) * 0.04 }); txt(x, 'YOU!', 540, 470, 230, '#ffe04d', pop(t, at('Hello you') + 0.1), 0.04); sparkle(x, 840, 380, 34, t); }),
    SH('one', WI('One viewer'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'wave', mood: 'laugh', look: [0, 0.1], bob: Math.abs(Math.sin(t * 8)) * 0.06 }); const u = clamp((t - at('One viewer') - 0.25) / 0.3); pill(x, 540, 880, u >= 1 ? 1191 : 1190, u >= 1 ? '#7dff9a' : '#ff6b6b', 1, 0.82, u >= 1 ? Math.max(0, 1 - (t - at('One viewer') - 0.55) * 4) : 0); if (u >= 1) txt(x, '+1', 790, 760, 110, '#7dff9a', pop(t, at('One viewer') + 0.5), 0.05); }),
    SH('step1', WI('One subscribe'), (x, m, t, lt) => { dim(x, 0.25); dave(x, m, 'dave', { pose: 'point', mood: 'happy', noShadow: true }); step(x, 1, 'SUBSCRIBE', '', pop(t, at('One subscribe'))); subscribe(x, clamp((t - at('One subscribe') - 0.15) / 1.0, 0.01, 1), 540, 750); }, { blur: 7 }),
    SH('step2', WI('Two type'), (x, m, t, lt) => { dim(x, 0.25); dave(x, m, 'dave', { pose: 'thumb', mood: 'laugh', noShadow: true }); step(x, 2, 'COMMENT', 'YOUR DOOR', pop(t, at('Two type'))); commentBox(x, typed('DOOR 2', t, at('your door') - 0.1, 0.6), pop(t, at('Two type') + 0.2), t); }, { blur: 7 }),
    SH('step3', WI('Three send'), (x, m, t, lt) => { const u = clamp((t - at('send this') - 0.05) / 0.9); dim(x, 0.25); dave(x, m, 'dave', { pose: 'wave', mood: u > 0.9 ? 'shock' : 'happy', noShadow: true }); step(x, 3, 'SEND IT TO', '1 FRIEND', pop(t, at('Three send'))); plane(x, lerp(330, 830, ease(u)), lerp(1000, 940, u) - Math.sin(u * 3.1416) * 260, 0.75, -0.25 + u * 0.6); }, { blur: 7 }),
    SH('loop', WI('Type one word'), (x, m, t, lt) => { dave(x, m, 'dave', { pose: 'present', mood: 'worried', look: [0, 0.1], bob: Math.abs(Math.sin(t * 7)) * 0.04 }); pill(x, 540, 1150, 1191, '#7dff9a', 1, 0.82); card(x, 'TYPE ONE WORD', 540, 470, 96, '#7ff0e6', INK, pop(t, at('Type one word')), -0.02); }),
  ],
  sfx: () => [
    ['pop', 0.3], ['whoosh', at('million Shorts')], ['bonk', at('Twenty MILLION', 2)], ['ding', at('From February')], ['whoosh', at('Or eight')], ['click', at('In one year') + 0.2],
    ['pop', at('about twelve')], ['whoosh', at('Guess how')], ['click', at('Type your number') + 0.5], ['pop', at('Ten')], ['bonk', at('A hundred') + 0.1], ['ding', at('For ninety') + 0.2],
    ['whoosh', at('Dave has three')], ['pop', at('Plan one')], ['click', at('lunch') + 0.3], ['click', at('dinner') + 0.2], ['thud', at('Im so')],
    ['whoosh', at('Plan two')], ['ooh', at('Thats three')], ['bonk', at('No sleeping')], ['whoosh', at('Which door')], ['click', at('Type one or') + 0.5],
    ['bonk', at('Plan three', 2)], ['ding', at('One viewer') + 0.5], ['click', at('One subscribe') + 0.7], ['ding', at('your door') + 0.6], ['whoosh', at('send this') + 0.2],
  ],
});
