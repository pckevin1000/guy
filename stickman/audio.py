# Own synthesized music bed and sound effects (no third-party audio).
# usage: python3 audio.py meta.json out.wav [gain]   (gain about 0.45 when a voice goes on top)
import json, sys, wave, numpy as np
SR = 48000
meta = json.load(open(sys.argv[1]))
GAIN = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
DUR = meta['dur']
N = int(DUR * SR) + SR
rng = np.random.default_rng(7)
mix = np.zeros(N)
def tt(d): return np.arange(int(d * SR)) / SR
def add(x, at, g=1.0):
    i = max(0, int(at * SR)); j = min(N, i + len(x))
    mix[i:j] += g * x[:j - i]
def env(n, a=0.005, r=0.05):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] *= np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, min(nr, n))
    return e
def sweep(f0, f1, d):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); z = 0.0
    for i, v in enumerate(x): z = (1 - a) * v + a * z; y[i] = z
    return y
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def saw(f, t): return 2 * ((t * f) % 1) - 1
def decay(d, k): return np.exp(-tt(d) * k)
def sfx(name, a, b):
    d = (b - a) if b else 0
    if name == 'engine':
        t = tt(d); x = lp(saw(52, t) + 0.6 * saw(78.5, t), 420) * (0.75 + 0.25 * np.sin(2 * np.pi * 13 * t))
        return x * env(len(x), 0.08, 0.15), 0.16
    if name == 'whoosh':
        x = noise(0.35); t = tt(0.35); x = lp(x, 2600) - lp(x, 300); return x * np.sin(np.pi * t / 0.35) ** 2, 0.55
    if name == 'bonk':
        x = sweep(220, 55, 0.3) * decay(0.3, 11) + 0.5 * sweep(900, 500, 0.3) * decay(0.3, 45); x[:400] += noise(400 / SR) * 0.6
        return x, 0.8
    if name == 'slide': return sweep(380, 1100, 0.4) * env(int(0.4 * SR), 0.03, 0.1), 0.2
    if name == 'pop': return sweep(300, 1200, 0.09) * env(int(0.09 * SR), 0.002, 0.04), 0.45
    if name == 'ding':
        t = tt(0.7); return (np.sin(2*np.pi*1318*t) + 0.5*np.sin(2*np.pi*2637*t) + 0.3*np.sin(2*np.pi*3951*t)) * np.exp(-t*6), 0.2
    if name == 'click':
        x = noise(0.03) * decay(0.03, 160) + sweep(2400, 1500, 0.03) * decay(0.03, 120); return x, 0.55
    if name == 'crash':
        x = lp(noise(0.5), 3500) * decay(0.5, 9); t = tt(0.5); x += 0.4 * np.sin(2*np.pi*431*t) * np.exp(-t*12) + 0.3 * np.sin(2*np.pi*977*t) * np.exp(-t*14); return x, 0.55
    if name == 'mud':
        x = lp(noise(d), 500); t = tt(d); return x * (0.5 + 0.5 * np.sin(2*np.pi*9*t)) * env(len(x), 0.03, 0.1), 0.9
    if name == 'strain':
        t = tt(d); x = lp(saw(95, t) * (1 + 0.3*np.sin(2*np.pi*11*t)), 700); return x * env(len(x), 0.05, 0.08), 0.3
    if name == 'splat': return lp(noise(0.3), 900) * decay(0.3, 13) + 0.6 * sweep(160, 60, 0.3) * decay(0.3, 14), 0.9
    if name == 'siren':
        t = tt(d); f = np.where((t * 2.2) % 1 < 0.5, 760, 570); ph = 2*np.pi*np.cumsum(f)/SR; return (np.sin(ph) + 0.25*np.sin(3*ph)) * env(len(t), 0.1, 0.15), 0.16
    if name == 'thud': return sweep(140, 45, 0.25) * decay(0.25, 14) + 0.3 * lp(noise(0.25), 800) * decay(0.25, 20), 0.8
    if name == 'rev':
        t = tt(1.1); f = 55 + 150 * np.clip(t / 0.9, 0, 1) ** 1.5; ph = np.cumsum(f)/SR; x = lp(2*(ph % 1) - 1, 900); return x * env(len(x), 0.04, 0.3), 0.45
    if name == 'horn':
        t = tt(0.16); one = (np.sign(np.sin(2*np.pi*370*t)) + np.sign(np.sin(2*np.pi*466*t))) * env(len(t), 0.005, 0.03)
        return np.concatenate([one, np.zeros(int(0.07*SR)), one]), 0.09
    raise ValueError(name)
for e in meta['sfx']:
    x, g = sfx(e[0], e[1], e[2] if len(e) > 2 else None); add(x, max(0, e[1]), g)
# music bed: 112 bpm, A minor, bass + off-beat plucks + soft drums
beat = 60 / 112
def note(f, d, kind):
    t = tt(d)
    if kind == 'bass': return (np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t)) * np.exp(-t*4) * env(len(t), 0.005, 0.03)
    return (np.sin(2*np.pi*f*t) + 0.3*np.sin(6*np.pi*f*t)*np.exp(-t*20)) * np.exp(-t*11) * env(len(t), 0.003, 0.02)
roots = [110.0, 110.0, 87.31, 98.0]
chords = [[440, 523.25, 659.25], [440, 523.25, 659.25], [349.23, 440, 523.25], [392, 493.88, 587.33]]
twist = meta.get('drop')  # comedy stop in the music; None = no stop
twist = -99 if twist is None else twist - 0.2
b = 0
while b * beat < DUR - 0.3:
    at = b * beat; bar = (b // 4) % 4; drop = twist - 0.1 < at < twist + 1.4
    if not drop:
        add(note(roots[bar] * (1.5 if b % 4 == 3 else 1), beat * 0.9, 'bass'), at, 0.13)
        for f in chords[bar]: add(note(f, 0.25, 'pluck'), at + beat / 2, 0.028)
        add(sweep(120, 45, 0.12) * decay(0.12, 28), at, 0.22)
        add((noise(0.04) - lp(noise(0.04), 5000)) * decay(0.04, 90), at + beat / 2, 0.06)
        if at > 14:
            add((noise(0.03) - lp(noise(0.03), 5000)) * decay(0.03, 110), at + beat / 4, 0.04)
            add((noise(0.03) - lp(noise(0.03), 5000)) * decay(0.03, 110), at + 3 * beat / 4, 0.04)
    b += 1
# comedy "wah" sting on the twist
for i, f in (enumerate([311.13, 293.66, 277.18]) if twist > 0 else []):
    t = tt(0.26 if i < 2 else 0.6); v = 1 + 0.012 * np.sin(2*np.pi*6*t)
    ph = 2*np.pi*np.cumsum(f * v)/SR
    add(lp(np.sin(ph) + 0.5*np.sin(2*ph) + 0.3*np.sin(3*ph), 1200) * env(len(t), 0.02, 0.12), twist + 0.05 + i * 0.29, 0.16)
mix = mix[:int(DUR * SR)]
mix *= env(len(mix), 0.01, 0.25)
mix = np.tanh(mix * 1.1)
mix *= 0.82 * GAIN / max(1e-6, np.abs(mix).max())
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
print('audio', DUR, float(np.abs(mix).max()))
