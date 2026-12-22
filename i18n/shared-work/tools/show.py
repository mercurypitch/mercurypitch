import sys,collections
S='/tmp/claude-0/s/005646870485/scratchpad/i18n/shared-work/'
want=sys.argv[1:]
rows=[l.rstrip('\n').split('\t') for l in open(S+'reach-native.tsv',encoding='utf-8')]
by=collections.OrderedDict()
for f,l,k,t,w in rows: by.setdefault(f,[]).append((l,k,t,w))
for f in by:
    if any(f.endswith(w) for w in want):
        print('==',f)
        print(' | '.join(f'{l}{"!" if k=="error" else ""} {t[:110]}' for l,k,t,w in by[f]))
