"""glossary-rows-guitar.py <worktree>: the glossary rows the Guitar's 3D view and tools add. Run once, after glossary-rows.py."""
import re,sys
p=sys.argv[1]+'/docs/i18n/glossary-es.md'
s=open(p,encoding='utf-8').read()
def table(title):
    a=s.index(title); b=s.index('\n#',a+5); lines=s[a:b].split('\n')
    rule=[l for l in lines if re.match(r'\| -',l)][0]
    return a,b,lines,[len(c.strip()) for c in rule.strip().strip('|').split('|')]
def add(title, after, rows):
    global s
    a,b,lines,wide=table(title)
    hit=[i for i,l in enumerate(lines) if re.match(r'\| '+re.escape(after),l)]
    assert len(hit)==1,(title,after,len(hit))
    for r in rows:
        assert len(r)==len(wide),(r[0],len(r),len(wide))
        for c,w in zip(r,wide):
            if len(c)>w: print('WIDER',title[:10],w,len(c),c)
    lines[hit[0]+1:hit[0]+1]=['| '+' | '.join(r)+' |' for r in rows]
    s=s[:a]+'\n'.join(lines)+s[b:]

add('### 4.2 Singing and music','tuner (of a guitar)',[
 ['a string in tune, close, sharp, flat','`Afinada`, `Casi`, `Alta`, `Baja`','As guitarists say of a string. `aguda` and `grave` tell the two E strings apart.','`Por encima`, `Por debajo` (a sung note\'s, and too wide)'],
 ['tunings: standard, half step down','`Estándar`, `Un semitono abajo`','Drop D, Open G and DADGAD are names.',''],
])
add('### 4.2 Singing and music','riff; jam',[
 ['drum machine; preset; step','`caja de ritmos`; `ritmo`; `paso`','A preset here is a drum pattern.','`batería electrónica`, `preajuste`'],
 ['hi-hat closed, open; toms; crash','`Plato C`, `Plato A`; `Tom A`, `Tom M`, `Tom G`; `Crash`','A name has 32 px. `cerrado`, `abierto`; `agudo`, `medio`, `grave`.','`Charles` (39 px)'],
 ['target melody (of a riff)','`melodía de referencia`','','`melodía objetivo`'],
 ['shift; transpose (a tab, in semitones)','`Tono`: `Tono +2 st`; `Transportar`','The pitch moves. The key a singer picks is `tonalidad`.','`Desplazamiento`'],
 ['bend marks: full, pre, rel, hold','as in English','Signs of tablature, printed so in Spain too.',''],
 ['ramp (a loop, faster each time)','`Acelerar`','','`Rampa`'],
])
add('### 4.4 Account, settings and the phone','gear (the button for a room\'s options)',[
 ['input, output; signal (audio)','`Entrada`, `Salida`; `señal`: `Recorrido de la señal`','','`flujo de señal`'],
])
open(p,'w',encoding='utf-8').write(s)
print('rows added')
