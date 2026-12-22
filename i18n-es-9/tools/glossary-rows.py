"""glossary-rows.py <worktree>: the glossary rows part 9 of the Spanish adds. Run once, on main's glossary with part 8 in it."""
import re,sys
p=sys.argv[1]+'/docs/i18n/glossary-es.md'
s=open(p,encoding='utf-8').read()
def section(title):
    a=s.index(title); b=s.index('\n#',a+5); return a,b
def table(title):
    a,b=section(title); lines=s[a:b].split('\n')
    rule=[l for l in lines if re.match(r'\| -',l)][0]
    return a,b,lines,[len(c.strip()) for c in rule.strip().strip('|').split('|')]
def fits(title,r,wide):
    assert len(r)==len(wide),(title,r[0],len(r),len(wide))
    for c,w in zip(r,wide):
        if len(c)>w: print('WIDER',title[:10],w,len(c),c)
def at(lines,title,start):
    hit=[i for i,l in enumerate(lines) if re.match(r'\| '+re.escape(start),l)]
    assert len(hit)==1,(title,start,len(hit)); return hit[0]
def add(title, after, rows):
    global s
    a,b,lines,wide=table(title); i=at(lines,title,after)
    for r in rows: fits(title,r,wide)
    lines[i+1:i+1]=['| '+' | '.join(r)+' |' for r in rows]
    s=s[:a]+'\n'.join(lines)+s[b:]
def change(title, start, row):
    global s
    a,b,lines,wide=table(title); i=at(lines,title,start); fits(title,row,wide)
    lines[i]='| '+' | '.join(row)+' |'
    s=s[:a]+'\n'.join(lines)+s[b:]

# ── Ear Lab, part 7: Resolution and Shape ──
add('### 4.2 Singing and music','interval names',[
 ['an interval inside a sentence','with its article: `Era una 5.ª justa`; in words, `la quinta`, `una cuarta`','In words a musician leaves `justa` out, as English leaves out "perfect".',''],
 ['wider, narrower (an interval)','`más`, `menos`: `Dos semitonos más que tu respuesta.`','','`más ancho`, `más estrecho`'],
])
add('### 4.2 Singing and music','tone (one sound a drill plays)',[
 ['the gap (between two tones); it widens','`diferencia`; `La diferencia aumenta.`','Hairline\'s: `El segundo era 12¢ más agudo.` The gap in time is `desfase`.','`separación`, `distancia`'],
 ['detune; to beat (two tones)','`desafinación`; `tener batimientos`: `¿Qué par tenía batimientos?`','Said of a pair of tones. The drill is `Batimientos`.','`batir` (a tuner\'s word)'],
 ['5 beats a second; a beat every 1.4 s','`5 batimientos por segundo`; `un batimiento cada 1.4 s`','A counted beat is `tiempo`.',''],
 ['in tune; beating (a pair, on its panel)','`Afinado`; `Desafinado`','Of a `par` of tones alone, never of a singer.',''],
 ['up, down, the same (Contour)','`Sube`, `Baja`, `Igual`; in a sentence, `una subida`, `una bajada`, `una nota repetida`','','`arriba`, `abajo` (6 characters are the slot)'],
 ['held; slipped at note 2 (a phrase)','`Entera.`; `Se desvía en la nota 2 de 5.`','Span\'s. The phrase then `crece` or `se acorta`.','`Has fallado`'],
 ['hairline (a thin line); loupe','`línea fina`; `lupa`','Said by a screen reader. The drill Hairline is `Por un pelo`.',''],
])
change('### 4.2 Singing and music','a slip (one answer given for another)',
 ['a slip (one answer given for another)','`te ha sonado a`: `«6.ª menor» te ha sonado a una 5.ª justa dos veces.`','Says what the ear heard, and blames nobody. The first is a pad\'s word, so it stands in « »: a line that opens with `Igual` alone reads as "maybe".','`has confundido`'])
add('### 4.5 Buttons and actions','Rename',[
 ['Backspace (the key)','`la tecla Retroceso`','`Borrar`'],
])
add('### 4.6 Lines that need a shorter form','Karaoke studio, other devices',[
 ['Hairline, inside the loupe','The first, higher','`El primero, más agudo`, 151 px of 142','`El 1.º, más agudo`','115 px'],
])

# ── Karaoke, part 2: the room, finding a song by singing, the guide ──
add('### 4.4 Account, settings and the phone','index (a song, for Mercury Sing)',[
 ['find (a song, by singing it); get it ready','`encontrar`; `preparar`','The way there is `Buscar cantando`.','`identificar`'],
 ['a match (a song like what was sung)','`parecida`: `Las más parecidas`','How sure the app is of it, said of `la coincidencia`: `Segura`, `Alta`, `Media`, `Baja`.','`resultado`'],
])
add('### 4.4 Account, settings and the phone','Stage, Lyrics, Mirror (what the TV shows)',[
 ['gear (the button for a room\'s options)','`engranaje`: `Junto al engranaje`','','`rueda dentada`'],
 ['size (of the lyrics): small, medium, large','`Tamaño de la letra`: `Pequeño`, `Medio`, `Grande`','Said of `el tamaño`.','`Mediano` (too wide)'],
])
add('### 4.5 Buttons and actions','Delete',[
 ['Reset (a level, to 100%)','`Restablecer`','`Reiniciar`'],
 ['Manage (songs, a subscription)','`Gestionar`: `Gestionar canciones`','`Administrar`'],
])
add('### 4.5 Buttons and actions','Listen',[
 ['Listen again (to the singer)','`Volver a cantar`','`Volver a escuchar` (the singer would do it)'],
])
add('### 4.6 Lines that need a shorter form','Karaoke studio, a new group',[
 ['Karaoke options, under `Letra`','Text size','`Tamaño del texto`, 121.8 of 64.6 px on a phone 320 px wide','`Tamaño`','56.4 px'],
])
open(p,'w',encoding='utf-8').write(s)
print('rows added')
