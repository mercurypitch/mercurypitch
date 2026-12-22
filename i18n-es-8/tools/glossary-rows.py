"""glossary-rows.py <worktree>: the glossary rows part 8 of the Spanish adds. Run once, on main's glossary."""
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

add('### 4.1 Core terms','guide vocals',[
 ['Vocal, Inst (a song\'s two stems)','`Voz`, `Inst.`; in a line, `la instrumental`','To the singer the room says `la música`: `le falta la voz o la música`.','`Vocal` (a vowel, too)'],
])
add('### 4.2 Singing and music','run (one go at',[
 ['free runs (of Merc\'s rooms); one left','`3 rondas gratis`; on the card, `Quedan 2 gratis`','`Quedan 2 rondas gratis` is 2 px over the Ear Lab\'s card.','`intentos gratis`'],
])
add('### 4.2 Singing and music','mixer; backing',[
 ['Mix; the mix (a song\'s stems together)','`Mezclar`; `la mezcla`','','`Mix`'],
])
add('### 4.3 Results, leagues and Legend','a mark (a badge or',[
 ['a badge\'s or an achievement\'s name','by its meaning, in 18 characters: `Alto y claro`, `Racha imparable`, `Voz de fiar`','What was done, not who did it, so that nobody is given a gender.','a name word for word'],
 ['First, Second, Third Voice (a Legend\'s badges)','`Voz de oro`, `Voz de plata`, `Voz de bronce`','A `segunda voz` is a duet\'s harmony (section 9).','`Segunda voz`'],
 ['New badge; New achievement','`Nueva insignia`; `Nuevo logro`','Both at once: `1 insignia y 2 logros nuevos`.',''],
])
add('### 4.4 Account, settings and the phone','subscribe; subscription',[
 ['Subscribed; Not subscribed (a row)','`Suscripción activa`; `Sin suscripción`','It is the subscription that is active.','`Suscrito`'],
 ['renew; bill (a subscription)','`renovarse`: `Se renueva cada mes`; `cobrar`','','`facturar`'],
 ['Manage subscription','`Gestionar suscripción`','As the App Store says it.','`Administrar`'],
 ['20 songs a month','`20 canciones al mes`','','`por mes`'],
 ['Unused songs carry over','`Las canciones que no uses se acumulan`','','`se transfieren`'],
 ['Uses 1 of your 20 songs','`Se usa 1 de tus 20 canciones`','`Usa` alone is an order (section 4.5).','`Consume`'],
 ['friends (singers one follows)','`amistades`','One form for everyone. To follow is `seguir`.','`amigos`'],
])
add('### 4.4 Account, settings and the phone','split (a song',[
 ['process; Process again (a song)','`procesar`; `Procesar otra vez`','What the server does to split it.','`reprocesar`'],
 ['the original (the file a song came from)','`el original`: `Buscando el original`','','`la fuente`'],
 ['index (a song, for Mercury Sing)','`analizar`: `Analizar la canción para Mercury Sing`','The word for reading a song\'s notes too.','`indexar`'],
 ['a song\'s state','`Pendiente de envío`, `Completada`, `Sin terminar`','They agree with `canción`: `Cancelada`, `Interrumpida`.','`Completado`'],
 ['group (of songs); all of them','`grupo`; `Todas`','','`carpeta`'],
 ['playlist (of karaoke songs)','`lista`: `Listas de karaoke`, `Nueva lista`','The room is `Karaoke`; what one sings is `karaoke`.','`playlist`'],
 ['Detailed, Compact; Dropdowns, Pills','`Detallada`, `Compacta`; `Desplegables`, `Botones`','Two views of a `lista`, and two ways to pick for it.','`Píldoras`'],
])
add('### 4.5 Buttons and actions','Remove (a melody',[
 ['Rename','`Cambiar nombre`','`Renombrar`'],
 ['Collapse; Expand','`Plegar`; `Desplegar`','`Contraer`; `Expandir`'],
 ['Show more; Show less','`Ver más`; `Ver menos`','`Mostrar más`'],
 ['Move up; Move down (in a list)','`Subir`; `Bajar`',''],
])
add('### 4.6 Lines that need a shorter form','Settings, Devices',[
 ['Mercury Pitch Cloud, its title','Sing your own songs','`Canta tus propias canciones`, 27 characters of 24','`Canta tus canciones`','19 characters'],
 ['Mercury Pitch Cloud, from a room','Keep training with Merc','`Sigue entrenando con Merc`, 25 characters of 24','`Sigue cantando con Merc`','23 characters'],
 ['Settings, Mercury Pitch Cloud','Subscribed, renews on {day}','`Suscripción activa, se renueva el {day}`, 39 characters of 27','`Activa, se renueva el {day}`','27 characters'],
 ['Karaoke studio, a new group\'s field','Group name','`Nombre del grupo`, 16 characters of 13','`Nombre`','6 characters'],
 ['Karaoke studio, other devices\' songs','synced copy, standard quality','`copia sincronizada, calidad estándar`, 36 characters of 29','`copia de calidad estándar`','25 characters'],
])
open(p,'w',encoding='utf-8').write(s)
print('rows added')
