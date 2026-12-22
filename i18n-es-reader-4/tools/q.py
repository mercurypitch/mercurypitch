import re, sys
S='/tmp/claude-0/s/005646870485/scratchpad/'
def rows(path):
    surface=None; out=[]
    for i,line in enumerate(open(path,encoding='utf-8'),1):
        if line.startswith('## One English'): break
        if line.startswith('## '):
            surface=line[3:].strip(); continue
        if not line.startswith('| ') or line.startswith('| Key') or line.startswith('| ---'): continue
        raw=[c.strip() for c in line.rstrip('\n').strip()[1:-1].split(' | ')]
        # keep empty cells
        body=line.rstrip('\n').strip()
        cells=[c.strip() for c in body[1:-1].split('|')]
        if len(cells)==4: out.append((i,surface)+tuple(cells))
        else: out.append((i,surface)+tuple((cells+['','','',''])[:4]))
    return out
MINE=rows(S+'i18n-es-reader-4/list.md')
ALL=rows(S+'i18n-es-reader-3/all.md')
if __name__=='__main__':
    which=ALL if sys.argv[1]=='all' else MINE
    col={'es':4,'en':3,'key':2}[sys.argv[2]]
    rx=re.compile(sys.argv[3], re.I if len(sys.argv)>4 and 'i' in sys.argv[4] else 0)
    n=0
    for r in which:
        if rx.search(r[col]):
            n+=1
            print(f"{r[1][5:]}/{r[2]}  EN: {r[3]}  ES: {r[4]}" + (f"  [{r[5]}]" if r[5] else ''))
    print(n,'texts')
