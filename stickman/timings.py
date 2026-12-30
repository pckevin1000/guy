#!/usr/bin/env python3
"""Turn a vidIQ transcribe_media result into word timings for an episode.
  python3 timings.py episodes/001_car_door.js words.txt
words.txt holds the "words" strings of all result lines, e.g. "0.02 Your 0.20 car 1.94-2.64 weapon!"
Writes episodes/001_car_door.timings.json: one [start, end] per word of the episode text."""
import ast, difflib, json, os, re, sys
ep, wf = sys.argv[1], sys.argv[2]
src = open(ep).read()
m = re.search(r"text:\s*('(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\")", src) or re.search(r"const TEXT\s*=\s*('(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\")", src)
words = ast.literal_eval(m.group(1)).split()
tok = open(wf).read().split()
heard = []
for stamp, w in zip(tok[::2], tok[1::2]):
    a, _, b = stamp.partition('-')
    heard.append([float(a), float(b) if b else None, w])
for i, h in enumerate(heard):
    if h[1] is None:
        h[1] = heard[i + 1][0] if i + 1 < len(heard) else h[0] + 0.4
alias = {'six': '6', 'five': '5', 'two': '2', 'one': '1', 'three': '3', 'thirtyseven': '37', 'thirtyeight': '38', 'thirtynine': '39', 'forty': '40', 'ten': '10', 'twenty': '20', 'ninety': '90', 'first': '1st', 'geo': 'gio', 'eight': '8', 'yee': 'ye', 'arrr': 'arr', 'ar': 'arr', 'are': 'arr', 'whee': 'wheee', 'wee': 'wheee', 'gee': 'gio', 'jill': 'gio', 'shorts': 'shorts', 'sixty': '60'}
def n(w):
    w = re.sub(r'[^a-z0-9]', '', w.lower()); return alias.get(w, w)
sm = difflib.SequenceMatcher(a=[n(w) for w in words], b=[n(h[2]) for h in heard], autojunk=False)
res = [None] * len(words)
for a, b, size in sm.get_matching_blocks():
    for k in range(size):
        res[a + k] = heard[b + k][:2]
missing = [words[i] for i, r in enumerate(res) if r is None]
i = 0
while i < len(res):
    if res[i] is None:
        j = i
        while j < len(res) and res[j] is None: j += 1
        t0 = res[i - 1][1] if i else 0.0
        t1 = res[j][0] if j < len(res) else t0 + 0.3 * (j - i)
        for k in range(i, j):
            res[k] = [t0 + (t1 - t0) * (k - i) / (j - i), t0 + (t1 - t0) * (k - i + 1) / (j - i)]
        i = j
    else:
        i += 1
out = os.path.splitext(ep)[0] + '.timings.json'
json.dump([[round(a, 2), round(b, 2)] for a, b in res], open(out, 'w'))
print('words', len(words), 'heard', len(heard), 'interpolated', len(missing), missing[:10])
