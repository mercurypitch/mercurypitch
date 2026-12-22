"""glossary-rows.py <worktree>: the glossary rows part 7 of the Spanish adds. Run once, on main's glossary."""
import re,sys
p=sys.argv[1]+'/docs/i18n/glossary-es.md'
s=open(p,encoding='utf-8').read()
def section(title):
    a=s.index(title); b=s.index('\n#',a+5); return a,b
def add(title, after, rows):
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

add('### 4.2 Singing and music','a slip (one answer',[
 ['a mix-up (two sounds the ear confuses)','`confusión`: `Ninguna confusión hasta ahora.`','The ear report counts them. A line about one says `te ha sonado a`.','`error`'],
 ['where it slipped; what slips most','`Qué se escapa`; `Lo que más se escapa: …`','It is the sound that slips away: no blame, and no gender.','`punto débil`'],
])
add('### 4.2 Singing and music','right, missed (a drill',[
 ['Your pick; The answer (over a pad)','`La tuya`; `La correcta`','They agree with `respuesta`, which has no room over a pad.','`Tu respuesta` (two lines)'],
])
add('### 4.2 Singing and music','rated run; practice run',[
 ['Doesn\'t touch your rating (a pair practice)','`No cuenta para el índice`','','`No afecta a`'],
])
add('### 4.2 Singing and music','higher is better',[
 ['higher is surer (a naming drill\'s rating)','`más alto, más seguridad`','','`más seguro` (a gender, and out of danger)'],
])
add('### 4.2 Singing and music','the glass (where',[
 ['unmarked (the glass, before a calibration)','`Sin marcar`','','`En blanco`'],
 ['a chart (of the ear report); its range','`gráfica`; `Periodo de las gráficas`','A bar of rhythm to read is a `partitura`.','`rango` (a voice\'s)'],
])
add('### 4.2 Singing and music','sheet music, notation',[
 ['tab (a Guitar Pro file); its parts','`tablatura`; `pistas`: `3 pistas con notas`','','`tab`, `partes`'],
])
add('### 4.2 Singing and music','zoom in',[
 ['neck; fret (of a guitar)','`mástil`; `traste`','','`diapasón` (a tuning fork too)'],
 ['tuner (of a guitar)','`Afinador`','`afinar` and `afinación` are a guitar\'s alone.',''],
 ['riff; jam','`riff`; `jam`, feminine: `Jam adaptativa`','As guitarists say them.','`improvisación` (wider than the list)'],
 ['call and response; an echo (Guitar)','`llamada y respuesta`; in the list of modes, `Llamada-respuesta`; `eco`','The form\'s own name. In the Ear Lab a call is a `ritmo`.',''],
 ['a CAGED shape','`forma de G`','CAGED is the method\'s name.','`posición`'],
 ['PERFECT, GREAT, GOOD, MISS (a note\'s timing)','`PERFECTO`, `MUY BIEN`, `BIEN`, `FALLO`','Said of a note played, never by Merc of the singer.','`GENIAL` (section 9)'],
])
add('### 4.2 Singing and music','line (the pitch drawn',[
 ['pitch contour; voice trace (on a share card)','`línea de tono`: `Mejor línea de tono guardada`','The same line, saved.','`contorno` (a drill)'],
])
add('### 4.3 Results, leagues and Legend','best; new best',[
 ['a moment (at the top of Progress); its card','`momento`; `tarjeta`: `Revelando tu tarjeta…`','A card is `compartida`, `descargada`.','`instante`'],
 ['Feed, Story, Square (a card\'s shapes)','`Publicación`, `Historia`, `Cuadrado`','As the social apps name them.','`Feed`'],
 ['st; pts (after a signed number, on a card)','`st`; `pts`','Semitones and points, as in English.',''],
 ['13 calendar weeks','`13 semanas naturales`','From Monday to Sunday.','`de calendario`'],
])
add('### 4.4 Account, settings and the phone','import; download',[
 ['handle (the name on a shared card)','`nombre de usuario`: `@tunombre`','A social app\'s name, with its `@`. The account\'s own name is `nombre`.','`alias`'],
 ['share sheet (the phone\'s)','`menú para compartir`','','`hoja`'],
])
add('### 4.5 Buttons and actions','Try again; Again',[
 ['Compare (two answers)','`Comparar`',''],
])
i=s.index('On a badge, `Con sello` and `Sin sellar` need no agreement.')
s=s.replace('On a badge, `Con sello` and `Sin sellar` need no agreement.','The Mercury Index is `Sellado` or `Sin sellar`.')
open(p,'w',encoding='utf-8').write(s)
print('rows added')
