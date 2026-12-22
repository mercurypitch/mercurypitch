"""glossary-merge.py <file>: settle a rebase conflict in the Spanish glossary's tables, row by row.

A table row is known by its first cell. In a conflicted block: a row that only one side has stays; a row both
sides have alike (spaces apart) stays once; a row that differs is printed and the side that changed it against the
merge base wins, or, when both did, 'theirs' (the commit being applied) with a warning. Needs merge.conflictStyle
diff3 or the base from `git show :1:<file>`. Run prettier after it."""
import re,subprocess,sys
p=sys.argv[1]
import os
root=subprocess.run(['git','rev-parse','--show-toplevel'],capture_output=True,text=True,check=True,cwd=os.path.dirname(p)).stdout.strip()
rel=os.path.relpath(p,root)
def side(n): return subprocess.run(['git','show',f':{n}:{rel}'],cwd=root,capture_output=True,text=True,check=True).stdout
base,ours,theirs=side(1),side(2),side(3)
norm=lambda l: re.sub(r'-{2,}','-',re.sub(r'\s+',' ',l)).strip()
def key(l):
    return norm(l.split('|')[1]) if l.startswith('|') else norm(l)
base_rows={}
for l in base.split('\n'): base_rows.setdefault(key(l),set()).add(norm(l))
s=open(p,encoding='utf-8').read()
def take(m):
    A=[l for l in m.group(1).split('\n')]; C=[l for l in m.group(3).split('\n')]
    if A and A[-1]=='': A.pop()
    if C and C[-1]=='': C.pop()
    ak={key(l):l for l in A}; ck={key(l):l for l in C}
    out=[]; seen=set()
    # walk theirs, slipping in rows only ours has after the row that precedes them in ours
    follow={}
    prev=None
    for l in A:
        k=key(l)
        if k not in ck: follow.setdefault(prev,[]).append(l)
        else: prev=k
    def put(k):
        for l in follow.pop(k,[]):
            if norm(l) in base_rows.get(key(l),set()): print('dropped by theirs:',norm(l)[:160]); continue
            print('only ours:',norm(l)[:160]); out.append(l)
    put(None)
    for l in C:
        k=key(l)
        if k in ak and norm(ak[k])!=norm(l) and not re.fullmatch(r'[|\- ]+',l):
            inbase=base_rows.get(k,set())
            if norm(l) in inbase: print('ours changed:',norm(ak[k])[:200]); l=ak[k]
            elif norm(ak[k]) in inbase: print('theirs changed:',norm(l)[:200])
            else: print('BOTH CHANGED (took theirs):\n  ours  ',norm(ak[k])[:400],'\n  theirs',norm(l)[:400])
        elif k not in ak:
            if norm(l) in base_rows.get(k,set()): print('dropped by ours:',norm(l)[:160]); put(k); continue
            print('only theirs:',norm(l)[:160])
        out.append(l); put(k)
    return '\n'.join(out)+'\n'
s,n=re.subn(r'<<<<<<< [^\n]*\n(.*?)(\|\|\|\|\|\|\| [^\n]*\n.*?)?=======\n(.*?)>>>>>>> [^\n]*\n',take,s,flags=re.S)
assert '<<<<<<<' not in s and '>>>>>>>' not in s
open(p,'w',encoding='utf-8').write(s); print(n,'blocks')
