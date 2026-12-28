#!/usr/bin/env python3
"""Writes 013_cardboard.plan.json: the Maravista plan of episode 013 (Dave bought 1,000 subscribers).
Places: SHOP (kiosk, two sides), CITY (the crowd pours in, golden hour; the broom, morning), MARKET (night, nobody watches),
PIER (payoff, asks, sunset). Cameras are (metres ahead, metres right, height above the ground) of the scene's anchor, see 012_plan_gen.py.
Plates: 15 frames a second; the episode snaps plate and camera to the same frame (snap() in 013_cardboard.js), so nothing is blended."""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
# gy = VCS.groundAt under the actors, measured 28 Dec 2026
SC = {
  'sa': dict(place='SHOP',   light=1, anchor={'p': [-102, 1.6, 7.88], 'yaw': -1.089}, gy=0.19),
  'sb': dict(place='SHOP',   light=1, anchor={'p': [-80, 1.6, 5.0], 'yaw': 1.5},      gy=0.19),
  'ca': dict(place='CITY',   light=1, anchor={'p': [0, 1.6, -140], 'yaw': 0.0},       gy=0.04),
  'cb': dict(place='CITY',   light=1, anchor={'p': [0, 1.6, -160], 'yaw': math.pi},   gy=0.04),
  'cd': dict(place='CITY',   light=2, anchor={'p': [0, 1.6, -140], 'yaw': 0.0},       gy=0.04),
  'ce': dict(place='CITY',   light=2, anchor={'p': [0, 1.6, -160], 'yaw': math.pi},   gy=0.04),
  'ma': dict(place='MARKET', light=3, anchor={'p': [-419.8, 1.6, -124], 'yaw': -0.06}, gy=0.08),
  'mb': dict(place='MARKET', light=3, anchor={'p': [-419, 1.6, -145], 'yaw': 3.08},   gy=0.08),
  'ph': dict(place='PIER',   light=4, anchor={'p': [120, 1.65, 64], 'yaw': math.pi},  gy=0.723),
  'pb': dict(place='PIER',   light=4, anchor={'p': [120, 1.65, 68], 'yaw': 0.0},      gy=0.723),
  'pc': dict(place='PIER',   light=4, anchor={'p': [117, 1.65, 66], 'yaw': math.pi - 0.62}, gy=0.723),
}
def P(sc, d, s, h):
    a = SC[sc]['anchor']; y = a['yaw']
    return [round(a['p'][0] - math.sin(y) * d + math.cos(y) * s, 3), round(SC[sc]['gy'] + h, 3), round(a['p'][2] - math.cos(y) * d - math.sin(y) * s, 3)]
def look(sc, frm, to, fov, u=0.0):
    p, t = P(sc, *frm), P(sc, *to); dx, dy, dz = [t[i] - p[i] for i in range(3)]
    return {'u': u, 'p': p, 'yaw': round(math.atan2(-dx, -dz), 4), 'pitch': round(math.atan2(dy, math.hypot(dx, dz)), 4), 'fov': fov}
shots = []
def add(name, sc, a, b=None, mark=(5, 0), fps=15):
    cams = [look(sc, *a, 0)] + ([look(sc, *b, 1)] if b else [])
    shots.append({'name': name, 'scene': sc, 'cam': cams, 'marks': {'o': {'d': mark[0], 's': mark[1]}}, 'dur': 2.0, 'fps': fps})

# hook, "Everyone says don't", "Everyone is wrong"
add('hook',  'sa', ((0, 0.1, 1.45), (5.5, 0.1, 1.47), 45), ((0.3, 0.1, 1.45), (5.5, 0.1, 1.47), 45))
add('dont',  'sb', ((2.4, 1.2, 1.45), (7, 1.2, 1.55), 42), ((2.7, 1.2, 1.45), (7, 1.2, 1.55), 42), (7, 1.2))
add('wrong', 'sa', ((0.2, 1.3, 1.3), (6, 0.1, 1.42), 44), ((0.5, 1.15, 1.3), (6, 0.1, 1.42), 44))
# mistake 1: the avenue
add('m1a',   'ca', ((0, 0, 1.2), (6, 0, 1.9), 46), ((0.4, 0, 1.2), (6, 0, 1.9), 46), (6, 0))
add('m1b',   'ca', ((-0.8, 0, 3.0), (14, 0, -0.1), 52), ((-0.8, 0, 3.6), (14, 0, -0.2), 52), (7, 0))
add('gio',   'cb', ((0, 0, 1.5), (4.8, 0, 1.6), 42), ((0.3, 0, 1.5), (4.8, 0, 1.6), 42))
add('genius','cb', ((0, 1.6, 1.35), (5, 0, 1.7), 40), ((0.3, 1.45, 1.35), (5, 0, 1.7), 40))
# mistake 2: the night market
add('m2a',   'ma', ((0, 0, 2.5), (7, 0, 1.75), 48), ((0.4, 0, 2.5), (7, 0, 1.75), 48), (7, 0))
add('m2b',   'ma', ((0.9, 0.7, 1.6), (6, 0, 1.68), 44), ((0.9, 0.35, 1.6), (6, 0, 1.68), 44), (6, 0))
add('guess', 'mb', ((0, 0, 1.9), (5.2, 0, 1.78), 44), ((0.35, 0, 1.9), (5.2, 0, 1.78), 44), (5.2, 0))
add('hello', 'ma', ((0, -0.6, 1.5), (4.6, 0.02, 1.58), 45), ((0.25, -0.55, 1.5), (4.6, 0.02, 1.58), 45), (4.6, 0))
add('like',  'mb', ((0, 0.4, 1.7), (4.4, 0, 1.55), 43), ((0.3, 0.35, 1.7), (4.4, 0, 1.55), 43), (4.4, 0))
add('tap',   'ma', ((0, 0.8, 1.45), (5.4, 0, 1.5), 42), ((0.35, 0.7, 1.45), (5.4, 0, 1.5), 42), (5.4, 0))
# mistake 3: the broom
add('m3a',   'ce', ((0, 0, 0.9), (5.5, 0, 1.9), 48), ((0.3, 0, 0.9), (5.5, 0, 1.95), 48), (5.5, 0))
add('sweep', 'cd', ((-1, 0, 5.6), (11, 0, 0.6), 50), ((-1, 0, 6.0), (11, 0, 0.5), 50), (8, 0))
add('cling', 'cd', ((0, 0.4, 1.3), (5, 0, 1.5), 47), ((0.3, 0.36, 1.3), (5, 0, 1.5), 47))
# payoff, asks, loop
add('real',  'ph', ((-0.6, 0, 3.0), (9, 0, 1.55), 48), ((-0.2, 0, 3.0), (9, 0, 1.55), 48), (4.6, 0))
add('right', 'pc', ((0, 0, 1.45), (4.8, 0, 1.6), 48), ((0.3, 0, 1.45), (4.8, 0, 1.6), 48), (4.8, 0))
add('asks',  'pb', ((0, 0, 1.3), (6.9, 0, 2.05), 48), ((0.4, 0, 1.3), (6.9, 0, 2.05), 48), (6.9, 0))
add('loop',  'sa', ((-0.35, -0.19, 1.45), (5.5, -0.19, 1.5), 53))

scenes = {k: {'place': v['place'], 'light': v['light'], 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': v['anchor'], 'marks': {}} for k, v in SC.items()}
out = os.path.join(HERE, '013_cardboard.plan.json')
json.dump({'html': 'maravista/Maravista_Studio_V3.html', 'propJs': [], 'scenes': scenes, 'shots': shots}, open(out, 'w'), indent=1)
print('wrote', out, len(shots), 'shots')
