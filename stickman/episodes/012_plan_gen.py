#!/usr/bin/env python3
"""Writes 012_swipe.plan.json: the Maravista plan of episode 012 (2 SECONDS TO LIVE: why a Short dies in 2 seconds).
Places: PIER (hook, the 55.8% viewers, payoff, asks and loop, from four sides), CAFE (death 1), GAS (death 2), SHOW (death 3).
Cameras are written as (distance ahead, to the right, height above the ground) of each scene's anchor, like 011b_plan_gen.py.
Render the plates:  MV_META=<meta.json> node mv_render.js episodes/012_swipe.plan.json <plates dir>
(meta.json = the file render.js writes; it gives every shot its real length).   python3 episodes/012_plan_gen.py"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))

# gy = ground height under the actors (VCS.groundAt, measured 27 Dec 2026): pier deck 0.723, cafe pavement 0.19, gas forecourt 0.04, show plaza 0.079
SC = {
  'ph': dict(place='PIER', light=4, anchor={'p': [120, 1.65, 64], 'yaw': math.pi},  gy=0.723),   # looks at the ferris wheel
  'pb': dict(place='PIER', light=4, anchor={'p': [120, 1.65, 68], 'yaw': 0.0},      gy=0.723),   # looks back at the city street
  'pc': dict(place='PIER', light=4, anchor={'p': [117, 1.65, 66], 'yaw': math.pi - 0.62}, gy=0.723),   # looks along the sea edge
  'cf': dict(place='CAFE', light=1, anchor={'p': [26, 1.8, 5.77], 'yaw': 1.033},    gy=0.19),
  'gs': dict(place='GAS',  light=0, anchor={'p': [91, 2.31, -521], 'yaw': 0.785},   gy=0.04),
  'sh': dict(place='SHOW', light=3, anchor={'p': [60, 1.65, -347], 'yaw': 0.0},     gy=0.079),
}
def fwd(yaw): return (-math.sin(yaw), -math.cos(yaw))
def rgt(yaw): return (math.cos(yaw), -math.sin(yaw))
def rel(sc, d, s):
    a = SC[sc]['anchor']; F, R = fwd(a['yaw']), rgt(a['yaw'])
    return [a['p'][0] + F[0] * d + R[0] * s, a['p'][2] + F[1] * d + R[1] * s]
def P(sc, d, s, h):
    x, z = rel(sc, d, s); return [round(x, 3), round(SC[sc]['gy'] + h, 3), round(z, 3)]
def look(sc, frm, to, fov=50, u=0.0):
    p = P(sc, *frm); t = P(sc, *to)
    dx, dy, dz = t[0] - p[0], t[1] - p[1], t[2] - p[2]
    return {'u': u, 'p': p, 'yaw': round(math.atan2(-dx, -dz), 4), 'pitch': round(math.atan2(dy, math.hypot(dx, dz)), 4), 'fov': fov}
def one(sc, frm, to, fov): return [look(sc, frm, to, fov, 0)]
def push(sc, frm, to, frm2, to2, fov=50, fov2=None):
    return [look(sc, frm, to, fov, 0), look(sc, frm2, to2, fov2 or fov, 1)]

shots = []
def add(name, sc, cams, marks, fps=6, **kw):
    sh = {'name': name, 'scene': sc, 'cam': cams, 'marks': marks, 'dur': 2.0, 'fps': fps}
    sh.update(kw); shots.append(sh)
M = lambda d, s: {'d': d, 's': s}

# ===================== HOOK: the pier, the giant thumb hangs over Dave =====================
HK = {'dave': M(4.6, 0.0)}
add('hook', 'ph', push('ph', (0.3, 0.0, 1.42), (4.6, 0.0, 1.78), (0.6, 0.0, 1.42), (4.6, 0.0, 1.78), 42, 40), HK, fps=8)
add('low', 'ph', push('ph', (1.0, 0.0, 0.55), (4.6, 0.0, 2.3), (1.5, 0.0, 0.5), (4.6, 0.0, 2.3), 48, 44), HK, fps=8)
add('ask', 'ph', push('ph', (0.0, 0.3, 1.45), (6.2, 0.25, 1.75), (0.5, 0.3, 1.45), (6.2, 0.25, 1.75), 54, 50), {'dave': M(5.0, -0.4), 'gio': M(7.6, 0.95)})
add('thumbq', 'ph', push('ph', (-0.6, 0.0, 1.5), (5.2, 0.0, 1.9), (0.3, 0.0, 1.5), (5.2, 0.0, 2.15), 52, 46), {'dave': M(5.2, 0.0)}, fps=8)
# ===================== the feed + 55.8%: the pier looking back at the city =====================
add('feed', 'pb', push('pb', (0.0, 0.5, 1.45), (4.6, 0.35, 1.72), (0.4, 0.45, 1.45), (4.6, 0.35, 1.72), 42, 40), {'gio': M(4.6, 0.0)}, fps=6)
VW = {'gio': M(4.6, -0.7)}
for i in range(9): VW['v%d' % (i + 1)] = M(13.4 + 0.7 * (i % 2), -3.0 + 0.75 * i)
add('half', 'pb', push('pb', (-0.8, 0.0, 1.5), (14.0, 0.0, 1.6), (-0.2, 0.0, 1.5), (14.0, 0.0, 1.6), 52, 50), VW, fps=6)
add('swipe', 'pb', push('pb', (4.0, 3.2, 1.1), (13.8, -0.4, 1.5), (4.6, 2.8, 1.1), (13.8, -0.4, 1.5), 44, 42), VW, fps=6)
# ===================== DEATH 1: the cafe, the slow hello =====================
CFM = {'dave': M(5.8, 0.3)}
add('d1a', 'cf', push('cf', (0.6, -0.6, 1.45), (5.8, 0.3, 1.25), (1.3, -0.3, 1.45), (5.8, 0.3, 1.25), 52, 48), CFM, fps=6)
add('d1b', 'cf', push('cf', (1.5, 0.3, 1.15), (5.8, 0.3, 1.3), (2.0, 0.3, 1.15), (5.8, 0.3, 1.3), 40, 38), CFM, fps=6)
add('d1c', 'cf', push('cf', (2.3, 1.1, 1.15), (5.8, 0.3, 1.3), (2.7, 1.0, 1.15), (5.8, 0.3, 1.3), 38, 35), CFM, fps=6)
add('d1d', 'cf', push('cf', (0.0, 0.7, 1.6), (5.8, 0.3, 1.2), (0.5, 0.6, 1.6), (5.8, 0.3, 1.2), 58, 56), CFM, fps=8)
# ===================== DEATH 2: the gas station, nothing happens =====================
add('d2a', 'gs', push('gs', (0.0, 0.0, 1.45), (9.0, 0.0, 1.2), (1.2, 0.0, 1.45), (9.0, 0.0, 1.2), 56, 52), {'dave': M(9.0, 0.0)}, fps=6)
add('d2b', 'gs', push('gs', (1.0, 2.6, 0.8), (9.0, -0.3, 1.1), (1.6, 2.2, 0.8), (9.0, -0.3, 1.1), 50, 46), {'dave': M(9.0, -0.3)}, fps=6)
add('d2c', 'gs', push('gs', (0.0, -0.8, 1.45), (7.5, 0.4, 1.5), (0.4, -0.7, 1.45), (7.5, 0.4, 1.5), 46, 44), {'gio': M(5.0, -0.3), 'dave': M(9.8, 1.2)}, fps=6)
add('d2d', 'gs', push('gs', (3.4, 0.0, 1.3), (9.0, 0.0, 1.9), (3.9, 0.0, 1.3), (9.0, 0.0, 1.9), 38, 36), {'dave': M(9.0, 0.0)}, fps=6)
# ===================== DEATH 3: the stage, the good part comes late =====================
SHM = {'dave': M(8.0, -0.5), 'rocket': M(8.8, 1.1), 'gio': M(6.0, -1.0)}
add('d3a', 'sh', push('sh', (0.0, 0.0, 1.6), (8.2, 0.0, 1.8), (1.0, 0.0, 1.6), (8.2, 0.0, 1.8), 56, 52), SHM, fps=6)
add('d3b', 'sh', push('sh', (3.0, 0.4, 2.3), (8.4, 0.2, 0.6), (3.6, 0.4, 2.3), (8.4, 0.2, 0.6), 50, 46), SHM, fps=6)
add('d3c', 'sh', push('sh', (2.6, 0.3, 1.4), (8.0, -0.5, 1.9), (3.0, 0.3, 1.4), (8.0, -0.5, 1.9), 40, 38), SHM, fps=6)
add('d3d', 'sh', push('sh', (0.0, 0.2, 1.2), (9.0, 0.5, 2.8), (0.6, 0.2, 1.2), (9.0, 0.5, 3.2), 62, 60), SHM, fps=8)
add('d3e', 'sh', push('sh', (1.4, -0.2, 1.5), (6.0, -1.0, 1.8), (1.8, -0.2, 1.5), (6.0, -1.0, 1.8), 40, 38), SHM, fps=6)
# ===================== PAYOFF + ASKS + LOOP: back on the pier =====================
add('best', 'ph', push('ph', (0.6, 1.6, 1.4), (6.2, -0.1, 1.8), (1.0, 1.4, 1.4), (6.2, -0.1, 1.8), 46, 42), {'gio': M(5.4, 0.6), 'dave': M(7.0, -0.7)}, fps=6)
add('like', 'pb', push('pb', (0.0, 0.0, 1.5), (5.2, -0.4, 1.8), (0.4, 0.0, 1.5), (5.2, -0.4, 1.8), 46, 42), {'dave': M(5.2, -0.4)}, fps=6)
add('watch', 'pc', push('pc', (0.0, 0.0, 1.4), (5.0, 0.0, 1.75), (0.5, 0.0, 1.4), (5.0, 0.0, 1.75), 44, 40), {'gio': M(5.0, 0.35), 'dave': M(7.0, -0.85)}, fps=6)
AS = {'dave': M(6.8, -0.75), 'gio': M(7.0, 0.75)}
add('asks1', 'ph', push('ph', (0.0, 0.0, 1.3), (6.9, 0.0, 2.15), (0.8, 0.0, 1.3), (6.9, 0.0, 2.15), 50, 46), AS, fps=6)
add('asks2', 'pb', push('pb', (0.0, 0.0, 1.3), (6.9, 0.0, 2.15), (0.8, 0.0, 1.3), (6.9, 0.0, 2.15), 50, 46), AS, fps=6)
add('loop', 'ph', one('ph', (0.3, 0.0, 1.42), (4.6, 0.0, 1.78), 42), HK)

scenes = {}
for k, v in SC.items():
    scenes[k] = {'place': v['place'], 'light': v['light'], 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': v['anchor'], 'marks': {}}
plan = {'html': 'maravista/Maravista_Studio_V3.html', 'propJs': ['mv_props.js'], 'scenes': scenes, 'shots': shots}
out = os.path.join(HERE, '012_swipe.plan.json')
json.dump(plan, open(out, 'w'), indent=1)
print('wrote', out, len(shots), 'shots')
