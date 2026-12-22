"""slip-quotes.py: run in the es-9 worktree's root, once: the answer that played stands in « » in Merc's line and the report's."""
import re
p='src/features/ear-lab/merc/merc-lines.messages.es.ts'
s=open(p,encoding='utf-8').read()
s,n=re.subn(r"'\{expected\} te ha sonado a \{answered\} ","'«{expected}» te ha sonado a {answered} ",s)
assert n==15,n
open(p,'w',encoding='utf-8').write(s)
p='src/features/ear-lab/merc/report.messages.es.ts'
s=open(p,encoding='utf-8').read()
a="'Lo que más se escapa: {expected} te suena a {answered}.'"
assert s.count(a)==1
s=s.replace(a,"'Lo que más se escapa: «{expected}» te suena a {answered}.'")
open(p,'w',encoding='utf-8').write(s)
print('quotes in')
