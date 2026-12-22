"""settle-conventions.py <CONVENTIONS.md>: Cloud 1's bullet and Shared 4's sentence at the same place, both kept."""
import re,sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
blocks=re.findall(r'<<<<<<< [^\n]*\n.*?>>>>>>> [^\n]*\n',s,flags=re.S)
assert len(blocks)==1,len(blocks)
both="""  read every word there and then. A notice that waits its turn is the same:
  an unlock's `message` is a getter over what was earned (`sayingUnlocks` in
  `src/stores/notifications-store.ts`).
- A list that a function builds for `<For>` keeps its words in getters as
  well (`cloudSteps` in `src/features/karaoke-room/CloudOffer.tsx`). Words
  read as the list is built follow the language too, but in a new list, and
  `<For>` draws every row of it again, its entrance with it. No sweep sees
  that: hold the rows to the same elements while the language turns
  (`cloud-offer-pseudo.test.tsx`).
"""
s=s.replace(blocks[0],both); open(p,'w',encoding='utf-8').write(s); print('settled')
