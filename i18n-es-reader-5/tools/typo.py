import json,re
D=json.load(open('disk.json'))
NB='\u00a0'
def texts():
    for s,v in D.items():
        for k,x in v['es'].items():
            if isinstance(x,str): yield s,k,'',x,v['en'][k]
            else:
                for f,t in x.items():
                    e=v['en'][k]; yield s,k,f,t,(e if isinstance(e,str) else e.get(f,e.get('other','')))
rules=[
 ('three stops', r'\.\.\.'),
 ('straight quote', r'["\']'),
 ('curly quote', r'[“”‘’]'),
 ('dash', r'[—–]'),
 ('space before', r'\s[?!:;,.](?!\w)'),
 ('double space', r'  '),
 ('percent without nbsp', r'(?<!\u00a0)%'),
 ('unit without nbsp', r'(\d|\}) (s|Hz|MB|kB|KB|GB|BPM|st|cents|ms|min|h)\b'),
 ('hyphen as minus', r'(^|[\s±(])-\d'),
 ('question without opening', r'^[^¿]*\?'),
 ('exclamation without opening', r'^[^¡]*!'),
 ('usted', r'\b(su|sus|usted)\b'),
 ('capital after colon', r': [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+'),
 ('latin america', r'\b(celular|computadora|video|ingresar|presion\w+|puls\w+|selecciona\w*|click|clic)\b'),
]
for s,k,f,t,e in texts():
    for name,p in rules:
        for m in re.finditer(p,t):
            print(f'{name:28} {s[5:]}/{k}{"."+f if f else ""}: {t[:150]}  <<{m.group(0)}>>')
            break
# full stops at the end: Spanish against English
for s,k,f,t,e in texts():
    a=t.rstrip().endswith('.') ; b=e.rstrip().endswith('.')
    if e and a!=b and not (e.rstrip().endswith(('!','?','...','…')) ): print(f'{"stop differs":28} {s[5:]}/{k}{"."+f if f else ""}: {t[-70:]}   EN {e[-60:]}')
# exclamation marks added
for s,k,f,t,e in texts():
    if '!' in t and e and '!' not in e: print('added exclamation', s,k,f,t,'|',e)
    if '!' in e and '!' not in t: print('lost exclamation   ', s[5:],k,f,t,'|',e)
