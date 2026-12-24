#!/usr/bin/env python3
"""Writes 011b_bucket_battle.plan.json: the Maravista plan of episode 011b (the bucket battle, remade in the 006/007 pattern).
Four places: SKATE (Team Dave camp), QUAY (pirate ship, Team Gio camp), MARKET (the bucket plaza, hook + finale), HOOP (the asks).
Cameras are written as (distance ahead, to the right, height above the ground) of each scene's anchor.   python3 episodes/011b_plan_gen.py"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))

SC = {
  'sk': dict(place='SKATE',  light=1, anchor={'p': [176.25, 2.36, -245], 'yaw': -0.403}, gy=0.08),
  'qy': dict(place='QUAY',   light=4, anchor={'p': [-304.12, 1.65, 64], 'yaw': 3.12},    gy=0.42),
  'mk': dict(place='MARKET', light=0, anchor={'p': [-419.8, 2.1, -124], 'yaw': -0.062},  gy=0.079),
  'hp': dict(place='HOOP',   light=1, anchor={'p': [202, 2.4, -51], 'yaw': 2.82},        gy=0.08),
}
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

# ---------- marks ----------
MK = {'dave': {'d': 9.45, 's': -0.2}, 'gio': {'d': 9.2, 's': 1.3}, 'pirate': {'d': 8.4, 's': 3.6},
      'td': {'d': 12.0, 's': -3.0}, 'tg': {'d': 12.0, 's': 3.2}}
SKM = {'dave': {'d': 4.6, 's': -1.7}, 'gio': {'d': 4.6, 's': 2.6}, 'skater': {'d': 6.2, 's': 5.0}}
for i in range(5): SKM['s%d' % (i + 1)] = {'d': 8.4 + (i % 2) * 0.5, 's': -2.4 + i * 1.2}
QYM = {'dave': {'d': 5.2, 's': -0.4}, 'cap': {'d': 12.4, 's': 0.0}, 'gio': {'d': 4.6, 's': 0.9}}
for i in range(8): QYM['g%d' % (i + 1)] = {'d': 7.0 if i < 4 else 8.7, 's': [-1.3, -0.45, 0.45, 1.3][i] if i < 4 else [-0.9, -0.3, 0.3, 0.9][i - 4]}
HPM = {'dave': {'d': 5.6, 's': -0.85}, 'gio': {'d': 6.0, 's': 0.95}}

# ---------- props at the plaza ----------
YAW_MK = SC['mk']['anchor']['yaw']
def trap(anim, scale=1.0):
    return {'type': 'bucketTrap', 'rel': {'d': 10.0, 's': -0.2}, 'yaw': YAW_MK, 'scale': scale, 'opts': {}, 'anim': anim}
def flags(t0=0.0, t1=4.0):
    return [{'type': 'flag', 'rel': {'d': 14.6, 's': -4.4}, 'yaw': YAW_MK, 'opts': {'col': '#16b8b0', 'letter': 'D', 'ink': '#ff7a59'}, 'anim': [{'u': 0, 't': t0}, {'u': 1, 't': t1}]},
            {'type': 'flag', 'rel': {'d': 14.6, 's': 4.6}, 'yaw': YAW_MK, 'opts': {'col': '#7b5cf0', 'letter': 'G', 'ink': '#ffe04d'}, 'anim': [{'u': 0, 't': t0 + 1.3}, {'u': 1, 't': t1 + 1.3}]}]
def bags():
    return [{'type': 'sandbags', 'rel': {'d': 15.4, 's': -2.9}, 'yaw': YAW_MK, 'opts': {'n': 8, 'rows': 3, 'r': 30, 'arc': 0.2}},
            {'type': 'sandbags', 'rel': {'d': 15.4, 's': 3.1}, 'yaw': YAW_MK, 'opts': {'n': 8, 'rows': 3, 'r': 30, 'arc': 0.2}}]
def gt(tilt0, tilt1, sway=0.05, t0=0.0, t1=2.0, mid=None, **kw):
    a = [dict({'u': 0, 'tilt': tilt0, 'sway': sway, 't': t0}, **kw)]
    if mid: a.append(mid)
    a.append(dict({'u': 1, 'tilt': tilt1, 'sway': sway, 't': t1}, **kw)); return a
SPENT = dict(pour=0, puddle=1, empty=1)
SET = lambda a, s=1.0: [trap(a, s)] + flags() + bags()
IDLE = lambda sway=0.05: SET(gt(0, 0, sway, 0, 2))
SP = lambda: SET(gt(0.15, 0.15, 0.04, 3, 4, **SPENT))
GROW = [{'u': 0, 'tilt': 0, 'sway': 0.05, 't': 0, 'scale': 1, 'puddle': 0, 'pour': 0, 'empty': 0}, {'u': 1, 'tilt': 0, 'sway': 0.06, 't': 2, 'scale': 1.5, 'puddle': 0, 'pour': 0, 'empty': 0}]

shots = []
def add(name, sc, cams, marks, props=None, **kw):
    sh = {'name': name, 'scene': sc, 'cam': cams, 'marks': marks, 'dur': 3.0}
    if props is not None: sh['props'] = props
    sh.update(kw); shots.append(sh)

# ===== HOOK (the plaza): Dave big under the bucket =====
add('hook', 'mk', push('mk', (4.6, -0.4, 1.35), (9.6, -0.2, 1.7), (5.2, -0.4, 1.4), (9.6, -0.2, 1.85), 56, 54), MK, IDLE(0.07), fps=8)
add('gio8', 'mk', push('mk', (5.0, 3.4, 1.5), (9.2, 1.3, 1.55), (5.4, 3.0, 1.5), (9.2, 1.3, 1.55), 44, 40), MK, IDLE(0.04), fps=6)
add('bucket', 'mk', push('mk', (5.2, -0.2, 0.9), (10, -0.2, 3.0), (5.6, -0.2, 0.9), (10, -0.2, 3.3), 62, 60), MK, IDLE(0.1), fps=8)
add('smile', 'mk', push('mk', (5.0, -0.7, 1.35), (9.4, 0.6, 1.5), (5.4, -0.6, 1.4), (9.4, 0.6, 1.55), 54, 50), MK, IDLE(0.05), fps=6)
add('unfair', 'mk', push('mk', (5.6, 0.2, 1.4), (9.45, -0.2, 1.5), (5.9, 0.2, 1.4), (9.45, -0.2, 1.5), 40, 36), MK, IDLE(0.03), fps=6)
# ===== STOP 1 skatepark: Dave's five soldiers =====
add('stop1', 'sk', push('sk', (-0.5, 1.2, 1.7), (9, -0.2, 1.3), (0.5, 1.0, 1.7), (9, -0.2, 1.3), 62, 58), SKM, fps=6)
add('count', 'sk', push('sk', (1.4, -0.3, 1.6), (8.6, 0.0, 1.4), (2.2, -0.2, 1.6), (8.6, 0.0, 1.4), 70, 66), SKM, fps=6)
add('skater', 'sk', push('sk', (-0.8, 0.5, 1.2), (8.4, -0.2, 1.1), (-0.3, 0.5, 1.2), (8.4, 0.0, 1.1), 64, 60), SKM, fps=15)
add('army', 'sk', push('sk', (0.4, -2.6, 1.5), (6.4, -0.6, 1.3), (0.8, -2.5, 1.5), (6.4, -0.6, 1.3), 52, 48), SKM, fps=6)
# ===== STOP 2 pirate ship: Gio's eight =====
QY_S2 = dict(QYM, dave={'d': 3.6, 's': -0.5})
add('stop2', 'qy', push('qy', (-3.8, 0.0, 3.0), (8.5, 0.0, 1.2), (-2.8, 0.0, 2.8), (8.5, 0.0, 1.2), 58, 56), QY_S2, fps=8)
add('disguise', 'qy', push('qy', (1.4, 0.4, 1.5), (5.2, -0.4, 1.5), (1.8, 0.4, 1.5), (5.2, -0.4, 1.5), 46, 42), QYM, fps=6)
QY_CAP = dict(QYM, cap={'d': 8.2, 's': 0.0})
add('ye', 'qy', push('qy', (3.0, 0.0, 1.6), (8.2, 0.0, 1.6), (3.6, 0.0, 1.6), (8.2, 0.0, 1.6), 40, 36), QY_CAP, fps=6)
add('arr', 'qy', push('qy', (0.8, 0.0, 1.5), (5.2, -0.4, 1.5), (1.2, 0.0, 1.5), (5.2, -0.4, 1.5), 44, 40), QYM, fps=6)
QY_PL = dict(QYM, cap={'d': 8.2, 's': -0.9}, dave={'d': 5.6, 's': 0.0})
add('plank', 'qy', push('qy', (1.0, 0.5, 1.8), (6.8, 0.2, 1.1), (1.6, 0.5, 1.8), (6.8, 0.2, 1.1), 74, 70), QY_PL, fps=15)
# ===== STOP 3 the plaza: the bucket =====
add('stop3', 'mk', push('mk', (2.0, -2.6, 1.6), (9.6, 0.2, 1.5), (3.0, -2.0, 1.6), (9.6, 0.2, 1.5), 62, 56), MK, IDLE(0.06), fps=8)
add('three', 'mk', push('mk', (5.2, 0.0, 1.5), (9.5, -0.2, 1.9), (5.6, 0.0, 1.5), (9.5, -0.2, 2.0), 44, 40), MK, SET(gt(0, 0.12, 0.09, 0, 2)), fps=8)
add('wait', 'mk', push('mk', (4.8, 0.7, 1.45), (9.5, -0.2, 2.0), (5.3, 0.6, 1.45), (9.5, -0.2, 2.1), 46, 42), MK,
    SET(gt(0.12, 1.0, 0.0, 0, 1.6, mid={'u': 0.5, 'tilt': 0.45, 'sway': 0.0, 't': 0.9})), fps=12)
MK_W = dict(MK, dave={'d': 9.45, 's': -0.9}, gio={'d': 9.2, 's': 0.7}, tg={'d': 10.6, 's': 2.1})
add('wins', 'mk', push('mk', (4.2, 0.0, 1.9), (9.8, 0.5, 1.4), (5.0, 0.1, 1.8), (9.8, 0.5, 1.4), 62, 58), MK_W,
    [trap([dict({'u': 0, 'tilt': 1.0, 'sway': 0.0, 't': 2.5, 'pour': 0.7, 'puddle': 1, 'empty': 0}), dict({'u': 0.3, 'tilt': 0.9, 'sway': 0.0, 't': 3.0, 'pour': 0, 'puddle': 1, 'empty': 1}), dict({'u': 1, 'tilt': 0.15, 'sway': 0.05, 't': 4.5}, **SPENT)])] + flags() + bags(), fps=8)
add('grape', 'mk', push('mk', (3.4, 0.9, 1.5), (9.2, 0.9, 1.4), (3.8, 0.9, 1.5), (9.2, 0.9, 1.4), 62, 58), dict(MK, pirate={'d': 8.9, 's': 1.9}), SP(), fps=6)
add('rate', 'mk', push('mk', (5.4, -0.4, 1.4), (9.45, -0.2, 1.2), (5.8, -0.4, 1.4), (9.45, -0.2, 1.2), 42, 38), MK, SP(), fps=6)
add('verdict', 'mk', push('mk', (4.6, 3.6, 1.2), (9.2, 1.3, 1.5), (5.0, 3.2, 1.2), (9.2, 1.3, 1.5), 46, 42), MK, SP(), fps=6)
# ===== the asks: the basketball court =====
add('ask1', 'hp', push('hp', (1.2, 0.0, 1.5), (5.8, 0.0, 1.5), (1.6, 0.0, 1.5), (5.8, 0.0, 1.5), 62, 58), HPM, fps=6)
add('ask2', 'hp', push('hp', (1.2, 2.0, 1.5), (6.0, 0.0, 1.5), (1.6, 1.8, 1.5), (6.0, 0.0, 1.5), 62, 58), HPM, fps=6)
add('ask3', 'hp', push('hp', (1.2, -2.0, 1.5), (6.0, 0.0, 1.5), (1.6, -1.8, 1.5), (6.0, 0.0, 1.5), 62, 58), HPM, fps=6)
# ===== the tease + the loop: a bigger bucket, Dave looks up =====
add('next', 'mk', push('mk', (5.2, -0.5, 1.2), (10, -0.2, 2.8), (5.4, -0.5, 1.2), (10, -0.2, 3.3), 62, 64), MK, SET(GROW), fps=8)
add('loop', 'mk', push('mk', (4.6, -0.4, 1.35), (9.6, -0.2, 1.7), (4.6, -0.4, 1.35), (9.6, -0.2, 1.7), 56, 56), MK, IDLE(0.07), fps=8)

scenes = {}
for k, v in SC.items():
    scenes[k] = {'place': v['place'], 'light': v['light'], 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': v['anchor'], 'marks': {}}
plan = {'html': 'maravista/Maravista_Studio_V3.html', 'propJs': ['mv_props.js', 'mv_props_war.js'], 'scenes': scenes, 'shots': shots}
out = os.path.join(HERE, '011b_bucket_battle.plan.json')
json.dump(plan, open(out, 'w'), indent=1)
print('wrote', out, len(shots), 'shots')
