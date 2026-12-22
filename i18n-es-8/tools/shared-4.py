"""shared-4.py <worktree>: the Spanish of the badges, the achievements, what an unlock says and the Warm-up's week."""
import sys
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc = __import__('write-catalog'); W = wc.write_catalog
R = sys.argv[1] + '/'

def rows(groups):
    out = []
    for title, items in groups:
        out.append(f'  // ── {title} ──\n')
        for key, note, *texts in items:
            if note:
                for line in note:
                    out.append(f'  // {line}\n')
            k = key if key.isidentifier() else wc.q(key)
            out.append(f'  {k}: {wc.q(texts[0])},\n')
            for suffix, text in zip((': line', ': how'), texts[1:]):
                out.append(f'  {wc.q(key + suffix)}: {wc.q(text)},\n')
        out.append('\n')
    return ''.join(out).rstrip('\n') + '\n'

badges = rows([
    ('The first challenge of a kind', [
        ('First Victory', None, 'Primera victoria', 'Reto básico completado', 'Completa cualquier reto básico'),
        ('High & Mighty', ['"Loud and clear", of a note that is high (`alto`).'],
         'Alto y claro', 'Reto de notas agudas completado', 'Completa cualquier reto de notas agudas'),
        ('Bass Foundation', ['What comes from the heart comes from there, and so does a low note.'],
         'Desde lo más hondo', 'Reto de notas graves completado', 'Completa cualquier reto de notas graves'),
        ('Speed Demon', None, 'A toda velocidad', 'Reto de velocidad completado', 'Completa cualquier reto de velocidad'),
        ('Perfect Start', ['Perfect pitch is `oído absoluto` only of an ear: a voice has `precisión`.'],
         'Comienzo perfecto', 'Reto de precisión completado', 'Completa cualquier reto de precisión'),
        ('Scale Scholar', None, 'Escala a escala', 'Reto de escalas completado', 'Completa cualquier reto de escalas'),
        ('Interval Ace', None, 'As de intervalos', 'Reto de intervalos completado', 'Completa cualquier reto de intervalos'),
        ('Harmony Builder', None, 'Nota sobre nota', 'Reto de armonía completado', 'Completa cualquier reto de armonía'),
        ('Agile Voice', None, 'Voz ágil', 'Reto de agilidad completado', 'Completa cualquier reto de agilidad'),
        ('Full Spectrum', None, 'De punta a punta', 'Reto de rango completado', 'Completa cualquier reto de rango'),
        ('Dynamic Control', None, 'De menos a más', 'Reto de dinámica completado', 'Completa cualquier reto de dinámica'),
        ('Echo Artist', None, 'Artista del eco', 'Reto de llamada y respuesta completado',
         'Completa cualquier reto de llamada y respuesta'),
    ]),
    ('Challenges and streaks', [
        ('First Steps', None, 'Primeros pasos', 'Primer reto completado', 'Completa 1 reto'),
        ('On Fire', None, 'En racha', 'Racha de 7 días de práctica', 'Mantén una racha de 7 días de práctica'),
        ('Streak Master', None, 'Racha imparable', 'Racha de 14 días de práctica',
         'Llega a una racha de 14 días de práctica'),
        ('All Star', ['`Pleno`: every one of them, as in a draw.'], 'Pleno de bronce',
         'Todas las insignias de práctica de bronce, conseguidas',
         'Consigue todas las insignias de práctica de bronce'),
    ]),
    ("A place on a Legend's board", [
        ('First Voice', ['By their metals: a `segunda voz` is the harmony in a duet, not second place.'],
         'Voz de oro', 'Primer puesto en la clasificación de una Legend',
         'Queda en el primer puesto cuando se cierre una Legend'),
        ('Second Voice', None, 'Voz de plata', 'Segundo puesto en la clasificación de una Legend',
         'Queda en el segundo puesto cuando se cierre una Legend'),
        ('Third Voice', None, 'Voz de bronce', 'Tercer puesto en la clasificación de una Legend',
         'Queda en el tercer puesto cuando se cierre una Legend'),
    ]),
])

W(R + 'src/lib/badges.messages.es.ts',
  "The badges: each one's name and its two lines",
  ['',
   'The names say what was done, never who did it, so nobody is given a gender.',
   'A line says it as done (`Reto básico completado`), and how to earn it is an',
   'order (`Completa cualquier reto básico`).'],
  'BadgesMessages', 'badges', 'i18n:badges', badges)

pct = '\\u00a0%'
achievements = rows([
    ('Beginnings: the first of each thing', [
        ('First Note', None, 'Primera nota', 'Termina tu primera ronda de práctica'),
        ('Warmed Up', None, 'Voz a punto', 'Termina 3 rondas de práctica'),
        ('Two Days Running', None, 'Ya van dos días', 'Practica 2 días distintos'),
        ('Drill Sergeant', ['Both what soldiers stand in and what a pupil is in: training.'],
         'En formación', 'Termina tu primer ejercicio'),
        ('Challenger', None, 'Reto aceptado', 'Termina tu primer reto'),
        ('Legend Attempt', None, 'Intento en Legend', 'Haz tu primer intento en Legend'),
        ('Voice Print', None, 'Huella vocal', 'Mide tu voz una vez'),
        ('Composer', ['Said of wine and of ideas: grown at home.'], 'De cosecha propia', 'Escribe tu primera melodía'),
        ('Set List', None, 'Lista de temas', 'Crea tu primera lista de karaoke'),
        ('Stage Debut', None, 'Debut en escena', 'Canta tu primera canción de karaoke'),
        ('Sound Engineer', None, 'Mesa de mezclas', 'Separa en pistas tu primera canción'),
        ('On the Path', None, 'Camino arriba', 'Termina tu primera semana de El ascenso'),
        ('Sharing Voice', None, 'Voz compartida', 'Publica una melodía o una ronda en Comunidad'),
        ('First Friend', None, 'Primera amistad', 'Añade a alguien a tus amistades'),
        ('Hundred Notes', None, 'Cien notas', 'Canta 100 notas afinadas'),
        ('Solid Start', None, 'Buen comienzo', f'Consigue un 70{pct} o más en una ronda'),
    ]),
    ('Building: a habit, and more of everything', [
        ('Ten Days In', None, 'Ya van diez días', 'Practica 10 días distintos'),
        ('Regular', None, 'Cara conocida', 'Practica 25 días distintos'),
        ('Week Runner', None, 'Semana redonda', 'Practica 7 días seguidos'),
        ('Fortnight', None, 'Quincena redonda', 'Mantén una racha de 14 días'),
        ('10 Notes', ['It is runs that count, so the name says so.'], '10 rondas', 'Completa 10 rondas de práctica'),
        ('50 Sessions', None, '50 rondas', 'Completa 50 rondas de práctica'),
        ('Dependable', None, 'Voz de fiar', f'Consigue un 80{pct} o más en 10 rondas'),
        ('Thousand Notes', None, 'Mil notas', 'Canta 1000 notas afinadas'),
        ('Wide Repertoire', None, 'Repertorio amplio', 'Practica 15 melodías o ejercicios distintos'),
        ('Well Rounded', None, 'De todo un poco',
         'Practica de las cuatro formas: canto, ejercicio, reto y Legend'),
        ('Perfect Run', None, 'Ronda perfecta', f'Consigue un 100{pct} de precisión en una ronda'),
        ('Drill Habit', None, 'Buen hábito', 'Termina 25 ejercicios'),
        ('Challenge Streak', None, 'Reto tras reto', 'Completa 10 retos'),
        ('Legend Regular', None, 'Habitual en Legend', 'Haz 5 intentos en Legend'),
        ('Two Weeks Up', None, 'Cada vez más alto', 'Termina 2 semanas de El ascenso'),
        ('Playlist Night', None, 'Noche de concierto', 'Canta una lista de karaoke de principio a fin'),
        ('Ten Songs Sung', None, 'Diez canciones', 'Canta 10 canciones de karaoke'),
        ('Backing Band', None, 'Con banda propia', 'Separa en pistas 5 canciones'),
        ('Songwriter', None, 'Cancionero propio', 'Escribe 5 melodías propias'),
        ('Early Bird', ['The proverb goes on by itself: the early riser gets help from above.'],
         'A quien madruga', 'Practica antes de las 8:00 en 5 días distintos'),
        ('Night Owl', None, 'Ave nocturna', 'Practica después de las 22:00 en 5 días distintos'),
        ('Weekend Voice', None, 'Voz de finde', 'Practica 5 días de fin de semana'),
        ('Double Session', ['As a cinema shows its films, one after another, all day.'],
         'Sesión continua', 'Termina 3 rondas en un solo día'),
        ('Voice Diary', None, 'Diario de voz', 'Mide tu voz 5 veces'),
        ('Small Circle', None, 'Círculo íntimo', 'Sigue a 5 cantantes'),
    ]),
    ('Mastery: the long haul', [
        ('Century', None, 'Cien y sumando', 'Completa 100 rondas de práctica'),
        ('Fifty Days', None, 'Cincuenta días', 'Practica 50 días distintos'),
        ('Hundred Days', None, 'Cien días', 'Practica 100 días distintos'),
        ('Month Unbroken', None, 'Mes redondo', 'Mantén una racha de 30 días'),
        ('Season Unbroken', None, 'Temporada redonda', 'Mantén una racha de 90 días'),
        ('Ten Thousand Notes', None, 'Diez mil notas', 'Canta 10.000 notas afinadas'),
        ('Consistent', None, 'A la altura', f'Consigue un 80{pct} o más en 50 rondas'),
        ('Immaculate', None, 'Impecable', f'Consigue un 95{pct} o más en 10 rondas'),
        ('Deep Repertoire', None, 'Gran repertorio', 'Practica 50 melodías o ejercicios distintos'),
        ('Drill Master', None, 'Ganado a pulso', 'Termina 100 ejercicios'),
        ('Challenge Master', None, 'A prueba de retos', 'Completa 30 retos'),
        ('Legend Keeper', None, 'Alma de Legend', 'Haz 20 intentos en Legend'),
        ('Summit', None, 'En la cima', 'Termina todas las semanas de El ascenso'),
        ('Headliner', None, 'Cabeza de cartel', 'Canta 50 canciones de karaoke'),
        ('Full Production', None, 'Superproducción', 'Separa en pistas 25 canciones'),
        ('Prolific', None, 'Fuente inagotable', 'Escribe 20 melodías propias'),
        ('Collector', None, 'Coleccionista', 'Consigue 10 insignias'),
        ('Full Set', None, 'Colección completa', 'Consigue 20 insignias'),
    ]),
])

W(R + 'src/lib/achievements.messages.es.ts',
  "The achievements: each one's name and its line",
  ['',
   'The names say what was done, never who did it, so nobody is given a gender.',
   'A run is a `ronda`, a drill an `ejercicio`, a day of practice that need not',
   'follow another a `día distinto`. A name that counts days or notes writes the',
   'number out; its line has the figure, `1000` and `10.000` as Spain writes them.'],
  'AchievementsMessages', 'achievements', 'i18n:achievements', achievements)

W(R + 'src/lib/unlocks.messages.es.ts',
  "A badge or an achievement just earned",
  ['',
   "A badge is an `insignia`, an achievement a `logro`, as on the Progress page."],
  'UnlocksMessages', 'unlocks', 'i18n:unlocks', '''\
  one: select({
    badge: 'Nueva insignia: {name}',
    achievement: 'Nuevo logro: {name}',
  }),
  heading: select({
    badge: 'Nueva insignia',
    achievement: 'Nuevo logro',
  }),
  badges: @@{n} insignia nueva|{n} de insignias nuevas|{n} insignias nuevas@@,
  achievements: @@{n} logro nuevo|{n} de logros nuevos|{n} logros nuevos@@,
  // `nuevos` stands last and is said of both, so it is plural after one
  // achievement too: "1 insignia y 1 logro nuevos".
  mixed: '{badges} y {achievements}',
  // `many` leaves its "de" out: the line has no room for it.
  mixedBadges: @@{n} insignia|{n} insignias|{n} insignias@@,
  mixedAchievements: @@{n} logro nuevos|{n} logros nuevos|{n} logros nuevos@@,
''')

W(R + 'src/lib/warm-up-days.messages.es.ts',
  "The Warm-up's week in words",
  ['',
   'For a screen reader: the names of the days and the list come from the',
   "formatter, in lower case as Spanish has them."],
  'WarmUpDaysMessages', 'warm-up-days', 'i18n:warm-up-days', '''\
  week: 'Días de calentamiento esta semana: {days}',
  today: 'hoy',
''')
print('four catalogs written')
