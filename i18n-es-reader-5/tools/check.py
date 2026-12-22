#!/usr/bin/env python3
"""Checks ../findings.json against the catalogs on disk (disk.json is written
by disk.mjs, afresh, from /home/user/wt/base). Every `now` has to be exactly
the text on disk, every `new` within the budget that the English module
declares, with the same placeholders, and no key and form twice."""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.loads(subprocess.run(['node', os.path.join(HERE, 'disk.mjs')], check=True, capture_output=True, text=True).stdout)
F = json.load(open(os.path.join(HERE, '..', 'findings.json'), encoding='utf-8'))
bad, seen = [], set()
for o in F:
    if set(o) != {'surface', 'key', 'form', 'now', 'new', 'severity'}:
        bad.append(f'fields {sorted(o)}')
    where = (o['surface'], o['key'], o['form'])
    if where in seen:
        bad.append(f'twice {where}')
    seen.add(where)
    m = D[o['surface']]
    held = m['es'][o['key']]
    if o['form']:
        held = held[o['form']]
    if not isinstance(held, str) or held != o['now']:
        bad.append(f'{where}: on disk {held!r}, in findings {o["now"]!r}')
    if o['now'] == o['new']:
        bad.append(f'{where}: nothing changes')
    budget = m.get('budgets', {}).get(o['key'])
    if budget is not None and len(o['new']) > budget:
        bad.append(f'{where}: {len(o["new"])} of {budget}')
    place = lambda t: sorted(re.findall(r'\{\w+\}', t))
    if place(o['now']) != place(o['new']):
        bad.append(f'{where}: placeholders')
    if o['now'].count('\u00a0') != o['new'].count('\u00a0'):
        bad.append(f'{where}: no-break spaces {o["now"].count(chr(160))} -> {o["new"].count(chr(160))}')
    if '⍽' in o['now'] + o['new']:
        bad.append(f'{where}: a drawn space')
    if o['severity'] not in ('must', 'should', 'could'):
        bad.append(f'{where}: severity {o["severity"]}')
    if set(o['new']) - set(''.join(chr(c) for c in range(32, 127)) + 'áéíóúüñÁÉÍÓÚÑ¿¡«»…·−\u00a0'):
        bad.append(f'{where}: characters {set(o["new"]) - set("".join(chr(c) for c in range(32,127)))}')
# Every form of a message that changes is there.
for s, k, f in list(seen):
    held = D[s]['es'][k]
    if isinstance(held, dict):
        for form in held:
            if (s, k, form) not in seen:
                bad.append(f'{(s, k)}: the form {form} is not given')
print(len(F), 'texts,', len(bad), 'problems')
print('\n'.join(bad))
sys.exit(1 if bad else 0)
