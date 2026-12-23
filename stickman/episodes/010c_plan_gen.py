#!/usr/bin/env python3
"""Writes 010c_jumbo_jet_3d.plan.json: the Maravista plan of episode 010c, with real 3D props (mv_props.js).
Planes are placed in the world, cameras are given in plane-local metres and turned into yaw/pitch here.
   python3 episodes/010c_plan_gen.py"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROAD = {'place': 'ROAD', 'light': 0, 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': {'p': [-2, 1.95, -576], 'yaw': -0.017}}
LAKE = {'place': 'LAKE', 'light': 0, 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': {'p': [-632, 2, -832], 'yaw': -3.078}}
GY = 1.95            # road level
PX, PY, PZ = -134, 80, -676   # the interior sets float here (the world is hidden for them)
FY = -1.3            # cabin floor below the cabin axis

def fwd(yaw): return (-math.sin(yaw), -math.cos(yaw))
def rgt(yaw): return (math.cos(yaw), -math.sin(yaw))
def rel(anchor, d, s):
    F, R = fwd(anchor['yaw']), rgt(anchor['yaw'])
    return [anchor['p'][0] + F[0] * d + R[0] * s, anchor['p'][2] + F[1] * d + R[1] * s]
def look(p, t, fov=60, u=0.0):
    dx, dy, dz = t[0] - p[0], t[1] - p[1], t[2] - p[2]
    return {'u': u, 'p': [round(v, 3) for v in p], 'yaw': round(math.atan2(-dx, -dz), 4), 'pitch': round(math.atan2(dy, math.hypot(dx, dz)), 4), 'fov': fov}
def to_world(origin, yaw, sc, loc):   # plane-local metres -> world (three.js rotation about Y)
    x, y, z = [v * sc for v in loc]
    c, s = math.cos(yaw), math.sin(yaw)
    return [origin[0] + x * c + z * s, origin[1] + y, origin[2] - x * s + z * c]

shots = []
def add(name, scene, cams, props=None, marks=None, isolate=None, anchor=None, **kw):
    sh = {'name': name, 'scene': scene, 'cam': cams, 'props': props or []}
    if marks: sh['marks'] = marks
    if isolate: sh['isolate'] = isolate
    if anchor: sh['anchor'] = anchor
    sh.update(kw); shots.append(sh)
    return sh

# ---------- the road: Gio's big plane P1, a normal one (scale 0.1) beside the people ----------
A = ROAD['anchor']
def road_plane(d, s, yaw, **o):
    x, z = rel(A, d, s)
    return {'type': 'airliner', 'p': [x, GY + 6.25 * o.get('scale', 1), z], 'yaw': yaw, 'scale': o.get('scale', 1), 'onGround': False, 'opts': o.get('opts', {}), 'anim': o.get('anim')}
def mini(d, s, yaw): return road_plane(d, s, yaw, scale=0.1, opts={'text': ''})

# 1. hook: low three-quarter hero view, slow push-in, the two of them in front
add('hook', 'road', [{'u': 0, 'p': [-2, 1.5, -576], 'yaw': -0.017, 'pitch': 0.17, 'fov': 56}, {'u': 1, 'p': [-2, 1.5, -578], 'yaw': -0.005, 'pitch': 0.165, 'fov': 54}],
    [road_plane(60, 8, -2.0), mini(19, -3.2, -0.6)], {'dave': {'d': 10.5, 's': -1.5}, 'gio': {'d': 9.8, 's': 0.5}})
# 2. ten: low and close, the big one towers, the normal one next to them
add('ten', 'road', [{'u': 0, 'p': [-3, 1.0, -576], 'yaw': -0.017, 'pitch': 0.30, 'fov': 70}, {'u': 1, 'p': [-3, 1.0, -577.5], 'yaw': -0.017, 'pitch': 0.315, 'fov': 70}],
    [road_plane(50, 4, -1.3), mini(22, 3.3, -0.35)], {'dave': {'d': 9, 's': -1.8}, 'gio': {'d': 8.4, 's': -0.2}})
# 3. fly: Dave looks up at the nose
add('fly', 'road', [{'u': 0, 'p': [-2, 1.2, -576], 'yaw': -0.017, 'pitch': 0.55, 'fov': 74}, {'u': 1, 'p': [-2, 1.2, -576], 'yaw': -0.017, 'pitch': 0.52, 'fov': 74}],
    [road_plane(36, -3, -1.7)], {'dave': {'d': 10, 's': 0.4}})

# 4. the cabin: a long push down the aisle, Gio shows it off
az = PZ - 1.18
add('huge', 'road', [{'u': 0, 'p': [PX - 13, PY + 0.75, az], 'yaw': -math.pi / 2, 'pitch': -0.07, 'fov': 62}, {'u': 1, 'p': [PX - 10.5, PY + 0.75, az], 'yaw': -math.pi / 2, 'pitch': -0.075, 'fov': 62}],
    [{'type': 'cabin', 'p': [PX, PY, PZ], 'onGround': False}], {'gio': [PX + 1.5, az + 0.8, PY + FY], 'dave': [PX - 6.0, az - 0.8, PY + FY]}, isolate={'bg': '#0b0d11'}, anchor={'p': [PX - 13, PY + 0.75, az], 'yaw': -math.pi / 2}, fps=30)

# ---------- wing, gear and snap: one plane, parked at 40 m, yaw 0 (nose +x) ----------
d0, s0 = 40, 0
ox, oz = rel(A, d0, s0); O = [ox, GY + 6.25, oz]
def P0(anim=None, opts=None): return {'type': 'airliner', 'p': O, 'yaw': 0, 'onGround': False, 'opts': opts or {}, 'anim': anim}
def L(loc): return to_world(O, 0, 1, loc)
add('wing', 'road', [look(L([8, -4.0, 30]), L([-2, -1.5, 14]), 62, 0), look(L([6.5, -3.8, 30]), L([-3, -1.2, 14.5]), 62, 1)], [P0()])
add('heavy', 'road', [look(L([-3.5, -3.2, 10.8]), L([-0.5, -5.2, 5.6]), 60, 0), look(L([-3.3, -3.5, 11.0]), L([-0.5, -5.3, 5.6]), 60, 1)], [P0(anim=[{'u': 0, 'squash': 0.0}, {'u': 1, 'squash': 0.55}])])
add('heavy2', 'road', [{'u': 0, 'p': [-2, 1.3, -576], 'yaw': -0.017, 'pitch': 0.2, 'fov': 60}, {'u': 1, 'p': [-2, 1.2, -577], 'yaw': -0.017, 'pitch': 0.205, 'fov': 60}],
    [road_plane(56, 6, -2.0, anim=[{'u': 0, 'squash': 0.55, 'dy': 0}, {'u': 0.6, 'squash': 1.0, 'dy': -0.45}, {'u': 1, 'squash': 1.0, 'dy': -0.5}])])
add('wingzoom', 'road', [look(L([28, -2.5, 46]), L([-6, 2, 22]), 60, 0), look(L([26.5, -3.0, 44]), L([-6.5, 1.8, 22]), 60, 1)], [P0(anim=[{'u': 0, 'flex': 0.4}, {'u': 1, 'flex': 3.6}])])
add('snap', 'road', [look(L([18, -4.5, 34]), L([-6, 0.5, 20]), 58, 0), look(L([17.2, -4.5, 34.8]), L([-6.4, 0.5, 20.6]), 58, 1)], [P0(anim=[{'u': 0, 'flex': 3.6, 'snap': 0.0}, {'u': 0.15, 'flex': 4.0, 'snap': 0.02}, {'u': 1, 'flex': 4.0, 'snap': 1.0}])])

# ---------- the lake ----------
AL = LAKE['anchor']
WATER = 0.0
def lake_plane(d, s, yaw, **o):
    x, z = rel(AL, d, s)
    return {'type': 'airliner', 'rel': {'d': d, 's': s, 'y': WATER}, 'yaw': yaw, 'opts': o.get('opts', {}), 'anim': o.get('anim'), 'scale': o.get('scale', 1)}
add('lake', 'lake', [{'u': 0, 'p': [-632, 2, -832], 'yaw': -3.078, 'pitch': 0.02, 'fov': 52}], marks={'gio': {'d': 5.2, 's': 0.5}, 'dave': {'d': 6.0, 's': -0.7}})
def LK(y, pit0, pit1=None, fov=58, yaw1=-3.078):
    return [{'u': 0, 'p': [-632, y, -832], 'yaw': -3.078, 'pitch': pit0, 'fov': fov}, {'u': 1, 'p': [-632, y, -832], 'yaw': yaw1, 'pitch': pit0 if pit1 is None else pit1, 'fov': fov}]
add('noprob', 'lake', LK(3.2, 0.07, 0.08, 56),
    [lake_plane(66, -3, 2.9, scale=0.62, opts={'float': True, 'snap': 1.0, 'hideOuter': True, 'flex': 0}, anim=[{'u': 0, 'dy': 0}, {'u': 1, 'dy': 0.3}])], {'gio': {'d': 5.2, 's': 0.5}, 'dave': {'d': 6.0, 's': -0.7}})
add('float', 'lake', LK(3.2, 0.07, 0.07, 56),
    [lake_plane(60, -3, 2.75, scale=0.74, opts={'float': True, 'snap': 1.0, 'hideOuter': True}, anim=[{'u': 0, 'dy': -0.5}, {'u': 0.5, 'dy': 0.1}, {'u': 1, 'dy': -0.1}])])
add('goose', 'lake', [{'u': 0, 'p': [-632, 1.6, -832], 'yaw': -3.078, 'pitch': 0.08, 'fov': 56}, {'u': 1, 'p': [-632.3, 1.6, -831], 'yaw': -3.085, 'pitch': 0.08, 'fov': 55}],
    [lake_plane(88, -3, 3.08, opts={'wood': True, 'text': ''}, anim=[{'u': 0, 'dy': 0}, {'u': 1, 'dy': 0.15}])])
add('wood', 'lake', [{'u': 0, 'p': [-632, 6, -832], 'yaw': -3.078, 'pitch': -0.05, 'fov': 56}, {'u': 1, 'p': [-631, 5.7, -830.5], 'yaw': -3.03, 'pitch': -0.045, 'fov': 54}],
    [lake_plane(60, -6, 2.2, opts={'wood': True, 'text': ''})])
GS = 0.8   # the wooden plane flies past at 80 percent, so a whole plane fits the width of the portrait frame
add('goose2', 'lake', LK(3.5, 0.10, 0.12),
    [lake_plane(64, 0, 0.0, scale=GS, opts={'wood': True, 'text': ''}, anim=[{'u': 0, 'dx': -30 * GS, 'dy': 0.0, 'pitch': 0.0}, {'u': 1, 'dx': 26 * GS, 'dy': 2.2, 'pitch': 0.06}])])
add('goose3', 'lake', LK(3.5, 0.12, 0.17, yaw1=-2.9),
    [lake_plane(64, 0, 0.0, scale=GS, opts={'wood': True, 'text': ''}, anim=[{'u': 0, 'dx': 26 * GS, 'dy': 2.2, 'pitch': 0.06}, {'u': 1, 'dx': 50 * GS, 'dy': 10.0, 'pitch': 0.12}])])

# ---------- the end: something huge overhead ----------
add('look', 'road', [{'u': 0, 'p': [-2, 1.2, -576], 'yaw': -0.017, 'pitch': 0.45, 'fov': 80}, {'u': 1, 'p': [-2, 1.2, -576], 'yaw': -0.017, 'pitch': 0.52, 'fov': 80}],
    [{'type': 'airliner', 'p': [rel(A, 32, 6)[0], GY + 48, rel(A, 32, 6)[1]], 'yaw': -1.2, 'scale': 3, 'onGround': False, 'anim': [{'u': 0, 'dz': 10}, {'u': 1, 'dz': 2}]}], {'dave': {'d': 6.8, 's': -0.8}, 'gio': {'d': 6.4, 's': 0.9}})

FAST = {'hook': 15, 'ten': 15, 'fly': 15, 'huge': 30, 'wing': 15, 'heavy': 15, 'heavy2': 15, 'wingzoom': 20, 'snap': 30, 'goose': 15, 'wood': 20, 'goose2': 30, 'goose3': 30, 'look': 20}   # moving camera or plane: plate frames per second (the engine blends two plates, so a slow camera plus enough frames means no ghosting)
for sh in shots:
    if sh['name'] in FAST: sh['fps'] = FAST[sh['name']]

plan = {'html': 'maravista/Maravista_Studio_V3.html', 'scenes': {'road': ROAD, 'lake': LAKE}, 'shots': shots}
out = os.path.join(HERE, '010c_jumbo_jet_3d.plan.json')
json.dump(plan, open(out, 'w'), indent=1)
print('wrote', out, len(shots), 'plan shots')
