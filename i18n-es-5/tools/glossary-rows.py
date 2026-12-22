"""glossary-rows.py <worktree>: the glossary rows part 5 of the Spanish adds. Run once, on main's glossary."""
import re,sys
p=sys.argv[1]+'/docs/i18n/glossary-es.md'
s=open(p,encoding='utf-8').read()
def section(title):
    a=s.index(title); b=s.index('\n#',a+5); return a,b
def add(title, after, rows):
    """Adds rows after the row whose English cell starts with `after`, inside the section, and
    says which cells are wider than their column (they would reflow the whole table)."""
    global s
    a,b=section(title); lines=s[a:b].split('\n')
    rule=[l for l in lines if re.match(r'\| -',l)][0]
    wide=[len(c.strip()) for c in rule.strip().strip('|').split('|')]
    at=[i for i,l in enumerate(lines) if re.match(r'\| '+re.escape(after),l)]
    assert len(at)==1,(title,after,len(at))
    for r in rows:
        assert len(r)==len(wide),(title,r[0],len(r),len(wide))
        for c,w in zip(r,wide):
            if len(c)>w: print('WIDER',title[:10],w,len(c),c)
    lines[at[0]+1:at[0]+1]=['| '+' | '.join(r)+' |' for r in rows]
    s=s[:a]+'\n'.join(lines)+s[b:]

add('### 3.5 Other names','Ear Report',[
 ['The Ear Path (the card of eleven lamps)','El camino del oído','18','card title 148.8 of 170.8 px','What a singer lights by practicing. Its lamps are `luces`.',''],
 ['Home in the Wild','Casa en canciones','17','tile name 155.1 of 236.2 px','The drill\'s own name, and where it is asked: the station is `Canciones`.','`Casa en tu canción` (the song may be an example)'],
 ['Echo in the Wild','Eco en canciones','16','tile name 144.3 of 236.2 px','',''],
 ['Bassline in the Wild','Línea de bajo en canciones','26','tile name 222.8 of 236.2 px','','`Línea de bajo en las canciones` (too wide)'],
])
add('### 3.6 Ear Lab drills','The desk',[
 ['Weight','Peso','The desk\'s second drill',''],
 ['Critique','Crítica','The desk\'s third drill',''],
])
add('### 4.2 Singing and music','degree, root, tonic, cadence',[
 ['leading tone; tendency','`sensible`; `tendencia`','What a degree wants to do, in The Pull.',''],
 ['a degree leans (harder) to another; at rest','`7 tira hacia 8`; `tira con más fuerza`; `3 en reposo`','A degree is its number alone (section 5), so no article leans on it.','`se inclina`'],
 ['root motion','`cambio de fundamental`; on a tile, `cambios`','From one chord to the next. The tile\'s line has 31 characters.','`movimiento del bajo` (too wide)'],
 ['landing (a note a song rests on)','`nota larga`: `24 notas largas`','The Field Book counts them. `nota mantenida` is banned (section 9).','`aterrizaje` (a plane\'s)'],
])
add('### 4.2 Singing and music','on one; the and of two',[
 ['a call; a chart (a bar to tap back)','`ritmo`; `partitura`','A bar of rhythm, heard or written.','`llamada`'],
])
add('### 4.2 Singing and music','staircase; it turns; threshold',[
 ['a turn, counted','`cambio de sentido`; in small print, `cambio`','`Llevas tres cambios de sentido.` `14 preguntas · 4 cambios`','`giro`'],
 ['rated run; practice run; today\'s short run','`ronda con índice`; `ronda de práctica`; `ronda corta de hoy`','The kind of run, under a drill\'s name.','`ronda puntuada` (it has a score)'],
 ['unrated; not measured','`sin índice`; `sin medir`','',''],
 ['higher is better; lower is finer','`más alto, mejor`; `más bajo, más fino`','Beside a number\'s unit.',''],
 ['replay (a question heard again)','`repetición`: `sin repeticiones`','',''],
 ['a slip (one answer given for another)','`te ha sonado a`: `6.ª menor te ha sonado a 5.ª justa dos veces.`','Says what the ear heard, and blames nobody.','`has confundido`'],
 ['clean (with no miss)','`sin fallos`: `Sin fallos.`','','`limpio` alone'],
 ['sung answers; tapped answers','`cantando`; `en pantalla`','After the kind of run: `ronda con índice · cantando`.',''],
 ['practice\'s estimate (of the Index)','`estimación de la práctica`','The faint line on the glass.',''],
 ['regulation (the day\'s three short runs)','`puesta a punto`','','`regulación`'],
 ['orb (on the Ear Path); lit','`luz`; `encendida`: `Primera luz encendida`','The word for every lamp the app lights.','`orbe`'],
 ['orb (Home\'s, of glass); beam (The Pull\'s)','`esfera de cristal`; `balanza`, with two `platillos`','Said by a screen reader. The lighthouse\'s beam is `el haz de luz`.','`viga`'],
])
add('### 4.3 Results, leagues and Legend','unveil (a trophy)',[
 ['reveal (a portrait)','`descubrir`; its day, `Fecha del hallazgo`','The same verb as for a trophy.','`desbloquear`, `revelar`'],
])
add('### 4.3 Results, leagues and Legend','comparable; like for like',[
 ['skill threads (a card of the Progress page)','`Evolución`; beside it, `Entre rondas comparables`','The same exercise, before and after.','`Hilos`'],
 ['score trend','`tendencia de la puntuación`','',''],
 ['What counts; What counts where','`Qué cuenta`; `Qué cuenta y dónde`','A button, and the guide it opens.',''],
 ['carousel; slide (to a screen reader)','`carrusel`; `tarjeta`','','`diapositiva`'],
])
add('### 4.3 Results, leagues and Legend','mapped (a voice, a voiceprint)',[
 ['match (on the constellation); past match','`voz gemela`: `Voz gemela actual`, `Voz gemela anterior`','The word for every twin (section 11).','`coincidencia`'],
 ['portrait; mystery portrait; gallery','`retrato`; `retrato misterioso`; `galería`','',''],
 ['voice neighborhood; broad guide','`zona de voz`; `guía orientativa`','Where a singer stands on the map, not a measure.','`vecindario`'],
 ['a famous singer\'s nickname','the one Spain uses: Sinatra is `La Voz`, Bowie `El Duque Blanco`','Whitney Houston keeps `The Voice`, since `La Voz` is taken.','a new translation'],
])
open(p,'w',encoding='utf-8').write(s)
