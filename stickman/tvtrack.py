#!/usr/bin/env python3
"""Build the 'TV track' of a stickman episode that shows the owner's own footage on a TV in the scene.
  python3 tvtrack.py <spec.json> <outdir>
spec.json: {"fps":30, "dur":36.75, "w":854, "h":480, "volume":0.3, "segments":[
   {"t0":0.0, "t1":1.7, "src":"/path/clip.mp4", "start":0.2, "fit":false, "audio":true}, ...]}
Writes <outdir>/tv_00000.jpg ... (one JPEG per output frame, 30 fps) and <outdir>/tv_audio.wav (stereo 48 kHz, TV-speaker
filtered, already at its mixing level). render.js reads the frames when TV_FRAMES=<outdir> is set and draws window.TVF.
Segments must be contiguous from 0 to dur. fit=true letterboxes over a blurred copy (wide or still sources)."""
import json, os, subprocess, sys
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
fps, W, H = spec.get('fps', 30), spec.get('w', 854), spec.get('h', 480)
def run(*a): subprocess.run(['ffmpeg', '-y', '-v', 'error', *a], check=True)
total = round(spec['dur'] * fps); wavs = []
for i, s in enumerate(spec['segments']):
    f0, f1 = round(s['t0'] * fps), round(s['t1'] * fps); n = f1 - f0; d = n / fps
    src, st = s['src'], s.get('start', 0.0)
    still = src.lower().endswith(('.jpg', '.jpeg', '.png'))
    pre = ['-loop', '1', '-t', f'{d:.3f}', '-i', src] if still else ['-ss', f'{st:.3f}', '-t', f'{d:.3f}', '-i', src]
    speed = s.get('speed', 1.0)   # >1 plays faster; <1 slower
    sp = f',setpts=PTS/{speed}' if speed != 1.0 else ''
    if s.get('fit') or still:
        vf = f"[0:v]fps={fps}{sp},split[a][b];[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=24[bg];[b]scale={W}:{H}:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuvj420p[v]"
    else:
        vf = f"[0:v]fps={fps}{sp},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},format=yuvj420p[v]"
    run(*pre, '-filter_complex', vf, '-map', '[v]', '-frames:v', str(n), '-q:v', '3', '-start_number', str(f0), os.path.join(out, 'tv_%05d.jpg'))
    wav = os.path.join(out, f'seg_{i:02d}.wav')
    has_a = (not still) and bool(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip())
    if s.get('audio', True) and has_a:
        af = f"atempo={speed}," if speed != 1.0 else ''
        run('-ss', f'{st:.3f}', '-t', f'{d * speed:.3f}', '-i', src, '-vn', '-af', f"{af}aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={d:.3f},atrim=0:{d:.3f},afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.03):.3f}:d=0.03", '-ar', '48000', '-ac', '2', wav)
    else:
        run('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', f'{d:.3f}', wav)
    wavs.append(wav)
lst = os.path.join(out, 'list.txt'); open(lst, 'w').write(''.join(f"file '{w}'\n" for w in wavs))
vol = spec.get('volume', 0.3)
run('-f', 'concat', '-safe', '0', '-i', lst, '-af', f'highpass=f=140,lowpass=f=7000,alimiter=limit=0.8,volume={vol}', '-ar', '48000', '-ac', '2', os.path.join(out, 'tv_audio.wav'))
nf = len([f for f in os.listdir(out) if f.startswith('tv_') and f.endswith('.jpg')])
print('frames', nf, 'expected', total, 'audio', os.path.join(out, 'tv_audio.wav'))
