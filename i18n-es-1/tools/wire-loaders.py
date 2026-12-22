"""Give each English messages module that has a Spanish catalog beside it a loader for it.

Usage: wire-loaders.py <worktree>. Idempotent: a module that names its Spanish loader is left alone.
"""
import re, subprocess, sys
from pathlib import Path

root = Path(sys.argv[1])
found = subprocess.run(['git', '-C', str(root), 'ls-files', '--cached', '--others', '--exclude-standard', '*.messages.es.ts'],
                       capture_output=True, text=True, check=True).stdout.split()
for rel in sorted(found):
    es = root / rel
    en = es.with_name(es.name.replace('.messages.es.ts', '.messages.ts'))
    text = en.read_text(encoding='utf-8')
    name = es.name[:-3]
    loader = f"{{ es: () => import('./{name}') }}"
    if f"import('./{name}')" in text:
        print('has it   ', en.relative_to(root)); continue
    call = re.compile(r"defineCopy\(\s*('i18n:[a-z0-9-]+'),\s*EN,?\s*(\{\},\s*)?", re.S)
    hits = list(call.finditer(text))
    if len(hits) != 1:
        print('SKIPPED  ', en.relative_to(root), len(hits), 'calls'); continue
    hit = hits[0]
    rest = text[hit.end():]
    new = f"defineCopy({hit.group(1)}, EN, {loader}" + (', ' if hit.group(2) else '')
    text = text[:hit.start()] + new + rest
    en.write_text(text, encoding='utf-8')
    print('wired    ', en.relative_to(root))
