import sys
from q import MINE
want=[l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
for w in want:
    s,k=w.split('/',1)
    hit=0
    for r in MINE:
        if r[1]=='i18n:'+s and (r[2]==k or r[2].startswith(k+'.') or r[2].startswith(k+':')):
            hit+=1
            print(f"{r[0]} {s}/{r[2]} [{r[5]}]\n   EN {r[3]}\n   ES {r[4]}  ({len(r[4])})")
    if not hit: print('!! none for',w)
