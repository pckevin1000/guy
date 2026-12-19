#!/usr/bin/env python3
"""Retention gate: list every shot with its length and flag the slow ones.
  python3 shotcheck.py episodes/NNN_name.js        (set MV_PLAN / MV_PLATES like for make.py --sheet)
A shot longer than 2.5 s must have its own motion (camera move, zoom, a prop or gag that changes) and a sound; a stretch of
3.5 s or more with only captions changing is a FAIL: split it, add a punch-in or a new gag. Rule of the owner (19 Dec 2026):
something new every 1 to 2 seconds."""
import re, subprocess, sys
ep = sys.argv[1]
out = subprocess.run([sys.executable, 'make.py', ep, '--sheet'], capture_output=True, text=True).stdout
line = [l for l in out.splitlines() if l.startswith('dur ')][-1]
total = float(line.split()[1])
marks = [(m.group(1), float(m.group(2))) for m in re.finditer(r'(\w+)@([\d.]+)', line)]
fails = 0
print('total %.1f s, %d shots' % (total, len(marks)))
for i, (name, t) in enumerate(marks):
    end = marks[i + 1][1] if i + 1 < len(marks) else total
    d = end - t
    flag = 'FAIL (3.5 s or more: split or add motion)' if d >= 3.5 else ('CHECK (needs its own motion and a sound)' if d > 2.5 else 'ok')
    fails += d >= 3.5
    print('%-10s %5.1f - %5.1f  %4.1f s  %s' % (name, t, end, d, flag))
print('average shot %.1f s (aim 2.0 s or less); %d shot(s) FAIL' % (total / len(marks), fails))
