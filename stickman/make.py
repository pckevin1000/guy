#!/usr/bin/env python3
"""Build a stickman Short.
  python3 make.py episodes/001_car_door.js --sheet            contact sheet of one frame per 1.3 s (check it by eye)
  python3 make.py episodes/001_car_door.js --sheet 0 2.5 9    contact sheet of chosen seconds
  python3 make.py episodes/001_car_door.js --thumb 2          thumbnail frame at that second, to out/<name>_thumb.jpg
  python3 make.py episodes/001_car_door.js                    silent video plus out/<name>.sfx.json for vidiq_compose
Word timings are read from <episode>.timings.json when that file exists (see timings.py)."""
import json, os, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
ep = os.path.abspath(sys.argv[1])
name = os.path.splitext(os.path.basename(ep))[0]
tim = os.path.splitext(ep)[0] + '.timings.json'
tim = tim if os.path.exists(tim) else '-'
work = tempfile.mkdtemp(prefix='stick_')
meta = os.path.join(work, 'meta.json')
def node(*a): subprocess.run(['node', os.path.join(HERE, 'render.js'), ep, tim, meta, *a], check=True)
if '--sheet' in sys.argv:
    from PIL import Image, ImageDraw
    times = sys.argv[sys.argv.index('--sheet') + 1:]
    if not times:
        node('stills', work, '0')
        dur = json.load(open(meta))['dur']
        times = [f'{i * 1.3:.1f}' for i in range(int(dur / 1.3) + 1)]
    node('stills', work, *times)
    cols = min(6, len(times)); rows = (len(times) + cols - 1) // cols
    w, h = 324, 576
    im = Image.new('RGB', (cols * w + (cols - 1) * 8, rows * h + (rows - 1) * 8), 'white')
    for i, t in enumerate(times):
        f = Image.open(os.path.join(work, f's_{t}.jpg')).resize((w, h))
        d = ImageDraw.Draw(f); d.rectangle([0, 0, 70, 24], fill='black'); d.text((6, 6), t, fill='white')
        im.paste(f, ((i % cols) * (w + 8), (i // cols) * (h + 8)))
    out = os.path.join(tempfile.gettempdir(), f'{name}_sheet.png'); im.save(out); print('sheet', out)
elif '--thumb' in sys.argv:
    i = sys.argv.index('--thumb'); t = sys.argv[i + 1] if len(sys.argv) > i + 1 else '2'
    node('stills', work, t)
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    out = os.path.join(HERE, 'out', f'{name}_thumb.jpg'); shutil.move(os.path.join(work, f's_{t}.jpg'), out)
    print('thumb', out, f'{os.path.getsize(out) / 1e3:.0f} KB')
else:
    # No sound is made here (owner, 13 December 2026: the computer-made sounds were cheap). The video is silent; the
    # voice and real sound effects are added by vidiq_compose, using the list written next to the video.
    video = os.path.join(work, 'v.mp4')
    node('video', video)
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    out = os.path.join(HERE, 'out', f'{name}.mp4')
    shutil.move(video, out)
    tva = os.path.join(os.environ.get('TV_FRAMES', ''), 'tv_audio.wav') if os.environ.get('TV_FRAMES') else ''
    if tva and os.path.exists(tva):
        # the owner's own footage plays on a TV in the scene with its real sound (tvtrack.py already set the level): put it in the mp4
        tmp = out + '.tmp.mp4'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', out, '-i', tva, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', tmp], check=True)
        os.replace(tmp, out); print('TV sound muxed from', tva)
    lib = json.load(open(os.path.join(HERE, 'sounds.json')))
    m = json.load(open(meta))
    cues, missing = [], set()
    for cue in m['sfx']:
        s = lib['sounds'].get(cue[0])
        if not s: missing.add(cue[0]); continue
        if 0 <= cue[1] < m['dur']: cues.append({'audioUrl': 'sfx://' + s['id'], 'atSeconds': round(cue[1], 2), 'volume': cue[2] if len(cue) > 2 else s['volume'], 'cue': cue[0]})   # a cue may carry its own volume: [name, second, volume]
    # vidiq_compose takes at most 24 sounds: drop the small ones first
    for small in ['click', 'pop', 'ding', 'whoosh']:
        while len(cues) > 24 and any(c['cue'] == small for c in cues):
            cues.pop(max(i for i, c in enumerate(cues) if c['cue'] == small))
    cues = [{k: v for k, v in c.items() if k != 'cue'} for c in sorted(cues, key=lambda c: c['atSeconds'])][:24]
    sfx_file = os.path.join(HERE, 'out', f'{name}.sfx.json')
    json.dump(cues, open(sfx_file, 'w'))
    print('video', out, f'{os.path.getsize(out) / 1e6:.1f} MB', 'duration', m['dur'])
    print('soundEffects', sfx_file, len(cues), 'cues', ('no sound for: ' + ', '.join(sorted(missing))) if missing else '')
