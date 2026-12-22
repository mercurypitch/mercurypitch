import json,sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-reader-5')
import rows
D=json.load(open('/tmp/claude-0/s/005646870485/scratchpad/i18n-es-reader-5/tools/disk.json'))
n=bad=0
L={(s,k):(e,t,b) for s,k,e,t,b in rows.rows('/tmp/claude-0/s/005646870485/scratchpad/i18n-es-reader-5/list.md')}
seen=set()
for s,v in D.items():
    for k,x in v['es'].items():
        forms={'':x} if isinstance(x,str) else x
        for f,t in forms.items():
            n+=1
            key=k if f=='' else f'{k}.{f}'
            seen.add((s,key))
            if (s,key) not in L: print('not in list:',s,key); bad+=1; continue
            if L[(s,key)][1].replace('⍽','\u00a0')!=t: print('DIFF',s,key,repr(L[(s,key)][1]),repr(t)); bad+=1
            en=v['en'][k]
            ent=en if isinstance(en,str) else en.get(f,'')
            if L[(s,key)][0].replace('⍽','\u00a0')!=ent: print('EN DIFF',s,key,repr(L[(s,key)][0]),repr(ent)); bad+=1
            b=v.get('budgets',{}).get(k)
            if L[(s,key)][2] and int(L[(s,key)][2])!=b: print('BUDGET DIFF',s,key,L[(s,key)][2],b); bad+=1
print(n,'texts on disk,',len(L),'in the list; in the list and not on disk:',set(L)-seen or 'none','; differences:',bad,';',len(D),'surfaces')
