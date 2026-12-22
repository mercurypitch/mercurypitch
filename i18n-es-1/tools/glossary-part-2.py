# Adds the singing exercises' words to the Spanish glossary. Run once.
import re
p='/home/user/wt/i18n-es-2/docs/i18n/glossary-es.md'
s=open(p,encoding='utf8').read()
lines=s.split('\n')
def norm(l): return re.sub(r'\s+',' ',l).strip()
def after(start,*rows):
    at=[i for i,l in enumerate(lines) if norm(l).startswith(start)]
    assert len(at)==1,(start,at)
    for k,r in enumerate(rows): lines.insert(at[0]+1+k,r)
def edit(start,old,new):
    at=[i for i,l in enumerate(lines) if norm(l).startswith(start)]
    assert len(at)==1,(start,at)
    l=norm(lines[at[0]]); assert old in l,(l,old)
    lines[at[0]]=l.replace(old,new)
edit('| ng (the sound in Ng slides)','`ng`, explained once as `la n de «tengo»`','`ng`, explained once as `la n de «tengo»`; to hum it, `cantar ng`')
after('| steady; steadiness',
 "| steady waves, slides (their speed) | `a velocidad media` | Between `lentas` and `rápidas`. `estable` is how little a held note wavers. | |",
 "| a near-straight tone | `una nota casi sin vibrato` | | `recta`, `lisa` |",
 "| more room, less room (around a note, a line) | `más margen`, `menos margen` | | `espacio` |")
after('| your turn |',
 "| match (sing back what Merc sang) | `repetir`: `Repítela` | | `imitar`, `igualar` |",
 "| take turns; together (Harmony) | `por turnos`; `juntos` | `juntos` is for the singer and Merc. | `a la vez` |",
 "| a good run | `una buena ronda` | | |")
after('| wave (Lip roll) |',
 "| on the wave, the line; behind; ahead | `en la ola`, `en la línea`; `por detrás`; `por delante` | | `retrasado`, `adelantado` (a gender) |",
 "| ledge (Leap) | `cornisa` | One note, drawn as a ledge of the cliff. | `saliente`, `repisa` (a shelf) |",
 "| the beam (Home note's lighthouse) | `el haz de luz` | | `rayo` |",
 "| teal lamps, gold lamps (Harmony) | `luces turquesa`, `luces doradas` | `turquesa` has one form. | `verde azulado` |")
after('| up a fifth, down an octave |',
 "| a third above, a third below (his line) | `una tercera por encima`, `una tercera por debajo`: `una tercera por encima de la frase de Merc` | `por encima` can take the line it is measured from, which `arriba` cannot. | |",
 "| by step (neighboring notes) | `notas vecinas` | | `por grados conjuntos` (a theory book's words) |")
after('| harmony, chord, progression, scale |',
 "| in harmony; your part | `en armonía`; `tu parte` | | |")
after('| warm up; warm-up |',
 "| warmed up (the Warm-up's end) | `Voz calentada` | The voice is what is warm: no gender for the singer. | `Has calentado` (a report, not a title) |",
 "| waiting, next, done, skipped (a stop) | `pendiente`, `siguiente`, `hecha`, `omitida` | Agree with `parada`. | |")
s='\n'.join(lines)
old="""   `My Bonnie Lies over the Ocean` stays in English. Other songs would need new reference melodies.
"""
assert old in s
s=s.replace(old,"""   `My Bonnie Lies over the Ocean` stays in English. Other songs would need new reference melodies.
   Inside one of Merc's lines they are `«Estrellita»`, `«Coro nupcial»` and `«My Bonnie»`.
""")
open(p,'w',encoding='utf8').write(s)
