"""glossary-rows.py <worktree>: the glossary rows the tenth Spanish adds (the desk, Stack, Cadence, Bassline; a song's
import and its queue; Play's review access). Run once, then prettier on the glossary."""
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

add('### 4.2 Singing and music',"a chord's quality (Stack's pads)",[
 ["a chord's quality, in a sentence",'`el tipo de acorde`; `mayor`, `una 4.ª suspendida`','An adjective stands bare, an ordinal takes its article: `Era una 7.ª de dominante`.','`calidad`'],
])
add('### 4.2 Singing and music','degree, root, tonic, cadence',[
 ["root (beside Stack's lowest disc)",'`fund.`','It stands with `♭3` and `5`, and has room for nine letters.','`raíz`'],
 ['numerals (`I-V-vi-IV`)','`números romanos`','','`numerales`'],
])
add('### 4.2 Singing and music','Mix; the mix',[
 ['the desk (the mixing desk); a strip','`la mesa`, `la mesa de mezclas`; `un canal`',"The Ear Lab's. Karaoke's mixer is `el mezclador`.",'`consola`'],
 ["the desk's six bands",'`graves`, `medios bajos`, `medios`, `medios altos`, `presencia`, `aire`','What an engineer calls each, from 125 Hz to 4 kHz.',''],
 ['boost; shelf','`realce`: `El realce se reduce.`, `El realce aumenta.`','One word for both: a band made louder, or everything under 120 Hz.','`refuerzo`, `estante`'],
 ["render (one of the desk's two); source",'`versión`: `La primera`, `La segunda`; `la mezcla`','','`render`, `fuente`'],
 ['mud, box, harsh, sibilance, pumping, narrow','`Barro`, `Caja`, `Aspereza`, `Sibilancia`, `Bombeo`, `Estrechez`','Nouns, as engineers name a fault. In a sentence without an article: `Era barro: …`','`Embarrado`, `Áspero`'],
 ['the house loop','`el bucle de la casa`',"The app's own, as a house band is a club's.",''],
])
add('### 4.4 Account, settings and the phone','split (a song, into voice and band)',[
 ['queue; waiting for a turn','`cola`: `La cola está llena`; `Esperando turno`','The studio the English waits for is `nuestro servidor`.','`estudio`'],
 ['Nothing was used; It was given back','`No se ha usado ninguna canción`; `No se te descuenta`','The same words in every place. They promise money.',''],
 ['expire (a song, on the server)','`caducar`','','`expirar`'],
 ['keep the app open','`Deja Mercury Pitch en pantalla`','The name has no gender to agree with.','`abierta`'],
 ['app review; review code; redeem','`revisión de la app`; `código de revisión`; `canjear`','For `quienes revisan la app`, which has no gender.','`revisores`'],
])
add('### 4.5 Buttons and actions','Try again; Again',[
 ['Ask support','`Pedir ayuda`','`Contactar con soporte`'],
])
open(p,'w',encoding='utf-8').write(s)
print('rows added')
