#!/usr/bin/env python3
"""Writes 016_grandma.plan.json: the Maravista plan of episode 016 (What if your grandma secretly trained you?).
Places (all daylight, light 0): HOME (the garage door with the sign: hook, stopwatch, the loop), VILLA (front lawn and porch: Dave push-ups, the pizza catch),
FARM (the tractor tire flip, the knitting), BARN (Grandma's 'garage' with the boxing ring), KITCHEN (cookie jar, the ninja / dojo gag), ROOM (the sofa: secret 3, the cousins).
Every shot has a world point `ck` = (x, z) where the action happens (Maravista world metres) and a view direction `ry`; cameras are written with rig():
the camera sits `dist` metres back from ck along the view direction (+`shift` to the right), `h` above the ground, and aims at a point `aimR` to the right of and `ahead`
in front of ck at height `aimH`. The episode stands the actors relative to ck with the same axes (rel() in 016_grandma.js).
Ground heights (VCS.groundAt, measured 1 Jan 2027): HOME 0.04, VILLA 0.19, FARM 0.04, BARN 0.5, KITCHEN 0.69, ROOM 0.69.
`python3 episodes/016_plan_gen.py` writes the plan."""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
GY = {'HOME': 0.04, 'VILLA': 0.19, 'FARM': 0.04, 'BARN': 0.5, 'KITCHEN': 0.69, 'ROOM': 0.69}
CK = {'HOME': (400.4, -108.2), 'VILLA': (515.2, 1.5), 'FARM': (-135.3, -678.9), 'BARN': (-147.7, -711.0), 'KITCHEN': (523.0, -10.9), 'ROOM': (516.9, -10.3)}
shots = []
def rig(place, ck, yaw, dist=5.0, h=1.3, aimH=1.3, aimR=0.0, ahead=0.0, fov=46, shift=0.0, u=0.0, pitch=None):
    gy = GY[place]; F = (-math.sin(yaw), -math.cos(yaw)); R = (math.cos(yaw), -math.sin(yaw))
    p = [ck[0] - F[0] * dist + R[0] * shift, gy + h, ck[1] - F[1] * dist + R[1] * shift]
    t = [ck[0] + R[0] * aimR + F[0] * ahead, gy + aimH, ck[1] + R[1] * aimR + F[1] * ahead]
    dx, dy, dz = t[0] - p[0], t[1] - p[1], t[2] - p[2]
    return {'u': u, 'p': [round(v, 3) for v in p], 'yaw': round(math.atan2(-dx, -dz), 4), 'pitch': round(math.atan2(dy, math.hypot(dx, dz)), 4), 'fov': fov}
def add(name, place, yaw, A, B, ck=None, fps=15, **kw):
    """A, B = dicts of rig() arguments for the first and last camera of the shot"""
    ck = ck or CK[place]
    cams = [rig(place, ck, yaw, u=0.0, **A), rig(place, ck, yaw, u=1.0, **B)]
    sh = {'name': name, 'scene': place, 'cam': cams, 'gy': GY[place], 'ck': list(ck), 'ry': yaw, 'marks': {}, 'dur': 2.0, 'fps': fps}
    sh.update(kw); shots.append(sh)

# ---------------------------------------------------------------- A  hook (George): What if your grandma secretly trained you? Dave just found out. She has three secrets. Number three is insane.
HK = dict(dist=5.4, h=1.2, aimH=1.3, aimR=0.1, fov=50)                    # the first camera of the episode; the last shot ends on it
add('hook',  'HOME', 0.0,  HK, dict(dist=4.9, h=1.2, aimH=1.3, aimR=0.1, fov=50))
add('stop',  'HOME', 0.55, dict(dist=3.4, h=1.45, aimH=1.5, aimR=-1.1, fov=40, shift=-0.3), dict(dist=3.0, h=1.45, aimH=1.5, aimR=-1.1, fov=38, shift=-0.3), ck=(400.4, -108.2))
add('dave',  'VILLA', -0.2, dict(dist=3.6, h=0.55, aimH=0.85, aimR=-0.1, fov=52), dict(dist=3.1, h=0.6, aimH=0.85, aimR=0.0, fov=52))
add('three', 'FARM', 0.75, dict(dist=3.8, h=1.5, aimH=1.6, aimR=0.2, fov=42), dict(dist=3.3, h=1.5, aimH=1.6, aimR=0.2, fov=40))
add('insane', 'ROOM', 1.089, dict(dist=3.0, h=1.0, aimH=1.0, aimR=0.0, ahead=0.5, fov=58), dict(dist=2.6, h=1.05, aimH=1.0, aimR=0.0, ahead=0.5, fov=56))
# ---------------------------------------------------------------- B  Dave: Grandma, why is there a boxing ring in your garage?
add('ring',  'BARN', -0.065, dict(dist=6.3, h=1.5, aimH=1.1, fov=58), dict(dist=5.3, h=1.4, aimH=1.1, aimR=0.2, fov=56))
add('ringb', 'BARN', 0.5,   dict(dist=3.6, h=1.3, aimH=1.35, aimR=0.3, fov=44), dict(dist=3.2, h=1.3, aimH=1.4, aimR=0.3, fov=42))
# ---------------------------------------------------------------- C  Grandma: Fifty push-ups, sweetie. Then cookies.
add('fifty', 'BARN', -0.45, dict(dist=3.9, h=1.4, aimH=1.55, aimR=0.0, fov=42), dict(dist=3.3, h=1.4, aimH=1.6, aimR=0.0, fov=40))
add('cook',  'KITCHEN', -0.737, dict(dist=3.4, h=1.3, aimH=1.35, aimR=0.0, ahead=0.3, fov=62), dict(dist=3.0, h=1.35, aimH=1.4, aimR=0.0, ahead=0.3, fov=58))
# ---------------------------------------------------------------- D  Secret one: the tractor tire, one hand, while knitting
add('tire1', 'FARM', 0.409, dict(dist=6.6, h=1.4, aimH=1.15, aimR=0.3, fov=58), dict(dist=6.0, h=1.4, aimH=1.15, aimR=0.3, fov=56))
add('tire2', 'FARM', 0.15,  dict(dist=4.4, h=0.55, aimH=1.0, aimR=0.3, fov=62), dict(dist=4.0, h=0.6, aimH=1.1, aimR=0.4, fov=60))
add('tire3', 'FARM', -0.35, dict(dist=6.8, h=1.3, aimH=1.0, aimR=0.5, fov=58), dict(dist=6.2, h=1.3, aimH=1.0, aimR=0.5, fov=56))
add('knit1', 'FARM', 0.9,   dict(dist=3.6, h=1.3, aimH=1.25, aimR=0.2, fov=48), dict(dist=3.1, h=1.3, aimH=1.25, aimR=0.2, fov=44), ck=(-135.3, -678.9))
add('knit2', 'FARM', -0.15, dict(dist=4.4, h=1.35, aimH=1.35, aimR=0.4, fov=46), dict(dist=4.0, h=1.35, aimH=1.35, aimR=0.4, fov=44))
# ---------------------------------------------------------------- E  Secret two: the flying pizza, blindfolded
add('piz1',  'VILLA', -0.464, dict(dist=5.4, h=1.3, aimH=1.35, aimR=0.0, fov=48), dict(dist=4.8, h=1.3, aimH=1.4, aimR=0.0, fov=46))
add('piz2',  'VILLA', 0.9,   dict(dist=7.6, h=1.3, aimH=1.3, aimR=0.0, fov=50), dict(dist=6.8, h=1.3, aimH=1.3, aimR=0.0, fov=48))
add('piz3',  'VILLA', 0.1,   dict(dist=3.0, h=1.5, aimH=1.6, aimR=0.2, fov=38), dict(dist=2.7, h=1.5, aimH=1.6, aimR=0.2, fov=36))
add('piz4',  'VILLA', -0.7,  dict(dist=3.4, h=1.3, aimH=1.3, aimR=0.0, fov=46), dict(dist=3.0, h=1.3, aimH=1.25, aimR=0.0, fov=43))
# ---------------------------------------------------------------- F  Dave: Grandma, are you a ninja?  Grandma: Sweetie, I was the dojo.
add('nin1',  'KITCHEN', -0.737, dict(dist=2.9, h=0.7, aimH=1.4, aimR=0.0, ahead=0.3, fov=50, shift=0.2), dict(dist=2.5, h=0.75, aimH=1.4, aimR=0.0, ahead=0.3, fov=48, shift=0.2))
add('nin2',  'KITCHEN', -0.3, dict(dist=2.3, h=1.0, aimH=0.95, aimR=-0.3, fov=42), dict(dist=1.9, h=1.0, aimH=0.95, aimR=-0.3, fov=38))
add('dojo1', 'KITCHEN', -0.9, dict(dist=2.6, h=1.5, aimH=1.6, aimR=0.3, ahead=0.3, fov=40), dict(dist=2.3, h=1.5, aimH=1.6, aimR=0.3, ahead=0.3, fov=38))
add('dojo2', 'KITCHEN', -0.737, dict(dist=3.0, h=1.5, aimH=1.7, aimR=0.4, ahead=0.3, fov=50), dict(dist=2.2, h=1.5, aimH=1.7, aimR=0.4, ahead=0.3, fov=42))
# ---------------------------------------------------------------- G  Secret 3: the same grandma; Gio: Wait, we're cousins?; Grandma: 50 each, boys.
add('sec3',  'ROOM', 1.089, dict(dist=3.4, h=1.3, aimH=1.3, aimR=0.3, fov=58), dict(dist=3.0, h=1.3, aimH=1.35, aimR=0.3, fov=54))
add('twin',  'ROOM', 0.75, dict(dist=3.4, h=1.4, aimH=1.45, aimR=0.0, fov=50), dict(dist=3.0, h=1.4, aimH=1.45, aimR=0.0, fov=48))
add('same',  'ROOM', 1.089, dict(dist=3.6, h=1.2, aimH=1.35, aimR=0.0, fov=52), dict(dist=3.1, h=1.2, aimH=1.4, aimR=0.0, fov=48))
add('wait',  'ROOM', 1.5, dict(dist=2.3, h=1.5, aimH=1.6, aimR=0.0, fov=36), dict(dist=1.9, h=1.5, aimH=1.62, aimR=0.0, fov=34))
add('cous',  'ROOM', 1.089, dict(dist=3.7, h=1.35, aimH=1.45, aimR=0.0, fov=50), dict(dist=3.1, h=1.35, aimH=1.5, aimR=0.0, fov=44))
add('fifty2', 'ROOM', 0.85, dict(dist=4.4, h=0.9, aimH=1.3, aimR=0.0, fov=52), dict(dist=3.9, h=1.0, aimH=1.3, aimR=0.0, fov=50))
# ---------------------------------------------------------------- H  the asks (on the push-up floor) and the loop back to the garage sign
add('askA',  'BARN', 0.05, dict(dist=5.6, h=1.6, aimH=1.0, aimR=0.0, fov=52), dict(dist=4.8, h=1.5, aimH=1.0, aimR=0.0, fov=50))
add('askB',  'VILLA', -0.2, dict(dist=4.4, h=1.0, aimH=0.95, aimR=0.2, fov=50), dict(dist=3.9, h=1.0, aimH=0.95, aimR=0.2, fov=48))
add('askC',  'HOME', 0.35, dict(dist=6.4, h=2.0, aimH=0.95, aimR=-0.6, fov=50), dict(dist=5.8, h=1.7, aimH=1.0, aimR=-0.3, fov=50), ck=(400.4, -108.2))
add('loop',  'HOME', 0.0, dict(dist=6.2, h=1.25, aimH=1.3, aimR=-0.35, fov=52), dict(HK))   # ends on the first camera of the hook

scenes = {p: {'place': p, 'light': 0, 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': {'p': [CK[p][0], 1.6, CK[p][1]], 'yaw': 0.0}, 'marks': {}} for p in GY}
if __name__ == '__main__':
    out = os.path.join(HERE, '016_grandma.plan.json')
    json.dump({'html': 'maravista/Maravista_Studio_V3.html', 'propJs': [], 'scenes': scenes, 'shots': shots}, open(out, 'w'), indent=1)
    print('wrote', out, len(shots), 'shots')
