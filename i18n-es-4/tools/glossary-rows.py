import re
p='docs/i18n/glossary-es.md'
s=open(p,encoding='utf-8').read()
def section(title):
    a=s.index(title); b=s.index('\n#',a+5); return a,b
def add(title, after, rows):
    """Adds rows after the row whose English cell starts with `after`, inside the section."""
    global s
    a,b=section(title); part=s[a:b]
    lines=part.split('\n')
    at=[i for i,l in enumerate(lines) if re.match(r'\| '+re.escape(after),l)]
    assert len(at)==1,(title,after,len(at))
    lines[at[0]+1:at[0]+1]=['| '+' | '.join(r)+' |' for r in rows]
    s=s[:a]+'\n'.join(lines)+s[b:]
def change(old,new):
    global s
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,new)

# The interval names: a pad's form.
m=re.search(r'\| interval names[^\n]*\n',s); row=m.group(0)
new=row.replace('In a chip, number first:','On a Leap pad, the ordinal in figures (`2.ª menor`, `5.ª justa`): in words it is wider than the one line there. In a chip, number first:')
assert new!=row; s=s.replace(row,new)

add('### 4.2 Singing and music','harmony, chord, progression, scale',[
 ['a chord\'s quality (Stack\'s pads)','`Mayor`, `Menor`, `Disminuido`, `Aumentado`, `4.ª suspendida`, `7.ª de dominante`; short, `May`, `Men`, `Dis`, `Aum`, `Sus4`, `7`','An adjective of `acorde`. The two with an ordinal write it in figures, as the intervals do.','`Séptima dominante`'],
])
add('### 4.2 Singing and music','bar; meter',[
 ['quarter note, eighth, triplet, sixteenth; a rest','`negra`, `corchea`, `tresillo`, `semicorchea`; `silencio`','','`cuarto de nota`, `octavo`'],
 ['on one; the and of two; off the beat','`en el uno`; `la «y» del dos`; `a contratiempo`','How a bar is counted aloud.',''],
 ['the barline','`la barra de compás`; crossing it, `de un compás al siguiente`','','`barra` alone (the bar at the bottom)'],
])
add('### 4.2 Singing and music','hit (a drum\'s)',[
 ['tone (one sound a drill plays)','`sonido`: `Dos sonidos: cuál era más agudo`','A note of the key is a `nota`.','`tono` (pitch)'],
 ['trial (a threshold drill\'s)','`pregunta`: `unas 50 preguntas`','The same word as a round: each asks one thing.','`ensayo`, `prueba` (a drill)'],
 ['reading; rating (an Ear Lab number)','`lectura`; `índice`: `Índice de Salto`','A calibration gives a reading, a naming drill a rating.','`puntuación` for a rating: the Ear Lab says it has no score'],
 ['staircase; it turns; threshold','`escalera`; `cambia de sentido`; `umbral`','What a practice run and a calibration climb.',''],
 ['track (one of a calibration\'s three)','`pista A`','A song\'s track is the same word; the letter tells them apart.',''],
 ['settling (a rating too new to trust)','`en ajuste`','Nine characters beside the number, with no gender.','`provisional` (over the slot)'],
 ['the glass (where a calibration is marked)','`el cristal`: `marca el cristal`','','`vidrio`'],
 ['the verdict; auto-advance','`veredicto`; `Avance automático`','',''],
 ['Answer by: Tap; Sing or play','`En pantalla`; `Cantar o tocar`','`Tocar` alone would mean both.','`Tocar`'],
 ['bead (of light, on the phrase drills\' ladder)','`perla`','','`cuenta` (an account)'],
 ['first slip at note 6','`se desvía en la nota 6`','A caption under the note, 24 characters.','`primer fallo` (too long, and a fault)'],
])
add('### 4.3 Results, leagues and Legend','achievements; milestones',[
 ['a mark (a badge or an achievement)','`distinción`','One noun for the two, so that an adjective has something to agree with.','`marca` (a best)'],
 ['the four tiers of a badge','`bronce`, `plata`, `oro`, `platino`; `insignia de oro`','','`dorada`'],
 ['earned','`Conseguida` (a badge), `Conseguido` (an achievement)','','`ganado`'],
 ['Beginnings, Building, Mastery (the shelves)','`Primeros pasos`, `En marcha`, `Maestría`','',''],
])
add('### 4.3 Results, leagues and Legend','attempt (Legend)',[
 ['a Legend Attempt','`un intento en Legend`; as a label, `Intento en Legend`','','`Intento de Legend`'],
 ['a scored attempt (any other run)','`ronda puntuada`','A run is a `ronda`; `intento` is Legend\'s.','`intento puntuado`'],
 ['the kinds of run: Singing, Exercises, Challenges','`Canto`, `Ejercicios`, `Retos`','',''],
 ['record (what the Progress page holds)','`registro`','The runs an account keeps are its `historial`.','`récord`'],
 ['comparable; like for like','`comparable`; `de igual a igual`','','`equiparable`'],
 ['active day, active week','`día activo`, `semana activa`','',''],
 ['practice path; an account\'s act','`camino de práctica`; `acción de la cuenta`','','`vía`'],
 ['mapped (a voice, a voiceprint)','`medida`: `Medida el 3 de marzo`; `Medir mi voz`','','`mapeada`'],
 ['Consistency, Return (kinds of moment)','`Constancia`, `Regreso`','','`Consistencia` (of a sauce)'],
 ['Promotion, Holding, Relegation zone','`Zona de ascenso`, `Zona de permanencia`, `Zona de descenso`','The words of a football table. The verbs stay `subir` and `bajar`.','`Zona de promoción`'],
])
open(p,'w',encoding='utf-8').write(s)
