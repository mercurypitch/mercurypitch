#!/usr/bin/env python3
"""scan-added.py <worktree> <base> [head]: what added lines of a branch must not hold."""
import re,subprocess,sys
w,base=sys.argv[1:3]; head=sys.argv[3] if len(sys.argv)>3 else 'HEAD'
d=subprocess.run(['git','-C',w,'diff','-U0',base,head],capture_output=True,text=True).stdout
f=None; out=[]
EMO=re.compile('[\U0001F000-\U0001FAFF\u2600-\u266c\u2670-\u27bf\u2b00-\u2bff]')
PAT=[('dash',re.compile('[\u2013\u2014]')),('emoji',EMO),('ai',re.compile(r'\b(claude|anthropic|opus|sonnet|fable|gpt|openai|copilot)\b',re.I)),('path',re.compile(r'/home/user|/tmp/|scratchpad')),('mail',re.compile(r'[\w.]+@[\w-]+\.\w{2,}')),('date',re.compile(r'\b20(2[5-9])-\d\d-\d\d\b')),('brit',re.compile(r'\b(colour|neighbour|behaviour|favour|centre|metre|grey|cancell(ed|ing)|practis\w+|recognis\w+|organis\w+|labell\w+)\b',re.I)),('calm',re.compile(r'\bcalm',re.I)),('trailer',re.compile(r'co-authored-by',re.I))]
for l in d.split('\n'):
    if l.startswith('+++ '): f=l[6:]; continue
    if not l.startswith('+'): continue
    if f and f.endswith('INDEX.md'): continue
    for n,p in PAT:
        m=p.search(l)
        if m: out.append((n,f,l[1:].strip()[:150]))
from collections import Counter
print(dict(Counter(n for n,_,_ in out)))
for n,f,l in out: print(f'{n:7} {f.split("/")[-1]:42} {l}')
