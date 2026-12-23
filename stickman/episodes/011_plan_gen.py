#!/usr/bin/env python3
"""Writes 011_sub_war_battle.plan.json: the Maravista plan of episode 011 (SUB WAR BATTLE, MARKET plaza, golden hour).
Props come from mv_props_war.js (bucketTrap, flag, sandbags). Cameras are given as (distance ahead, to the right, height) of the anchor.
   python3 episodes/011_plan_gen.py"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
A = {'p': [-419.8, 2.1, -124], 'yaw': -0.062}
GY = 0.079
MK = {'place': 'MARKET', 'light': 1, 'weather': 0, 'traffic': False, 'freeze': True, 'anchor': A}
YAW = A['yaw']

def fwd(yaw): return (-math.sin(yaw), -math.cos(yaw))
def rgt(yaw): return (math.cos(yaw), -math.sin(yaw))
def rel(d, s):
    F, R = fwd(YAW), rgt(YAW)
    return [A['p'][0] + F[0] * d + R[0] * s, A['p'][2] + F[1] * d + R[1] * s]
def P(d, s, h):
    x, z = rel(d, s); return [round(x, 3), round(GY + h, 3), round(z, 3)]
def look(frm, to, fov=58, u=0.0):
    p = P(*frm); t = P(*to)
    dx, dy, dz = t[0] - p[0], t[1] - p[1], t[2] - p[2]
    return {'u': u, 'p': p, 'yaw': round(math.atan2(-dx, -dz), 4), 'pitch': round(math.atan2(dy, math.hypot(dx, dz)), 4), 'fov': fov}

TRAP_D, TRAP_S = 10.0, -0.2
def trap(anim, scale=1.0):
    return {'type': 'bucketTrap', 'rel': {'d': TRAP_D, 's': TRAP_S}, 'yaw': YAW, 'scale': scale, 'opts': {}, 'anim': anim}
def flags(t0=0.0, t1=4.0):
    return [{'type': 'flag', 'rel': {'d': 14.6, 's': -4.4}, 'yaw': YAW, 'opts': {'col': '#16b8b0', 'letter': 'D', 'ink': '#ff7a59'}, 'anim': [{'u': 0, 't': t0}, {'u': 1, 't': t1}]},
            {'type': 'flag', 'rel': {'d': 14.6, 's': 4.6}, 'yaw': YAW, 'opts': {'col': '#7b5cf0', 'letter': 'G', 'ink': '#ffe04d'}, 'anim': [{'u': 0, 't': t0 + 1.3}, {'u': 1, 't': t1 + 1.3}]}]
def bags():
    return [{'type': 'sandbags', 'rel': {'d': 15.4, 's': -2.9}, 'yaw': YAW, 'opts': {'n': 8, 'rows': 3, 'r': 30, 'arc': 0.2}},
            {'type': 'sandbags', 'rel': {'d': 15.4, 's': 3.1}, 'yaw': YAW, 'opts': {'n': 8, 'rows': 3, 'r': 30, 'arc': 0.2}}]
def gt(tilt0, tilt1, sway=0.05, t0=0.0, t1=2.0, mid=None, **kw):
    a = [dict({'u': 0, 'tilt': tilt0, 'sway': sway, 't': t0}, **kw)]
    if mid: a.append(mid)
    a.append(dict({'u': 1, 'tilt': tilt1, 'sway': sway, 't': t1}, **kw)); return a
SPENT = dict(pour=0, puddle=1, empty=1)   # after the pour: the bucket is empty and the puddle stays

MARKS = {'dave': {'d': 9.45, 's': -0.2}, 'gio': {'d': 9.2, 's': 1.3}, 'td': {'d': 12.0, 's': -3.0}, 'tg': {'d': 12.0, 's': 3.2}}
shots = []
def add(name, cams, props, marks=None, **kw):
    sh = {'name': name, 'scene': 'mk', 'cam': cams, 'props': props, 'dur': 3.0}
    sh['marks'] = marks or MARKS
    sh.update(kw); shots.append(sh)

SET = lambda a: [trap(a)] + flags() + bags()
SP = lambda: SET(gt(0.15, 0.15, 0.04, 3, 4, **SPENT))   # after the pour
WIDE = [look((-2.0, 0.1, 2.3), (12, 0.1, 1.4), 70, 0), look((-0.8, 0.1, 2.2), (12, 0.1, 1.5), 68, 1)]
# 1 hook: close and low, Dave under the swaying bucket
add('hook', [look((3.6, -0.5, 1.2), (10, -0.2, 1.7), 62, 0), look((4.4, -0.4, 1.25), (10, -0.2, 1.8), 60, 1)], SET(gt(0, 0, 0.06, 0, 2)), fps=6)
# 2 team Dave (small)
add('dave5', [look((3.0, -3.0, 1.6), (12, -3.0, 1.4), 56, 0), look((3.8, -3.0, 1.6), (12, -3.0, 1.45), 54, 1)], SET(gt(0, 0, 0.03, 0, 2)), fps=6)
# 3 team Gio (big)
add('gio8', [look((3.0, 3.2, 1.6), (12, 3.2, 1.4), 58, 0), look((3.8, 3.2, 1.6), (12, 3.2, 1.45), 56, 1)], SET(gt(0, 0, 0.03, 0, 2)), fps=6)
# 4 only real comments: wide, both teams and the trap
add('only', WIDE, SET(gt(0, 0, 0.03, 0, 2)), fps=6)
# 5 the names: the wide plate, still
add('names', [WIDE[1]], SET(gt(0, 0, 0.0, 0, 0)), still=True)
# 6 outnumbered: Dave close, bucket above
add('out', [look((4.0, 0.6, 1.4), (9.45, 0.0, 1.5), 52, 0), look((4.4, 0.4, 1.45), (9.45, 0.0, 1.5), 48, 1)], SET(gt(0, 0, 0.05, 0, 2)), fps=6)
# 7 the loser gets the bucket: Gio points, low side view
add('loser', [look((3.6, -3.4, 1.3), (9.8, 0.7, 2.0), 62, 0), look((4.2, -3.0, 1.35), (9.8, 0.7, 2.1), 60, 1)], SET(gt(0, 0, 0.05, 0, 2)), fps=6)
# 8 count down: face and bucket, the bucket starts to lean
add('count', [look((5.3, -0.2, 1.6), (9.8, -0.1, 1.65), 62, 0), look((5.5, -0.2, 1.6), (9.8, -0.1, 1.7), 60, 1)], SET(gt(0, 0.3, 0.02, 0, 1.5)), fps=6)
# 9 splash: the bucket tips and pours
add('splash', [look((5.3, 0.3, 1.6), (9.8, -0.1, 1.7), 62, 0), look((5.5, 0.3, 1.6), (9.8, -0.1, 1.7), 60, 1)], SET(gt(0.3, 1.0, 0.0, 0, 1.6, mid={'u': 0.6, 'tilt': 0.62, 'sway': 0.0, 't': 1.0})), fps=8)
# 10 Gio's team wins: wide, the bucket swings back empty
add('wins', [look((-0.5, 0.2, 2.3), (12, 0.3, 1.5), 70, 0), look((0.8, 0.3, 2.2), (12, 0.3, 1.5), 66, 1)],
    [trap([dict({'u': 0, 'tilt': 1.0, 'sway': 0.0, 't': 2.5, 'pour': 0.7, 'puddle': 1, 'empty': 0}), dict({'u': 0.3, 'tilt': 0.9, 'sway': 0.0, 't': 3.0, 'pour': 0, 'puddle': 1, 'empty': 1}), dict({'u': 1, 'tilt': 0.15, 'sway': 0.05, 't': 4.5}, **SPENT)])] + flags() + bags(), fps=6)
# 11 purple Dave close-up, 12 rate him (a step back)
add('purple', [look((5.4, -0.4, 1.4), (9.45, -0.2, 1.1), 42, 0), look((5.6, -0.4, 1.4), (9.45, -0.2, 1.1), 40, 1)], SP(), fps=6)
add('rate', [look((3.6, -0.2, 1.7), (9.4, 0.3, 1.4), 54, 0), look((4.0, -0.2, 1.7), (9.4, 0.3, 1.4), 52, 1)], SP(), fps=6)
# 13 to 15 the asks: three angles on the two of them, the empty bucket behind
add('ask1', [look((2.8, -5.0, 1.4), (10, 0, 1.7), 56, 0), look((3.4, -4.6, 1.4), (10, 0, 1.7), 54, 1)], SP(), fps=6)
add('ask2', [look((3.0, 4.6, 1.4), (10, 0, 1.7), 56, 0), look((3.6, 4.2, 1.4), (10, 0, 1.7), 54, 1)], SP(), fps=6)
add('ask3', [look((1.0, 0.0, 3.4), (10, 0, 1.2), 58, 0), look((2.0, 0.0, 3.2), (10, 0, 1.2), 56, 1)], SP(), fps=6)
# 16 next battle: a fresh bucket arrives and the whole rig grows, 17 Dave looks up (loops into the hook)
GROW = [{'u': 0, 'tilt': 0, 'sway': 0.05, 't': 0, 'scale': 1, 'puddle': 0, 'pour': 0, 'empty': 0}, {'u': 1, 'tilt': 0, 'sway': 0.06, 't': 2, 'scale': 1.5, 'puddle': 0, 'pour': 0, 'empty': 0}]
add('next', [look((5.2, -0.5, 1.2), (10, -0.2, 2.8), 62, 0), look((5.4, -0.5, 1.2), (10, -0.2, 3.3), 64, 1)], [trap(GROW)] + flags() + bags(), fps=6)
add('look', [look((5.4, -0.5, 1.2), (10, -0.2, 3.5), 66, 0), look((5.6, -0.5, 1.2), (10, -0.2, 3.7), 66, 1)],
    [trap([{'u': 0, 'tilt': 0, 'sway': 0.06, 't': 0, 'scale': 1.5, 'puddle': 0, 'pour': 0, 'empty': 0}, {'u': 1, 'tilt': 0, 'sway': 0.07, 't': 2, 'scale': 1.5, 'puddle': 0, 'pour': 0, 'empty': 0}])] + flags() + bags(), fps=6)

FAST = {}
for sh in shots:
    if sh['name'] in FAST: sh['fps'] = FAST[sh['name']]

plan = {'html': 'maravista/Maravista_Studio_V3.html', 'propJs': ['mv_props.js', 'mv_props_war.js'], 'scenes': {'mk': MK}, 'shots': shots}
out = os.path.join(HERE, '011_sub_war_battle.plan.json')
json.dump(plan, open(out, 'w'), indent=1)
print('wrote', out, len(shots), 'plan shots')
