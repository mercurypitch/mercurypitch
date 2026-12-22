import re
p='docs/i18n/glossary-es.md'
s=open(p,encoding='utf-8').read()
def bounds(title):
    a=s.index(title); return a, s.index('\n#',a+5)
def rows_after(title, after, rows):
    global s
    a,b=bounds(title); lines=s[a:b].split('\n')
    at=[i for i,l in enumerate(lines) if l.startswith('| '+after)]
    assert len(at)==1,(title,after,len(at))
    lines[at[0]+1:at[0]+1]=['| '+' | '.join(r)+' |' for r in rows]
    s=s[:a]+'\n'.join(lines)+s[b:]
def replace_row(title, start, row):
    global s
    a,b=bounds(title); lines=s[a:b].split('\n')
    at=[i for i,l in enumerate(lines) if l.startswith('| '+start)]
    assert len(at)==1,(title,start,len(at))
    lines[at[0]]='| '+' | '.join(row)+' |'
    s=s[:a]+'\n'.join(lines)+s[b:]
T='### 4.3 Results, leagues and Legend'
replace_row(T,'attempt (Legend)',['attempt; a take in the Legend room','`intento`: `Tu intento`','The website says attempt and the phone\'s room take: one word for both.','`toma` (the Sing room\'s)'])
rows_after(T,'attempt; a take',[
 ['ranked (a take for the board)','`para la clasificación`; on the chip over the stage, `Clasificación` beside `Práctica`','The chip has 33 characters, so the board alone names the take.','`clasificado` (through to the next round)'],
 ['Not ranked; Posted; Not posted','`Fuera de la clasificación`; `Publicado`; `Sin publicar`','The last two agree with `intento`.','`Sin clasificar` (unsorted)'],
 ['public boards','`clasificaciones públicas`; the switch and the button that turn them on, `Mostrar mi nombre en público`','The two say the same words, as in English.',''],
 ['display name','`el nombre de tu cuenta`','','`nombre visible` (a form\'s word)'],
 ['what a Legend asks for','`te pide`: `Legend te pide un 80 %.`','','`objetivo` alone'],
 ['your best (the tile\'s label)','`tu marca`','`tu mejor marca` is 93 of 77 px.',''],
 ['missed (a note of the melody)','`sin iluminar`; not sung, `sin cantar`','The opposite of `iluminada`, with no blame and no gender for `E4`.','`fallada`'],
 ['complete a Legend','`completar`: `Legend completada`','',''],
 ['Past Legends (a heading)','`Las anteriores`','The name takes no plural.','`Legends anteriores`'],
 ['Name withheld','`Nombre oculto`','','`Nombre retenido`'],
 ['the line (Legend)','the melody, `la melodía`; the upright line on the stage, `la línea`','English says line for both.',''],
 ['Get ready','`Prepárate`','','`¿Listo?`'],
])
rows_after(T,'move up; move down',[
 ['on course to','`vas camino de`: `Vas camino de subir a Skyvox`','',''],
 ['the top 5, the bottom 5 (of a league)','`los 5 primeros puestos`, `los 5 últimos puestos`','A place has no gender of a person.','`los primeros`, `los mejores`'],
 ['hold a rung','`conservar`','`mantener` is for a note.',''],
 ['registered singers','`cantantes con cuenta`','','`registrados`'],
 ['unveil (a trophy)','`descubrir`','','`desvelar`'],
 ['Mystery league (the rung nobody reaches)','`Liga misteriosa`','','`Liga secreta`'],
])
open(p,'w',encoding='utf-8').write(s)
