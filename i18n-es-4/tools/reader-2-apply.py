# apply.py <worktree> <surface,...>: the second reader's rows, put into the Spanish catalogs of a worktree.
# Reads the table in FINDINGS.md: the text now must be there exactly once per key, or the row is refused.
import re, sys, subprocess, json
W, only = sys.argv[1], set(sys.argv[2].split(','))
rows = [l for l in open('/tmp/claude-0/s/005646870485/scratchpad/i18n-es-reader-2/FINDINGS.md', encoding='utf-8') if re.match(r'\| \d+ \|', l)]
files = {}
for f in subprocess.run(['git', '-C', W, 'ls-files', '*.messages.es.ts'], capture_output=True, text=True).stdout.split():
    t = open(f'{W}/{f}', encoding='utf-8').read()
    m = re.search(r"registerCatalog\(\s*'(i18n:[a-z0-9-]+)\.es'", t)
    if m: files[m.group(1)] = f
esc = lambda s: s.replace('⍽', '\\u00a0').replace("'", "\\'")
done = 0
for l in rows:
    c = [x.strip() for x in l.strip().strip('|').split(' | ')]
    n, surface = int(c[0]), re.match(r'(i18n:[a-z0-9-]+)', c[2]).group(1)
    if surface not in only: continue
    path = f'{W}/{files[surface]}'
    t = open(path, encoding='utf-8').read()
    now = [x.strip() for x in c[4].split('<br>')]
    new = [re.sub(r'\s*\(\d+ / [^)]*\)$', '', x.strip()) for x in c[5].split('<br>')]
    assert len(now) == len(new), (n, len(now), len(new))
    for a, b in zip(now, new):
        for q in ("'{}'",):
            A, B = q.format(esc(a)), q.format(esc(b))
            k = t.count(A)
            if k == 1: t = t.replace(A, B); done += 1; print(f'{n} {surface}: ok')
            elif t.count(B) >= 1: print(f'{n} {surface}: already there')
            else: print(f'{n} {surface}: FOUND {k} TIMES: {A[:90]}')
    open(path, 'w', encoding='utf-8').write(t)
print(done, 'changed')
