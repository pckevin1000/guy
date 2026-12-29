#!/usr/bin/env python3
"""Writes 014_resolutions.plan.json: the Maravista plan of episode 014 (Dave vs Gio: whose New Year's resolution lasts longer?).
Places: PARK (hook + loop), PALM and BLV (the list), CAFE (Gio's slice), HOOP (day 1, the gym), MART (day 2, the salad), SAND (day 6, the wind),
MARKET at night (the calendar card), LUNA (Dave gives up), PIER (Gio's throne), CITY and BLV again (the teams), SURF at sunset (the three asks).
Cameras are (metres ahead, metres right, height above the ground) of the scene's anchor, see 012_plan_gen.py / 013_plan_gen.py.
Plates: 15 frames a second; the episode snaps plate and camera to the same frame (snap() in 014_resolutions.js), so nothing is blended."""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
def back(p, yaw, d): return [round(p[0] + math.sin(yaw) * d, 3), round(p[1] + math.cos(yaw) * d, 3)]
# gy = VCS.groundAt under the actors, measured 29 Dec 2026
cf = back([26, 5.77], 1.07, 3.5)
mt = back([41.5, -0.15], 0.045, 2.0)
mt2 = back([41.5, -0.15], -0.46, 2.0)
SC = {
  'pk': dict(place='PARK',   light=0, anchor={'p': [-43, 1.6, -128], 'yaw': 0.727},    gy=0.08),
  'pm': dict(place='PALM',   light=0, anchor={'p': [68, 1.6, 33], 'yaw': 0.83},        gy=0.08),
  'bv': dict(place='BLV',    light=0, anchor={'p': [-69, 1.6, 18], 'yaw': -1.015},     gy=0.04),
  'cf': dict(place='CAFE',   light=1, anchor={'p': [cf[0], 1.6, cf[1]], 'yaw': 1.07},  gy=0.19),
  'hp': dict(place='HOOP',   light=0, anchor={'p': [202, 1.6, -51], 'yaw': 2.82},      gy=0.08),
  'mt': dict(place='MART',   light=0, anchor={'p': [mt[0], 1.6, mt[1]], 'yaw': 0.045}, gy=0.2),
  'mu': dict(place='MART',   light=0, anchor={'p': [mt2[0], 1.6, mt2[1]], 'yaw': -0.46}, gy=0.2),
  'sd': dict(place='SAND',   light=2, anchor={'p': [151, 1.6, 49], 'yaw': -1.2},       gy=-0.88),
  'se': dict(place='SAND',   light=0, anchor={'p': [151, 1.6, 49], 'yaw': -1.683},     gy=-0.88),
  'mk': dict(place='MARKET', light=3, anchor={'p': [-419.8, 1.6, -124], 'yaw': -0.06}, gy=0.08),
  'lu': dict(place='LUNA',   light=1, anchor={'p': [20, 1.6, 16], 'yaw': -1.118},      gy=0.04),
  'pr': dict(place='PIER',   light=4, anchor={'p': [120, 1.65, 64], 'yaw': math.pi},   gy=0.723),
  'ct': dict(place='CITY',   light=2, anchor={'p': [0, 1.6, -140], 'yaw': 0.0},        gy=0.04),
  'bw': dict(place='BLV',    light=1, anchor={'p': [-69, 1.6, 18], 'yaw': 0.56},       gy=0.04),
  'sf': dict(place='SURF',   light=4, anchor={'p': [23, 1.6, 59], 'yaw': -0.963},      gy=-1.11),
  'sg': dict(place='SURF',   light=4, anchor={'p': [23, 1.6, 59], 'yaw': 0.61},        gy=-1.11),
}
def P(sc, d, s, h):
    a = SC[sc]['anchor']; y = a['yaw']
    return [round(a['p'][0] - math.sin(y) * d + math.cos(y) * s, 3), round(SC[sc]['gy'] + h, 3), round(a['p'][2] - math.cos(y) * d - math.sin(y) * s, 3)]
def look(sc, frm, to, fov, u=0.0):
    p, t = P(sc, *frm), P(sc, *to); dx, dy, dz = [t[i] - p[i] for i in range(3)]
    return {'u': u, 'p': p, 'yaw': round(math.atan2(-dx, -dz), 4), 'pitch': round(math.atan2(dy, math.hypot(dx, dz)), 4), 'fov': fov}
shots = []
GY = {'beacha': -0.738}   # measured under the mark (marks.json), where it differs from the scene's
def add(name, sc, *keys, mark=(5, 0), fps=15):
    """keys: (u, frm, to, fov) ..."""
    g0 = SC[sc]['gy']
    if name in GY: SC[sc]['gy'] = GY[name]
    cams = [look(sc, k[1], k[2], k[3], k[0]) for k in keys]
    SC[sc]['gy'] = g0
    sh = {'name': name, 'scene': sc, 'cam': cams, 'marks': {'o': {'d': mark[0], 's': mark[1]}}, 'dur': 2.0, 'fps': fps}
    if name in GY: sh['gy'] = GY[name]
    shots.append(sh)

# ---- hook: the scroll unrolls across the plaza (Dave left, Gio right), then the close two-shot "who quits first?"
add('hook',   'pk', (0, (0, .15, 1.3), (5.3, .05, 1.42), 49), (1, (0.55, .12, 1.3), (5.3, .05, 1.42), 49))
add('hookb',  'pk', (0, (0, -1.3, 1.35), (5.1, 0.05, 1.45), 46), (1, (0.5, -0.9, 1.38), (5.1, 0.05, 1.45), 46), mark=(5.1, 0))
# ---- the list ticks on: "Ten resolutions. Gym," / "salad, steps!"
add('lista',  'pm', (0, (0, .4, 1.4), (5.8, 0, 1.5), 44), (1, (0.8, .2, 1.4), (5.8, 0, 1.5), 44), mark=(5.8, 0))
add('listb',  'bv', (0, (0, -1.0, 0.8), (6, 0, 1.6), 46), (1, (0.5, -0.5, 0.9), (6, 0, 1.6), 46), mark=(6, 0))
# ---- Gio: One. More pizza.
add('gio',    'cf', (0, (0, .35, 1.3), (4.7, -0.1, 1.45), 41), (1, (0.5, .25, 1.3), (4.7, -0.1, 1.45), 40), mark=(4.7, 0))
# ---- day 1: the gym
add('gyma',   'hp', (0, (0, 0, 0.45), (5, 0, 1.75), 50), (1, (0.7, 0, 0.55), (5, 0, 1.75), 48), mark=(5, 0))
add('gymb',   'hp', (0, (0.6, -1.8, 1.1), (5, 0, 1.2), 46), (0.45, (0.9, -1.7, 1.1), (5, 0, 1.2), 46), (1, (1.4, -1.3, 1.1), (5, 0, 1.2), 45), mark=(5, 0))
# ---- day 2: the supermarket, the pigeon
add('mkta',   'mu', (0, (0, .45, 1.45), (5, -0.3, 1.4), 44), (1, (0.6, .3, 1.45), (5, -0.3, 1.4), 43), mark=(5, 0))
add('mktb',   'mt', (0, (1.2, 1.5, 2.7), (4.8, 0, 1.0), 48), (1, (1.7, 1.0, 2.5), (4.8, 0, 1.0), 44), mark=(4.8, 0))
# ---- day 6: the beach, the wind
add('beacha', 'sd', (0, (0, .2, 1.25), (5, 0, 1.35), 46), (1, (0.8, 0.1, 1.25), (5, 0, 1.35), 44), mark=(5, 0))
add('beachb', 'se', (0, (1.6, 1.8, 0.9), (5, 0, 1.5), 50), (1, (1.8, 1.2, 1.0), (5, 0, 1.5), 48), mark=(5, 0))
# ---- Strava's Quitter's Day (night market)
add('stravaa', 'mk', (0, (0, 0, 1.4), (6, 0, 1.55), 46), (1, (0.6, .1, 1.4), (6, 0, 1.55), 44), mark=(6, 0))
add('stravab', 'mk', (0, (0.2, -1.0, 1.3), (5.4, -0.07, 1.65), 46), (1, (0.5, -0.5, 1.3), (5.4, -0.07, 1.65), 46), mark=(5.4, 0))
# ---- "I quit all ten": Dave, extreme close-up
add('close',  'lu', (0, (0.2, .1, 1.5), (5, 0, 1.55), 38), (1, (0.6, .1, 1.5), (5, 0, 1.55), 37), mark=(5, 0))
# ---- Gio's throne
add('thronea', 'pr', (0, (0.6, 0, 0.4), (5.6, 0, 1.9), 50), (1, (1.4, 0, 0.5), (5.6, 0, 1.9), 48), mark=(5.6, 0))
add('throneb', 'pr', (0, (0.5, 0.3, 1.5), (5.5, 0, 1.96), 46), (1, (1.4, 0.2, 1.6), (5.5, 0, 1.96), 44), mark=(5.5, 0))
# ---- teams
add('teama',  'ct', (0, (0.6, -0.7, 1.4), (5.4, 0.3, 1.5), 43), (1, (1.2, -0.4, 1.4), (5.4, 0.3, 1.5), 43), mark=(5.4, 0))
add('teamb',  'bw', (0, (0.6, .5, 1.4), (5.2, -0.15, 1.5), 43), (1, (1.1, .3, 1.4), (5.2, -0.15, 1.5), 43), mark=(5.2, 0))
# ---- the three asks
add('aska',   'sf', (0, (0, .3, 1.2), (5.4, 0, 1.8), 46), (1, (0.7, .2, 1.25), (5.4, 0, 1.8), 44), mark=(5.4, 0))
add('askb',   'sg', (0, (0.3, -1.1, 1.1), (5.2, 0.0, 1.7), 54), (1, (0.9, -0.8, 1.15), (5.2, 0.0, 1.7), 54), mark=(5.2, 0))
# ---- loop: ends on the first camera of the hook, so the cut to frame 0 is invisible
add('loop',   'pk', (0, (-0.9, .6, 1.4), (5.3, .05, 1.42), 52), (1, (0, .15, 1.3), (5.3, .05, 1.42), 49))

scenes = {k: {'place': v['place'], 'light': v['light'], 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': v['anchor'], 'marks': {}} for k, v in SC.items()}
out = os.path.join(HERE, '014_resolutions.plan.json')
json.dump({'html': 'maravista/Maravista_Studio_V3.html', 'propJs': [], 'scenes': scenes, 'shots': shots}, open(out, 'w'), indent=1)
print('wrote', out, len(shots), 'shots')
