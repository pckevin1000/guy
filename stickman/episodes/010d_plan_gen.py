#!/usr/bin/env python3
"""Writes 010d_jumbo_jet_remake.plan.json: the Maravista plan of episode 010d (the 10x jumbo jet, remade in the 006/007 pattern).
FIX of 010c: the plane stood 1.9 m ABOVE the road ("zwervend vliegtuig"): the anchor y (1.95) is the camera height, the ROAD ground is y 0.04 and the LAKE water is y -1.11
(measured with VCS.groundAt). Here every plane stands on the measured ground / floats on the measured water.
Places: ROAD (day), ROAD (evening), the airliner cabin (3D set), LAKE, HOOP (asks).  Cameras are (distance ahead, to the right, height above ground) of the scene anchor.
   python3 episodes/010d_plan_gen.py"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))

SC = {
  'rd': dict(place='ROAD', light=0, anchor={'p': [-2, 1.95, -576], 'yaw': -0.017}, gy=0.04),
  'rs': dict(place='ROAD', light=4, anchor={'p': [-2, 1.95, -576], 'yaw': -0.017}, gy=0.04),
  'lk': dict(place='LAKE', light=0, anchor={'p': [-632, 2, -832], 'yaw': -3.078}, gy=0.33),
  'hp': dict(place='HOOP', light=1, anchor={'p': [202, 2.4, -51], 'yaw': 2.82}, gy=0.08),
}
WATER = -1.11
def fwd(yaw): return (-math.sin(yaw), -math.cos(yaw))
def rgt(yaw): return (math.cos(yaw), -math.sin(yaw))
def rel(sc, d, s):
    a = SC[sc]['anchor']; F, R = fwd(a['yaw']), rgt(a['yaw'])
    return [a['p'][0] + F[0] * d + R[0] * s, a['p'][2] + F[1] * d + R[1] * s]
def P(sc, d, s, h):
    x, z = rel(sc, d, s); return [round(x, 3), round(SC[sc]['gy'] + h, 3), round(z, 3)]
def look(sc, frm, to, fov=58, u=0.0):
    p = P(sc, *frm); t = P(sc, *to)
    dx, dy, dz = t[0] - p[0], t[1] - p[1], t[2] - p[2]
    return {'u': u, 'p': p, 'yaw': round(math.atan2(-dx, -dz), 4), 'pitch': round(math.atan2(dy, math.hypot(dx, dz)), 4), 'fov': fov}
def push(sc, frm, to, frm2, to2, fov=58, fov2=None):
    return [look(sc, frm, to, fov, 0), look(sc, frm2, to2, fov2 or fov, 1)]

# ---------- planes: the airliner origin is its centre, the gear / hull touches the ground 6.25 (float: 2.34, wood: 2.23) m below it, times the scale ----------
def ground_plane(sc, d, s, yaw, scale=1.0, opts=None, anim=None):
    x, z = rel(sc, d, s)
    return {'type': 'airliner', 'p': [round(x, 3), round(SC[sc]['gy'] + 6.25 * scale, 3), round(z, 3)], 'yaw': yaw, 'scale': scale, 'onGround': False, 'opts': opts or {}, 'anim': anim}
def hull_plane(sc, d, s, yaw, scale=1.0, opts=None, anim=None, sink=0.0):   # a boat-plane: the hull sits on the ground (or the road)
    x, z = rel(sc, d, s)
    return {'type': 'airliner', 'p': [round(x, 3), round(SC[sc]['gy'] + 2.34 * scale - sink, 3), round(z, 3)], 'yaw': yaw, 'scale': scale, 'onGround': False, 'opts': dict({'float': True}, **(opts or {})), 'anim': anim}
def water_plane(sc, d, s, yaw, scale=1.0, wood=False, opts=None, anim=None, sink=0.25):   # floats on the lake: waterline at the hull
    x, z = rel(sc, d, s); off = 2.23 if wood else 2.34
    o = dict({'wood': True, 'text': ''} if wood else {'float': True}, **(opts or {}))
    return {'type': 'airliner', 'p': [round(x, 3), round(WATER + off * scale - sink * scale, 3), round(z, 3)], 'yaw': yaw, 'scale': scale, 'onGround': False, 'opts': o, 'anim': anim}

# ---------- marks ----------
RM = {'dave': {'d': 9.2, 's': -0.75}, 'gio': {'d': 8.8, 's': 0.85}}
LM = {'dave': {'d': 5.6, 's': -0.6}, 'gio': {'d': 5.2, 's': 0.8}}
HPM = {'dave': {'d': 5.6, 's': -0.85}, 'gio': {'d': 6.0, 's': 0.95}}

shots = []
def add(name, sc, cams, marks, props=None, **kw):
    sh = {'name': name, 'scene': sc, 'cam': cams, 'marks': marks, 'dur': 3.0}
    if props is not None: sh['props'] = props
    sh.update(kw); shots.append(sh)

BIG = lambda anim=None: ground_plane('rd', 62, 9, -2.0, anim=anim)              # the hero view: nose to the camera, 3/4
MINI = lambda: ground_plane('rd', 11.5, 3.6, -0.6, scale=0.1, opts={'text': ''})   # a normal plane (a tenth), next to Gio
# ===== 1. hook: Dave big, the plane towers behind, Gio proudly beside a normal one =====
add('hook', 'rd', push('rd', (4.6, 0.05, 1.4), (9.2, 0.05, 1.75), (5.0, 0.05, 1.45), (9.2, 0.05, 1.8), 56, 54), RM, [BIG(), MINI()], fps=8)
add('ten', 'rd', push('rd', (3.8, 0.6, 1.0), (10.4, 0.5, 1.1), (4.2, 0.6, 1.05), (10.4, 0.5, 1.1), 54, 50), RM, [BIG(), MINI()], fps=8)

# ===== 2. the cabin (a 3D set in the air, the world is hidden): Gio shoves Dave in, then the endless aisle =====
PX, PY, PZ = -134, 80, -676
FY = -1.3
az = PZ - 1.18
CAB = [{'type': 'cabin', 'p': [PX, PY, PZ], 'onGround': False}]
def cabcam(x0, x1, z0=None, z1=None, y=0.75, fov=62):
    z0 = az + 0.3 if z0 is None else z0; z1 = z0 if z1 is None else z1
    return [{'u': 0, 'p': [x0, PY + y, z0], 'yaw': -math.pi / 2, 'pitch': -0.07, 'fov': fov}, {'u': 1, 'p': [x1, PY + y, z1], 'yaw': -math.pi / 2, 'pitch': -0.075, 'fov': fov}]
add('fly', 'rd', cabcam(PX - 13.4, PX - 12.4, az + 0.9, az + 0.5, 0.85, 56), {'gio': [PX - 10.3, az + 0.35, PY + FY], 'dave': [PX - 8.9, az - 0.05, PY + FY]}, CAB,
    isolate={'bg': '#0b0d11'}, anchor={'p': [PX - 13.4, PY + 0.85, az + 0.9], 'yaw': -math.pi / 2}, fps=15)
add('huge', 'rd', cabcam(PX - 13, PX - 10.5), {'gio': [PX + 9.0, az + 0.8, PY + FY], 'dave': [PX - 5.2, az - 0.6, PY + FY]}, CAB,
    isolate={'bg': '#0b0d11'}, anchor={'p': [PX - 13, PY + 0.75, az], 'yaw': -math.pi / 2}, fps=30)

# ===== 3. problem 1 and the climb: 2D sky (no plate) =====
# ===== 4. problem 2: the wings x100 and the weight x1000 =====
P2 = lambda anim=None: ground_plane('rd', 46, -6, -0.75, anim=anim)
add('p2', 'rd', push('rd', (4.0, 0.0, 1.5), (9.2, -1.2, 1.7), (4.4, 0.0, 1.5), (9.2, -1.2, 1.7), 46, 42), RM, [P2()], fps=6)
add('wings', 'rd', push('rd', (4.4, 0.4, 1.5), (9.2, 0.0, 2.2), (4.8, 0.4, 1.5), (9.2, 0.0, 2.2), 56, 52), RM, [P2()], fps=8)
SQ = [{'u': 0, 'squash': 0.0, 'dy': 0}, {'u': 0.55, 'squash': 1.0, 'dy': -0.45}, {'u': 1, 'squash': 1.0, 'dy': -0.5}]
add('weight', 'rd', push('rd', (4.2, 0.0, 1.3), (9.2, 0.0, 1.9), (4.6, 0.0, 1.3), (9.2, 0.0, 1.9), 58, 54), RM, [P2(SQ)], fps=15)

# ===== 5. takeoff (evening), the snail, the snap =====
PS = lambda anim=None, opts=None: ground_plane('rs', 44, 0, 0.0, opts=opts, anim=anim)    # nose to the right, wings toward / away from the camera
add('takeoff', 'rs', push('rs', (3.4, 0.05, 1.4), (9.0, 0.05, 1.6), (3.8, 0.05, 1.4), (9.0, 0.05, 1.6), 56, 52), RM, [ground_plane('rs', 44, 0, -0.5)], fps=8)
SNM = dict(RM, dave={'d': 8.0, 's': -0.6})
add('snail', 'rs', push('rs', (2.2, 0.0, 0.9), (9.0, 0.2, 1.0), (2.6, 0.0, 0.9), (9.0, 0.2, 1.0), 62, 58), SNM, [ground_plane('rs', 44, 0, -0.5)], fps=8)
FLEXSNAP = [{'u': 0, 'flex': 3.6, 'snap': 0.0}, {'u': 0.3, 'flex': 4.0, 'snap': 0.02}, {'u': 1, 'flex': 4.0, 'snap': 1.0}]
# the camera of 010c 'snap' (wing tip side, looking along the wing), Dave and Gio 3.6 m in front of it
_c = (12.0, 18.0); _t = (26.0, -6.0); _f = (_t[0] - _c[0], _t[1] - _c[1]); _n = math.hypot(*_f); _f = (_f[0] / _n, _f[1] / _n); _r = (-_f[1], _f[0])
_b = (_c[0] + 5.6 * _f[0], _c[1] + 5.6 * _f[1])
SNM2 = {'dave': {'d': round(_b[0] - 0.75 * _r[0], 2), 's': round(_b[1] - 0.75 * _r[1], 2)}, 'gio': {'d': round(_b[0] + 0.85 * _r[0], 2), 's': round(_b[1] + 0.85 * _r[1], 2)}}
add('snap', 'rs', push('rs', (12.0, 18.0, 1.7), (26, -6, 6.0), (12.3, 17.6, 1.7), (26, -6, 5.2), 58, 54), SNM2, [ground_plane('rs', 46, 0, 0.0, anim=FLEXSNAP)], fps=15)
add('boat', 'rs', push('rs', (3.6, 0.05, 1.3), (9.0, 0.05, 1.5), (4.0, 0.05, 1.3), (9.0, 0.05, 1.5), 58, 54), RM,
    [hull_plane('rs', 40, -4, -0.8, opts={'snap': 1.0, 'hideOuter': True, 'flex': 0})], fps=8)

# ===== 6. the lake: it floats, the Spruce Goose =====
add('floats', 'lk', push('lk', (0.2, 0.1, 1.4), (36.0, -1.0, 2.0), (0.6, 0.1, 1.4), (36.0, -1.0, 2.0), 58, 54), LM,
    [water_plane('lk', 31, -4.5, 2.1, scale=0.5, opts={'snap': 1.0, 'hideOuter': True}, anim=[{'u': 0, 'dy': -0.3}, {'u': 0.5, 'dy': 0.05}, {'u': 1, 'dy': -0.05}])], fps=12)
add('goose', 'lk', push('lk', (0.2, -0.2, 1.4), (36.0, 0.0, 2.0), (0.6, -0.2, 1.4), (36.0, 0.0, 2.0), 58, 54), LM,
    [water_plane('lk', 31, 4.0, 2.3, scale=0.5, wood=True)], fps=8)
add('mile', 'lk', push('lk', (0.4, 0.3, 1.3), (36.0, 0.5, 2.2), (0.4, 0.3, 1.3), (36.0, 0.5, 2.2), 58, 56), LM,
    [water_plane('lk', 31, 4.0, 2.3, scale=0.5, wood=True)], fps=8)

# ===== 7. the asks (the basketball court) =====
add('ask1', 'hp', push('hp', (1.2, 0.0, 1.5), (5.8, 0.0, 1.5), (1.6, 0.0, 1.5), (5.8, 0.0, 1.5), 62, 58), HPM, fps=6)
add('ask2', 'hp', push('hp', (1.2, 2.0, 1.5), (6.0, 0.0, 1.5), (1.6, 1.8, 1.5), (6.0, 0.0, 1.5), 62, 58), HPM, fps=6)
add('ask3', 'hp', push('hp', (1.2, -2.0, 1.5), (6.0, 0.0, 1.5), (1.6, -1.8, 1.5), (6.0, 0.0, 1.5), 62, 58), HPM, fps=6)
# ===== 8. the tease + the loop: something twice as big, parked behind them; Dave looks up =====
add('next', 'rd', push('rd', (4.6, 0.05, 1.0), (9.2, 0.05, 2.6), (5.0, 0.05, 1.0), (9.2, 0.05, 3.2), 64, 66), RM, [ground_plane('rd', 85, 14, -2.0, scale=1.8)], fps=8)
add('loop', 'rd', push('rd', (4.6, 0.05, 1.4), (9.2, 0.05, 1.75), (4.6, 0.05, 1.4), (9.2, 0.05, 1.75), 56, 56), RM, [BIG(), MINI()], fps=8)

scenes = {}
for k, v in SC.items():
    scenes[k] = {'place': v['place'], 'light': v['light'], 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': v['anchor'], 'marks': {}}
plan = {'html': 'maravista/Maravista_Studio_V3.html', 'propJs': ['mv_props.js', 'mv_props_interior.js'], 'scenes': scenes, 'shots': shots}
out = os.path.join(HERE, '010d_jumbo_jet_remake.plan.json')
json.dump(plan, open(out, 'w'), indent=1)
print('wrote', out, len(shots), 'plan shots')
