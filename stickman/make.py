#!/usr/bin/env python3
"""Build a stickman Short.
  python3 make.py episodes/001_car_door.js --sheet            contact sheet of one frame per 1.3 s (check it by eye)
  python3 make.py episodes/001_car_door.js --sheet 0 2.5 9    contact sheet of chosen seconds
  python3 make.py episodes/001_car_door.js --thumb 2          thumbnail frame at that second, to out/<name>_thumb.jpg
  python3 make.py episodes/001_car_door.js                    silent-voice version with full music and sound effects
  python3 make.py episodes/001_car_door.js --voice            same, sound turned down so the Liam voice fits on top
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
    voice = '--voice' in sys.argv
    video, wav = os.path.join(work, 'v.mp4'), os.path.join(work, 'a.wav')
    node('video', video)
    subprocess.run(['python3', os.path.join(HERE, 'audio.py'), meta, wav, '0.42' if voice else '1.0'], check=True)
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    out = os.path.join(HERE, 'out', f'{name}.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', video, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', out], check=True)
    print('video', out, f'{os.path.getsize(out) / 1e6:.1f} MB', 'duration', json.load(open(meta))['dur'])
