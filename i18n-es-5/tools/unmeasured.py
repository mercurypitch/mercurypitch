"""unmeasured.py <worktree>: the Spanish of the one key Ear Lab 3 adds to the stations' messages. Run once."""
import sys
p=sys.argv[1]+'/src/features/ear-lab/merc/stations.messages.es.ts'
s=open(p,encoding='utf-8').read()
assert 'unmeasured' not in s
a="  // ── Under the number: which way is better ──\n"
assert s.count(a)==1
s=s.replace(a,"  // ── In the number's place, before there is one ──\n  unmeasured: 'Sin medir',\n\n"+a)
open(p,'w',encoding='utf-8').write(s)
