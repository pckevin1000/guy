#!/usr/bin/env python3
"""Writes 015_midnight.plan.json: the Maravista plan of episode 015 (Dave stopped midnight: the giant countdown clock, the leap second, the 2027 sign).
Places (all at night, light 3): MARKET (the clock plaza: hook, back view, the readout, the sign landing, the loop), PARK, BLV, CITY, CAFE (the pizza shot),
PALM, PIER (Gio's card, the fireworks, the asks), LUNA, SHOW (the sticky note).
Every scene has an anchor (the start camera of the place) and a clock point `ck` = (metres ahead of the anchor, metres to the right). The episode stands the giant
clock on that point and places Dave, Gio, the sign relative to it. Cameras are written with rig(): around the clock point (az = turn about it, dist, height,
aim point), so the clock is always framed on purpose. Ground heights (VCS.groundAt, measured 30 Dec 2026): MARKET 0.08, PARK 0.08, BLV 0.04, CITY 0.04,
CAFE 0.19, PALM 0.04-0.19, PIER 0.723, LUNA 0.04, SHOW 0.08.  `python3 episodes/015_plan_gen.py` (add `probe` to print where key points land on screen)."""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SC = {
  'mk': dict(place='MARKET', light=3, anchor={'p': [-419.8, 1.6, -124], 'yaw': -0.06},  gy=0.08, ck=(9.0, 0.0),  rim='#ffd9a0'),
  'pk': dict(place='PARK',   light=3, anchor={'p': [-43, 1.6, -128], 'yaw': 0.727},     gy=0.08, ck=(7.0, 0.6),  rim='#9fd8ff'),
  'bv': dict(place='BLV',    light=3, anchor={'p': [-69, 1.6, 18], 'yaw': -1.015},      gy=0.04, ck=(6.5, 0.3),  rim='#ff9ad0'),
  'ct': dict(place='CITY',   light=3, anchor={'p': [0, 1.6, -140], 'yaw': 0.0},         gy=0.04, ck=(9.0, 0.0),  rim='#9fd8ff'),
  'cf': dict(place='CAFE',   light=3, anchor={'p': [26, 1.8, 5.77], 'yaw': 1.033},      gy=0.19, ck=(7.0, 0.8),  rim='#ffb27a'),
  'pm': dict(place='PALM',   light=3, anchor={'p': [68, 1.6, 33], 'yaw': 0.83},         gy=0.04, ck=(4.5, -0.8), rim='#9fd8ff'),
  'pr': dict(place='PIER',   light=3, anchor={'p': [120, 1.65, 64], 'yaw': math.pi},    gy=0.723, ck=(7.0, 0.0), rim='#7fe8ff'),
  'lu': dict(place='LUNA',   light=3, anchor={'p': [20, 1.6, 16], 'yaw': -1.118},       gy=0.04, ck=(6.0, 0.3),  rim='#9dffc8'),
  'sw': dict(place='SHOW',   light=3, anchor={'p': [60, 1.65, -347], 'yaw': 0.0},       gy=0.08, ck=(8.0, 0.0),  rim='#ff9ad0'),
}
def rel(sc, d, s):
    a = SC[sc]['anchor']; y = a['yaw']
    return [a['p'][0] - math.sin(y) * d + math.cos(y) * s, a['p'][2] - math.cos(y) * d - math.sin(y) * s]
def rig(sc, az, dist, h, aimR=0.0, aimH=2.4, fov=60, shift=0.0, u=0.0, ahead=0.0):
    """camera on a circle round the clock point: az turns the view about the clock (0 = the anchor's own direction), dist back from the clock,
    h = camera height above the ground, aim = a point on the clock (aimR to the right, aimH high, ahead = in front of / behind the clock)"""
    a = SC[sc]['anchor']; yaw = a['yaw'] + az; D, S = SC[sc]['ck']; cx, cz = rel(sc, D, S); gy = SC[sc]['gy']
    F = (-math.sin(yaw), -math.cos(yaw)); R = (math.cos(yaw), -math.sin(yaw))
    p = [cx - F[0] * dist + R[0] * shift, gy + h, cz - F[1] * dist + R[1] * shift]
    t = [cx + R[0] * aimR + F[0] * ahead, gy + aimH, cz + R[1] * aimR + F[1] * ahead]
    dx, dy, dz = t[0] - p[0], t[1] - p[1], t[2] - p[2]
    return {'u': u, 'p': [round(v, 3) for v in p], 'yaw': round(math.atan2(-dx, -dz), 4), 'pitch': round(math.atan2(dy, math.hypot(dx, dz)), 4), 'fov': fov}
shots = []
def add(name, sc, keys, fps=15, **kw):
    """keys: one or two dicts of rig() arguments (the second is the camera at the end of the shot)"""
    cams = [rig(sc, u=(0.0 if i == 0 else 1.0), **k) for i, k in enumerate(keys)]
    D, S = SC[sc]['ck']
    sh = {'name': name, 'scene': sc, 'cam': cams, 'marks': {'o': {'d': D, 's': S}}, 'ck': [D, S], 'dur': 2.0, 'fps': fps}
    sh.update(kw); shots.append(sh)

# ---- A  George: "Ten seconds to midnight. Dave grabbed the clock."
add('hook',   'mk', [dict(az=0.0,  dist=7.2, h=1.5, aimH=1.8, fov=58), dict(az=0.0, dist=6.5, h=1.5, aimH=1.8, fov=58)])   # frame 0 = loop end
add('grab',   'mk', [dict(az=math.pi - 0.35, dist=5.4, h=1.3, aimR=-0.3, aimH=2.9, fov=56), dict(az=math.pi - 0.45, dist=4.7, h=1.3, aimR=-0.4, aimH=3.2, fov=54)])
# ---- B  Dave: "If I hold it, 2027 never starts!"  the second hand wipes him across
add('wipe',   'pk', [dict(az=0.3, dist=5.0, h=1.2, aimR=-0.15, aimH=3.1, fov=46), dict(az=0.4, dist=4.8, h=1.2, aimR=0.0, aimH=3.2, fov=46)])
add('wipeb',  'bv', [dict(az=-0.5, dist=5.0, h=0.7, aimR=-0.2, aimH=3.2, fov=56), dict(az=-0.55, dist=4.7, h=0.7, aimR=-0.2, aimH=3.4, fov=56)])
# ---- C  Gio: "Dave. It is a clock."
add('gio',    'ct', [dict(az=0.2, dist=7.5, h=1.4, aimR=0.2, aimH=1.9, fov=44), dict(az=0.3, dist=7.0, h=1.4, aimR=0.3, aimH=2.0, fov=44)])
# ---- D  George: "Pizza in the gears. Time does not care."
add('gears',  'cf', [dict(az=0.4, dist=5.4, h=1.0, aimR=-0.6, aimH=1.3, fov=56), dict(az=0.3, dist=5.0, h=1.0, aimR=-0.6, aimH=1.3, fov=54)])
add('slap',   'cf', [dict(az=-0.7, dist=6.6, h=1.2, aimR=0.3, aimH=1.4, fov=52), dict(az=-0.65, dist=6.2, h=1.2, aimR=0.35, aimH=1.4, fov=50)])
# ---- E  Gio: "Fun fact. In 2016 the world added one extra second to New Year's Eve."
add('point',  'pm', [dict(az=0.55, dist=7.0, h=1.4, aimR=0.3, aimH=1.8, fov=46), dict(az=0.55, dist=6.5, h=1.4, aimR=0.3, aimH=1.8, fov=44)])
add('card',   'pr', [dict(az=0.0, dist=6.8, h=1.4, aimR=0.4, aimH=1.9, fov=50), dict(az=0.0, dist=6.4, h=1.4, aimR=0.4, aimH=1.9, fov=48)])
add('flip',   'mk', [dict(az=0.9, dist=6.4, h=1.1, aimR=0.15, aimH=1.3, fov=48), dict(az=0.85, dist=6.0, h=1.1, aimR=0.15, aimH=1.3, fov=46)])
# ---- F  Dave: "One second? I need sixty!"
add('sixty',  'lu', [dict(az=0.7, dist=6.0, h=1.3, aimR=0.35, aimH=1.4, fov=48), dict(az=0.7, dist=5.9, h=1.3, aimR=0.35, aimH=1.4, fov=48)])
add('sixtyb', 'lu', [dict(az=0.7, dist=5.2, h=1.3, aimR=0.3, aimH=1.5, fov=42), dict(az=0.7, dist=4.9, h=1.3, aimR=0.3, aimH=1.5, fov=40)])
# ---- G  George: "Midnight came anyway. The sign landed on Dave."
add('midnight', 'ct', [dict(az=-0.2, dist=7.0, h=0.55, aimR=0.1, aimH=2.5, fov=74), dict(az=-0.2, dist=6.6, h=0.55, aimR=0.1, aimH=2.7, fov=74)])
add('flat',   'mk', [dict(az=0.0, dist=7.0, h=5.2, aimR=0.0, aimH=0.0, fov=52, ahead=-1.2), dict(az=0.0, dist=7.0, h=5.2, aimR=0.0, aimH=0.0, fov=52, ahead=-1.2)])
# ---- H  Dave: "Longest second of my life."
add('hole',   'mk', [dict(az=0.0, dist=3.9, h=2.7, aimR=-0.02, aimH=0.1, fov=46, ahead=-1.15), dict(az=0.06, dist=3.5, h=2.5, aimR=-0.02, aimH=0.1, fov=44, ahead=-1.15)])
# ---- J  Gio: "Happy New Year. Resolution one: stop touching clocks."
add('horn',   'pr', [dict(az=0.5, dist=5.6, h=1.3, aimR=0.4, aimH=1.9, fov=48), dict(az=0.45, dist=5.2, h=1.3, aimR=0.4, aimH=1.9, fov=46)])
add('note',   'sw', [dict(az=0.0, dist=6.4, h=1.4, aimR=0.0, aimH=1.8, fov=48), dict(az=0.0, dist=6.0, h=1.4, aimR=0.0, aimH=1.8, fov=46)])
# ---- K  George: the ask
add('askA',   'pr', [dict(az=math.pi, dist=7.0, h=1.4, aimR=0.0, aimH=2.3, fov=52), dict(az=math.pi, dist=6.6, h=1.4, aimR=0.0, aimH=2.3, fov=50)])
add('loopa',  'mk', [dict(az=-0.55, dist=8.6, h=1.5, aimR=0.2, aimH=1.8, fov=58), dict(az=-0.5, dist=8.0, h=1.5, aimR=0.2, aimH=1.8, fov=58)])
add('loop',   'mk', [dict(az=0.0,  dist=7.8, h=1.5, aimH=1.8, fov=58), dict(az=0.0, dist=7.2, h=1.5, aimH=1.8, fov=58)])   # ends on the first camera of the hook

# ------------------------------------------------------------------------------------------------ probe: where do key points land?
def project(sh, key, wp):   # wp = (xs, ys, zs) world point (Maravista); returns screen x, y of the engine camera
    c = sh['cam'][key]; gy = SC[sh['scene']]['gy']
    f = 960 / math.tan(math.radians(c['fov']) / 2)
    X, Y, Z = wp[0], wp[1] - gy, -wp[2]
    cx, cy, cz = c['p'][0], c['p'][1] - gy, -c['p'][2]
    yaw, pit = -c['yaw'], c['pitch']
    dx, dy, dz = X - cx, Y - cy, Z - cz
    cw, sw = math.cos(yaw), math.sin(yaw)
    x = cw * dx - sw * dz; z = sw * dx + cw * dz
    cp, sp = math.cos(pit), math.sin(pit)
    y = cp * dy - sp * z; z = sp * dy + cp * z
    return (round(540 + f * x / z), round(960 - f * y / z), round(f / z))   # x, y, pixels per metre
def probe(names=None):
    for sh in shots:
        if names and sh['name'] not in names: continue
        sc = sh['scene']; D, S = sh['ck']; cx, cz = rel(sc, D, S); gy = SC[sc]['gy']
        for k in range(len(sh['cam'])):
            pts = {'ground': (cx, gy, cz), 'dialTop': (cx, gy + 4.63, cz), 'readout': (cx, gy + 1.16, cz), 'hub': (cx, gy + 3.2, cz)}
            print(sh['name'], 'key', k, {n: project(sh, k, p) for n, p in pts.items()})

if __name__ == '__main__':
    scenes = {k: {'place': v['place'], 'light': v['light'], 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': v['anchor'], 'rim': v['rim'], 'marks': {}} for k, v in SC.items()}
    if 'probe' in sys.argv: probe(sys.argv[sys.argv.index('probe') + 1:] or None)
    else:
        out = os.path.join(HERE, '015_midnight.plan.json')
        json.dump({'html': 'maravista/Maravista_Studio_V3.html', 'propJs': [], 'scenes': scenes, 'shots': shots}, open(out, 'w'), indent=1)
        print('wrote', out, len(shots), 'shots')
