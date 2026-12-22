"""glossary-rows.py <worktree>: the glossary rows part 6 of the Spanish adds. Run once, on main's glossary."""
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

add('### 3.5 Other names','The Ascent',[
 ['Hear Yourself (the room of kept takes)','Escúchate','9','in `Guardar en Escúchate`, 158.5 of 255.8 px','The same words as in English: an order to yourself.','`Óyete` (nobody says it)'],
])
add('### 4.2 Singing and music','a call; a chart',[
 ['an onset of a call; a tap; missed; extra','`golpe`; `toque`; `sin tocar`; `de más`: `2 golpes sin tocar`','What the bar asks for is a `golpe`, what the singer gives a `toque`.','`pulsación`'],
 ['Not quite (a bar tapped back)','`Casi`: `Casi: 2 toques de más.`','','`No del todo`'],
 ['off the grid, early, late (a click)','`a destiempo`; `se ha adelantado`, `se ha retrasado`; on a label, `antes`, `después`','`a contratiempo` is a rhythm on purpose, and never a fault.','`fuera de tiempo`'],
 ['how far off (a click); drift (of a tempo)','`desfase`; `deriva`','',''],
 ['round trip (of a tap, on this device)','`ida y vuelta`: `los 42 ms de ida y vuelta`','','`latencia` alone, in the same line'],
 ['hat, snare, kick; lane','`charles`, `caja`, `bombo`; `carril`','','`hi-hat`, `redoblante`'],
 ['rod (The Grid\'s)','`varilla`','Said by a screen reader.','`barra`'],
])
add('### 4.2 Singing and music','mixer; backing',[
 ['sheet music, notation; staff','`partitura`; `pentagrama`','A chart is a `partitura` too: a bar of rhythm, written.','`hoja de música`'],
 ['pitch view; pitch lane','`vista de tono`; `carril de tono`','','`vista de altura`'],
 ['note labels (on the keys and the notes)','`nombres de las notas`; on a button, `Nombres`','','`etiquetas`'],
 ['play mode; once, repeat; cycles','`Modo de reproducción`; `Una vez`, `En bucle`; `Repeticiones (2/4)`','','`ciclos`'],
 ['combo; Score (over the falling notes)','`¡Combo x12!`; `Puntos 1240`','`Puntuación` is four characters over its place on the canvas.',''],
 ['zoom in, zoom out','`Acercar`, `Alejar`','','`Ampliar`, `Reducir`'],
])
add('### 4.1 Core terms','lyrics',[
 ['synced lyrics','`letra sincronizada`','Each line lights up as it is sung.',''],
 ['the ribbon (over the lyrics)','`la cinta`','The strip where the singer\'s line rides over the notes.','`la franja` (First note\'s band of light)'],
])
add('### 4.1 Core terms','vocals (of a song)',[
 ['guide vocals','`la voz original como guía`','','`voz guía`'],
])
add('### 4.1 Core terms','take card',[
 ['replay (of a take, with its sound)','`grabación`','Karaoke keeps the microphone\'s sound, so here the word is true.','`repetición` (the Ear Lab\'s, a question heard again)'],
 ['dry (audio)','`sin efectos`','','`seco` (studio jargon)'],
 ['a grade\'s name (Superb, Great take)','`Magnífica`, `Gran toma`, `Buena toma`','They agree with `toma`; then `Vas por buen camino` and `Sigue practicando`. The letters S to D stay.','`Soberbia` (also arrogance)'],
 ['notes hit','`notas logradas`: `5/12 notas logradas`','','`acertadas` (a grade)'],
 ['samples in tune; avg deviation','`muestras afinadas`; `desviación media`','',''],
])
add('### 4.1 Core terms','key ',[
 ['Find my key','`Buscar mi tonalidad`','The button beside the stepper, 141.5 of 154.8 px. In a sentence it is in quotes.',''],
 ['the key fits your voice','`encaja con tu voz`','','`es compatible con`'],
])
open(p,'w',encoding='utf-8').write(s)
