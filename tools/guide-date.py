#!/usr/bin/env python3
"""Data dell'ultima modifica vera di ogni guida (/guide/<k>/ e /guide/), presa da git blame sulle righe della guida.
Scrive src/guide-date.json. Va rilanciato (con la storia git completa: git fetch --unshallow) quando si cambia una guida."""
import subprocess, re, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = 'src/prototipo.html'
L = open(os.path.join(ROOT, F), encoding='utf8').read().split('\n')
out = subprocess.run(['git', 'blame', '--line-porcelain', 'HEAD', '--', F], cwd=ROOT, capture_output=True, text=True).stdout
date = []; cur = None
for ln in out.split('\n'):
    m = re.match(r'^committer-time (\d+)', ln)
    if m: cur = int(m.group(1))
    if ln.startswith('\t'): date.append(cur)
import datetime
d = lambda i: datetime.datetime.fromtimestamp(date[i], datetime.timezone.utc).date().isoformat()
def find(p, start=0):
    for i in range(start, len(L)):
        if re.search(p, L[i]): return i
    return None
gc = find(r'^const GC=\{'); keys = []
i = gc + 1
while i < len(L) and not L[i].startswith('Object.entries(GC)') and not L[i].startswith('};'):
    m = re.match(r'^([a-z]+):\{n:', L[i])
    if m: keys.append((m.group(1), i))
    i += 1
end_gc = i
common = [find(r'^function hQs'), find(r'^function hScore'), find(r'^function hWhy'), find(r'^function hPage'), find(r'^function budQ')]
common_d = max(d(x) for x in common if x is not None)
res = {}
for n, (k, s) in enumerate(keys):
    e = keys[n + 1][1] if n + 1 < len(keys) else end_gc
    res[k] = max([d(j) for j in range(s, e)] + [common_d])
# test telefono (/guide/)
t0 = find(r'^const TQ=\['); t1 = find(r'^function test\(')
tend = find(r'^\}', t1)
res['_test'] = max(d(j) for j in range(t0, (tend or t1) + 1))
res['tv'] = max([d(j) for j in range(find(r'^function hQs'), find(r'^function hQs') + 2)] + [common_d])
json.dump(res, open(os.path.join(ROOT, 'src', 'guide-date.json'), 'w'), indent=0, sort_keys=True)
print(res)
