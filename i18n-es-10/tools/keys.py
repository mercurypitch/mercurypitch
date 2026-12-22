"""keys.py <worktree with the English> <folder with the Spanish>: the keys of each Spanish catalog against its English
module, and every Spanish text over its key's budget (placeholders counted as written)."""
import re, sys, glob, os
en_root, es_root = sys.argv[1:3]
bad = 0
for es in sorted(glob.glob(es_root + '/**/*.messages.es.ts', recursive=True)):
    rel = os.path.relpath(es, es_root); en = os.path.join(en_root, rel.replace('.messages.es.ts', '.messages.ts'))
    if not os.path.exists(en): print('NO ENGLISH', rel); bad += 1; continue
    e, s = open(en, encoding='utf-8').read(), open(es, encoding='utf-8').read()
    ebody = e[re.search(r'const EN\b[^=]*= \{', e).end():]; ebody = ebody[:ebody.index('\n} as const')]
    sbody = s[s.index('registerCatalog('):]; sbody = sbody[sbody.index('{') + 1:]
    top = lambda b: re.findall(r"^  (\w+):", b, re.M)
    ek, sk = top(ebody), top(sbody)
    missing, extra = [k for k in ek if k not in sk], [k for k in sk if k not in ek]
    if missing or extra: print(rel, 'missing', missing, 'extra', extra); bad += 1
    m = re.search(r'const BUDGETS = \{(.*?)\} as const', e, re.S)
    budgets = dict((k, int(v)) for k, v in re.findall(r'(?:^|[\s,{])(\w+): (\d+)', m.group(1))) if m else {}
    chunks = re.split(r'^  (?=\w+:)', sbody, flags=re.M)[1:]
    for c in chunks:
        k = c[:c.index(':')]
        if k not in budgets: continue
        body = re.sub(r'^\s*//.*$', '', c[len(k) + 1:], flags=re.M)
        texts = [t for q, t in re.findall(r"""(['"])((?:\\.|(?!\1).)*)\1""", body)]
        texts = [t for t in texts if not re.fullmatch(r"stack:\w+", t)]
        for t in texts:
            t = t.encode('utf-8').decode('unicode_escape').encode('latin-1', 'ignore').decode('utf-8', 'ignore') if False else re.sub(r'\\u00a0', ' ', t)
            if len(t) > budgets[k]: print(f'{rel} {k}: {len(t)} of {budgets[k]}: {t}'); bad += 1
print('nothing wrong' if not bad else f'{bad} to look at')
