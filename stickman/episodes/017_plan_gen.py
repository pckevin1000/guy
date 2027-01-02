#!/usr/bin/env python3
"""Writes 017_trynot.plan.json: the Maravista plan of episode 017 (Try Not To Laugh: Dave vs Gio).
Places (all daylight, light 0, NEW worlds: none of them was used in 012 to 016): LAKE (the wooden dock: hook, stopwatch, payoff, the loop), HOOP (basketball court: the bag of gags,
the big WIN, ask 2), SURF (lifeguard beach: gag 1, the seagull), SKATE (skatepark: gag 2, the banana slip), LODGE (lawn with a tree: gag 3, the whoopee cushion bench), SAND (pink-umbrella beach: ask 1).
Every shot has a world point `ck` = (x, z) where the action happens and a view direction `ry`; cameras are written with rig() (the camera sits `dist` metres back from ck along the
view direction (+`shift` to the right), `h` above the ground, and aims at a point `aimR` to the right of and `ahead` in front of ck at height `aimH`). The episode stands the actors
relative to ck with the same axes (rel() in 017_trynot.js). Ground heights (VCS.groundAt, measured 2 Jan 2027): LAKE 0.33, HOOP 0.08, SURF -1.11, SKATE 0.08, LODGE 0.04, SAND -0.87.
The principal point of the engine camera is y = 960, so a point at the aim height sits in the middle of the frame."""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
GY = {'LAKE': 0.33, 'HOOP': 0.08, 'SURF': -1.11, 'SKATE': 0.08, 'LODGE': 0.04, 'SAND': -0.87}
CK = {'LAKE': (-631.6, -826.0), 'HOOP': (200.6, -46.7), 'SURF': (27.9, 55.6), 'SKATE': (180.8, -248.9), 'LODGE': (443.8, -1284.7), 'SAND': (155.5, 49.5)}
BY = {'LAKE': -3.078, 'HOOP': 2.82, 'SURF': -0.963, 'SKATE': -0.853, 'LODGE': -0.684, 'SAND': -1.683}   # the start view of each place (mv_scout)
shots = []
def rig(place, ck, yaw, dist=5.0, h=1.3, aimH=1.3, aimR=0.0, ahead=0.0, fov=46, shift=0.0, u=0.0):
    gy = GY[place]; F = (-math.sin(yaw), -math.cos(yaw)); R = (math.cos(yaw), -math.sin(yaw))
    p = [ck[0] - F[0] * dist + R[0] * shift, gy + h, ck[1] - F[1] * dist + R[1] * shift]
    t = [ck[0] + R[0] * aimR + F[0] * ahead, gy + aimH, ck[1] + R[1] * aimR + F[1] * ahead]
    dx, dy, dz = t[0] - p[0], t[1] - p[1], t[2] - p[2]
    return {'u': u, 'p': [round(v, 3) for v in p], 'yaw': round(math.atan2(-dx, -dz), 4), 'pitch': round(math.atan2(dy, math.hypot(dx, dz)), 4), 'fov': fov}
def add(name, place, dyaw, A, B, ck=None, fps=15, **kw):
    """A, B = dicts of rig() arguments for the first and last camera of the shot; dyaw = turn away from the place's start view"""
    ck = ck or CK[place]; yaw = BY[place] + dyaw
    cams = [rig(place, ck, yaw, u=0.0, **A), rig(place, ck, yaw, u=1.0, **B)]
    sh = {'name': name, 'scene': place, 'cam': cams, 'gy': GY[place], 'ck': list(ck), 'ry': yaw, 'marks': {}, 'dur': 2.0, 'fps': fps}
    sh.update(kw); shots.append(sh)
ECU = dict(dist=3.0, h=1.5, aimH=1.5, fov=40)      # face fills the frame (face centre about y 900)
CU = dict(dist=3.8, h=1.4, aimH=1.4, fov=44)
# ---- intro: the promise, Dave stern with the giant stopwatch, Gio with the bag
HK = dict(dist=6.2, h=1.25, aimH=1.3, aimR=0.0, fov=52)                   # the first camera of the episode; the last shot ends on it
add('hook',  'LAKE', 0.0, HK, dict(dist=6.0, h=1.25, aimH=1.3, aimR=0.0, fov=49.5))
add('dclose', 'LAKE', 0.35, dict(ECU, dist=3.4, aimH=1.62, aimR=0.0), dict(ECU, dist=2.9, aimH=1.6, aimR=0.0))
add('gbag',  'HOOP', 0.0, dict(dist=5.4, h=1.0, aimH=0.75, aimR=0.15, fov=48), dict(dist=4.8, h=1.0, aimH=0.75, aimR=0.15, fov=46))
add('dstern', 'LAKE', -0.55, dict(dist=6.0, h=1.2, aimH=1.25, aimR=0.0, fov=52), dict(dist=5.85, h=1.2, aimH=1.25, aimR=0.0, fov=49.5))
add('dmouth', 'HOOP', 0.55, dict(ECU, aimR=0.0), dict(ECU, dist=2.6, aimR=0.0))
# ---- gag 1: the seagull (SURF)
add('g1m',   'SURF', 0.0, dict(dist=6.4, h=1.5, aimH=1.15, aimR=0.15, fov=52), dict(dist=6.25, h=1.5, aimH=1.15, aimR=0.15, fov=49.5))
add('g1s',   'SURF', 0.25, dict(dist=5.0, h=1.3, aimH=1.7, aimR=0.0, fov=48), dict(dist=4.7, h=1.3, aimH=1.7, aimR=0.0, fov=46))
add('g1e',   'SURF', -0.3, dict(dist=3.9, h=1.6, aimH=1.85, aimR=0.0, fov=46), dict(dist=3.5, h=1.6, aimH=1.85, aimR=0.0, fov=46))
# ---- gag 2: the banana (SKATE)
add('g2m',   'SKATE', 0.0, dict(dist=6.2, h=1.5, aimH=1.15, aimR=0.0, fov=52), dict(dist=6.05, h=1.5, aimH=1.15, aimR=0.0, fov=49.5))
add('g2a',   'SKATE', 0.35, dict(dist=4.9, h=1.3, aimH=0.95, aimR=0.0, fov=52), dict(dist=4.8, h=1.3, aimH=0.95, aimR=0.0, fov=49.5))
add('g2b',   'SKATE', -0.45, dict(dist=4.9, h=2.4, aimH=0.8, aimR=0.0, fov=52), dict(dist=4.8, h=2.4, aimH=0.8, aimR=0.0, fov=49.5))
add('g2e',   'SKATE', 0.7, dict(ECU, aimR=0.0), dict(ECU, dist=2.6, aimR=0.0))
# ---- gag 3: the whoopee cushion (SAND for the marker, LODGE for the bench)
add('g3m',   'SAND', 0.0, dict(dist=5.6, h=1.4, aimH=1.2, aimR=0.0, fov=50), dict(dist=5.5, h=1.4, aimH=1.2, aimR=0.0, fov=47.5))
add('g3i',   'LODGE', 1.0, dict(dist=2.7, h=1.5, aimH=0.55, aimR=0.0, fov=42), dict(dist=2.4, h=1.45, aimH=0.55, aimR=0.0, fov=40))
add('g3s',   'LODGE', 0.35, dict(dist=5.8, h=0.7, aimH=1.0, aimR=-0.25, fov=52), dict(dist=5.7, h=0.7, aimH=1.0, aimR=-0.25, fov=49.5))
add('g3c',   'LODGE', -0.4, dict(dist=3.4, h=1.0, aimH=0.95, aimR=0.0, fov=42), dict(dist=3.0, h=1.0, aimH=0.9, aimR=0.0, fov=40))
# ---- payoff
add('win0',  'LAKE', -0.3, dict(dist=5.4, h=1.2, aimH=1.15, aimR=0.0, fov=50), dict(dist=5.3, h=1.2, aimH=1.15, aimR=0.0, fov=47.5))
add('win',   'HOOP', -0.35, dict(dist=3.8, h=0.45, aimH=1.2, aimR=0.0, fov=52), dict(dist=3.72, h=0.45, aimH=1.22, aimR=0.0, fov=50))
add('laugh', 'LAKE', 0.7, dict(ECU, aimR=0.0), dict(ECU, dist=2.7, aimR=0.0))
# ---- the asks, each with one card
add('ask1',  'SAND', -0.5, dict(dist=5.4, h=1.4, aimH=1.15, aimR=0.0, fov=50), dict(dist=5.3, h=1.4, aimH=1.15, aimR=0.0, fov=47.5))
add('ask2',  'HOOP', 0.0, dict(dist=3.7, h=1.4, aimH=1.35, aimR=0.0, fov=46), dict(dist=3.2, h=1.4, aimH=1.35, aimR=0.0, fov=44))
add('ask3',  'SURF', 0.5, dict(dist=4.4, h=1.3, aimH=1.3, aimR=0.0, fov=48), dict(dist=4.35, h=1.3, aimH=1.3, aimR=0.0, fov=46.5))
add('ask4',  'SKATE', -0.1, dict(dist=5.4, h=1.5, aimH=1.1, aimR=0.0, fov=50), dict(dist=5.3, h=1.5, aimH=1.1, aimR=0.0, fov=47.5))
# ---- the loop: the last shot starts near and ends exactly on the first camera of the hook
add('loop',  'LAKE', 0.0, dict(dist=6.3, h=1.3, aimH=1.3, aimR=0.0, fov=54.5), dict(HK))

scenes = {p: {'place': p, 'light': 0, 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': {'p': [CK[p][0], 1.6, CK[p][1]], 'yaw': 0.0}, 'marks': {}} for p in GY}
if __name__ == '__main__':
    out = os.path.join(HERE, '017_trynot.plan.json')
    json.dump({'html': 'maravista/Maravista_Studio_V3.html', 'propJs': [], 'scenes': scenes, 'shots': shots}, open(out, 'w'), indent=1)
    print('wrote', out, len(shots), 'shots')
