"""ear-3.py <worktree>: the Spanish of Merc's lines, the stations' sheets, the day's close and the Ear Path."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc=__import__('write-catalog'); W=wc.write_catalog
R=sys.argv[1]
N={1:'una',2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',8:'ocho',9:'nueve',10:'diez',11:'once',12:'doce'}
M=dict(N); M[1]='un'
def words(key,upto,one,many,num=N):
    """A count's own cases, each whole: `Llevas dos preguntas.`"""
    rows=''.join("    '%d': 'Llevas %s %s.',\n"%(n,num[n],one if n==1 else many) for n in range(1,upto+1))
    return "  %s: select({\n%s  }),\n  %sMany: plural({\n    one: 'Llevas {n} %s.',\n    many: 'Llevas {n} de %s.',\n    other: 'Llevas {n} %s.',\n  }),\n"%(key,rows,key,one,many,many)
def veces(n): return 'una vez' if n==1 else '%s veces'%N[n]
IN=(words('turnsIn',8,'cambio de sentido','cambios de sentido',M)
   +words('questionsIn',12,'pregunta','preguntas')
   +words('roundsIn',12,'pregunta','preguntas')
   +words('callsIn',12,'ritmo','ritmos',M)
   +words('chartsIn',12,'partitura','partituras'))
TIMES=("  times: select({\n"+''.join("    '%d': '%s',\n"%(n,veces(n)) for n in range(1,13))+"  }),\n"
  "  timesMany: plural({ one: '{n} vez', many: '{n} de veces', other: '{n} veces' }),\n"
  "  slipped: select({\n"+''.join("    '%d': '{expected} te ha sonado a {answered} %s.',\n"%(n,veces(n)) for n in range(1,13))+"  }),\n"
  "  slippedMany: plural({\n    one: '{expected} te ha sonado a {answered} {n} vez.',\n    many: '{expected} te ha sonado a {answered} {n} de veces.',\n    other: '{expected} te ha sonado a {answered} {n} veces.',\n  }),\n")

W(f'{R}/src/features/ear-lab/merc/merc-lines.messages.es.ts',"Merc's lines in the Ear Lab",[
 'A run is a `ronda` and what it counts a `pregunta`, whether the drill calls',
 'it a round or a question. A rated run is a `ronda con índice`, a staircase',
 'turn a `cambio de sentido`, and where one answer stood for another it',
 '`te ha sonado a` the other, which blames nobody.'],
 'MercLinesMessages','merc-lines','i18n:ear-merc-lines','''\
  // ── Merc over the bench ──
  newHere: '¿Primera vez aquí? Empieza por las tres de hoy.',
  drillsLeft: select({
    '1': 'Queda una. {drill}.',
    '2': 'Quedan dos. ¿Ahora {drill}?',
    '3': 'Hoy, tres cortas. ¿Primero {drill}?',
  }),
  doneForToday: 'Hecho por hoy. Las estaciones siguen abiertas.',

  // ── The bench's headline before anything is measured ──
  noReadings: 'Aún no hay lecturas.',
  firstThree: 'Las tres de hoy darán las primeras.',

  // ── Under the glass ──
  glassEmpty: 'Una calibración sellada marca el cristal: tu Mercury Index.',
  glassSealed: 'Sellado el {date}',
  glassNotSealed: 'Aún sin sellar',
  glassEstimate: 'estimación de la práctica: {estimate}, sin marcar',

  // ── The bench's one filled button ──
  startWith: 'Empezar con {drill}',
  start: 'Empezar {drill}',
  shortRun: 'ronda corta',

  // ── Beside "Today", and on the day's close ──
  benchDays: ordinal({ other: 'Día {n} de práctica' }),

  // ── The Ear Report, where it is offered ──
  earReport: 'Informe del oído',
  reportLine:
    'Qué sonidos confunde tu oído y cómo ha cambiado cada facultad.',

  // ── The kind of run, under the drill's name ──
  mode: select({
    practice: 'ronda de práctica',
    rated: 'ronda con índice',
    short: 'ronda corta de hoy',
    sealed: 'calibración sellada',
  }),

  // ── The row under the answers ──
  playsOnce: select({
    rated: 'Con índice, suena una sola vez.',
    sealed: 'Al calibrar, suena una sola vez.',
  }),
  replaysAfter: 'Podrás repetir tras responder.',

  // ── Compare, after a miss ──
  compare: 'Comparar: {answer} y, después, tu respuesta: {pick}',
  compareHint: '«Comparar» reproduce los dos, uno tras otro.',

  // ── Closing a run before its end ──
  endRunAsk: '¿Terminar la ronda?',
  endRun: 'Terminar la ronda',
  keepGoing: 'No, seguir',
'''+IN+'''\
  nothingKept:
    'De esta ronda no se guarda nada, y «Hoy» se queda como estaba.',

  // ── The sound taken away in the middle of a run ──
  soundStopped: 'El sonido se ha parado',
  stopCause: select({
    headphones: 'Auriculares desconectados',
    route: 'El sonido ha pasado a otra salida',
    away: 'Mercury Pitch ha pasado a segundo plano',
    interrupted: 'Otro sonido ha ocupado su lugar',
  }),
  runPaused: 'la ronda está en pausa',
  waiting: select({
    pair: 'Te espero. Este par suena otra vez desde el principio.',
    one: 'Te espero. Esta suena otra vez desde el principio.',
    kept: 'Te espero. No se ha perdido nada.',
  }),
  answersKept: 'Tus respuestas hasta ahora se conservan.',
  onSpeaker:
    '«Reanudar» usa el altavoz del teléfono; con auriculares, la lectura es más fiel.',

  // ── A calibration, before it starts ──
  calibrationSub: 'Sellada. La única lectura que marca el cristal.',
  quietSpot: select({
    pair: 'Busca un sitio silencioso. Cada par suena una vez.',
    question: 'Busca un sitio silencioso. Cada pregunta suena una vez.',
  }),
  staircasesHead: 'Tres escaleras, mezcladas',
  staircasesLine: 'Unas 50 preguntas, cerca de tres minutos',
  onceHead: 'Primero, sin ayudas ni repeticiones',
  onceLine: select({
    pair: 'Después de responder, puedes volver a oír el par.',
    question: 'Después de responder, puedes volver a oír la pregunta.',
  }),
  headphonesHead: 'Los auriculares ayudan',
  headphonesLine:
    'El altavoz de un teléfono emborrona las diferencias más finas.',
  marksHead: 'Marca el cristal',
  marksLine: 'Sella el punto en el que estás ahora.',
  marksLineFrom:
    'La práctica estima {estimate}. Esto sella el punto en el que estás ahora.',
  stopHead: 'Puedes parar cuando quieras',
  stopLine: 'No se guarda nada hasta el final. El cristal sigue sin marcar.',
  stopLineAt: 'No se guarda nada hasta el final. El cristal sigue en {index}.',
  // The sheet's title is `Calibración`, so the button need not name it: the
  // whole of it, `Empezar la calibración`, is wider than the button.
  notNow: 'Ahora no',
  beginCalibration: 'Empezar',

  // ── On a plate: what the number means ──
  meaning: select({
    home: 'Con qué seguridad sitúas una nota en su tonalidad.',
    gravity: 'Con qué seguridad sitúas cualquier nota sobre una tonalidad.',
    'the-pull': 'Con qué seguridad sientes adónde quiere ir una nota.',
    cadence: 'Con qué seguridad reconoces de oído una progresión.',
    bassline: 'Con qué seguridad sigues las fundamentales de una canción.',
    leap: 'Con qué seguridad dices la distancia entre dos notas.',
    contour: 'Con qué seguridad oyes hacia dónde se mueve una línea.',
    echo: 'Con qué seguridad recuerdas una frase y la repites.',
    stack: 'Con qué seguridad oyes de qué tipo es un acorde.',
    pulse: 'Con qué limpieza repites un ritmo.',
    chart: 'Con qué limpieza tocas un ritmo escrito.',
    subdivide: 'Con qué seguridad oyes el compás.',
  }),
  indexMeaning: 'Tu oído, en un número que no sabe halagar.',

  // ── A number against the one before ──
  higherIsBetter: 'más alto, mejor',
  firstReadingHere: 'Tu primera lectura aquí',
  compared: select({
    same: 'Igual que la última vez ({reading})',
    finer: 'Más fina que la última vez ({reading})',
    coarser: 'Menos fina que la última vez ({reading})',
    more: 'Más que la última vez ({reading})',
    fewer: 'Menos que la última vez ({reading})',
  }),
  moved: select({
    up: 'Sube {by} desde {before}',
    down: 'Baja {by} desde {before}',
    same: 'Igual que antes, {before}',
  }),
  sealedMoved: select({
    up: 'Sube {by} desde {before}, sellado el {date}',
    down: 'Baja {by} desde {before}, sellado el {date}',
    same: 'Igual que antes, {before}, sellado el {date}',
  }),
  firstMark: 'La primera marca del cristal',
  sealedSmallPrint:
    'La práctica mueve la línea tenue. Esta marca se queda hasta que vuelvas a calibrar.',

  // ── A run, counted: `12 preguntas · 9 acertadas · sin repeticiones` ──
  // An adjective stands after the number, so the form for a million has no
  // `de`.
  named: @@{n} acertada|{n} acertadas|{n} acertadas@@,
  tapped: @@{n} bien tocada|{n} bien tocadas|{n} bien tocadas@@,
  sang: @@{n} bien cantada|{n} bien cantadas|{n} bien cantadas@@,
  tappedBackClean: @@{n} repetida sin fallos|{n} repetidas sin fallos|{n} repetidas sin fallos@@,
  tappedClean: @@{n} tocada sin fallos|{n} tocadas sin fallos|{n} tocadas sin fallos@@,
  questions: @@{n} pregunta|{n} de preguntas|{n} preguntas@@,
  turns: @@{n} cambio|{n} de cambios|{n} cambios@@,
  noReplays: 'sin repeticiones',
  replays: @@{n} repetición|{n} de repeticiones|{n} repeticiones@@,
  trackNoReading: 'sin lectura',

  // ── Where it slipped ──
  missedOnce: '1 fallo, en {level}',
  missesAbove: @@{n} fallo, ninguno por encima de {level}|{n} de fallos, ninguno por encima de {level}|{n} fallos, ninguno por encima de {level}@@,
  missesBelow: @@{n} fallo, ninguno por debajo de {level}|{n} de fallos, ninguno por debajo de {level}|{n} fallos, ninguno por debajo de {level}@@,
'''+TIMES+'''
  // ── Merc, beside a plate ──
  nothingToRead: 'Aún no hay nada que leer. Empieza otra vez cuando quieras.',
  read: select({
    first: '{reading}. Una primera lectura.',
    steady: '{reading}. Se mantiene.',
    finer: '{reading}. Más fina que la última vez.',
    more: '{reading}. Más que la última vez.',
    worse:
      '{reading}. Una ronda depende del día; lo que cuenta es la tendencia.',
  }),
  nothingKeptYet: 'No se ha guardado nada. Empieza otra vez cuando quieras.',
  rated: select({
    up: '{rating}, sube {by}.',
    down: '{rating}, baja {by}. Los índices suben y bajan.',
    same: '{rating}, se mantiene.',
  }),
  glassMarked: 'El cristal está marcado: {index}.',

  // ── A practice on one slip ──
  practise: 'Practicar {expected} frente a {answered}',
  onlyThese: 'Esta vez solo {first} y {second}. Di cuál es.',
  tally: @@{right} de {n}.|{right} de {n}.|{right} de {n}.@@,
  tallyClean: @@{right} de {n}. Sin fallos.|{right} de {n}. Sin fallos.|{right} de {n}. Sin fallos.@@,
  untouched: 'No cuenta para el índice: el de {drill} sigue en {rating}',
  untouchedSet:
    'No cuenta para el índice: el de {drill} en este conjunto sigue en {rating}',
  untouchedVoice: 'No cuenta para el índice: el de la voz sigue en {rating}',
  untouchedVoiceSet:
    'No cuenta para el índice: el de la voz en este conjunto sigue en {rating}',
''')

W(f'{R}/src/features/ear-lab/merc/station-sheet.messages.es.ts',"A station's sheet",[
 'A drill says what it asks with an imperative (`Di el grado`) or a question',
 'without its marks (`Qué sonido es más agudo`), as on the bench.'],
 'StationSheetMessages','station-sheet','i18n:ear-station-sheet','''\
  // ── What a station measures, under its name ──
  measures: select({
    resolution: 'La diferencia más pequeña que aún distingue tu oído.',
    function: 'Dónde está una nota en su tonalidad y adónde quiere ir.',
    shape: 'La distancia y la dirección entre las notas.',
    colour: 'Cómo suenan los acordes, solos y seguidos, y qué hace una mezcla.',
    time: 'Dónde cae cada tiempo y con qué regularidad.',
    wild: 'El mismo oído, en las canciones que cantas.',
  }),

  // ── Merc's line ──
  line: select({
    resolution:
      'Por un pelo es la regla más fina del banco de trabajo. Empieza por ahí.',
    function: 'Casa te sirve en canciones de verdad. Empieza por ahí.',
    shape: 'Salto pregunta la distancia. Contorno, solo la dirección.',
    colour:
      'En Acordes suena uno; en Cadencia, varios seguidos. La mesa usa una de las canciones de ejemplo.',
    time: 'En Cuadrícula solo escuchas. Las demás piden tus toques.',
    wild: 'Las canciones de ejemplo, leídas por las notas en las que cae tu voz.',
  }),

  // ── Tap, or sing or play ──
  answerBy: 'Cómo responder',
  takeVoice: select({
    one: 'En {drills} puedes usar tu voz.',
    more: 'En {drills} puedes usar tu voz.',
  }),
  stayTapped: select({
    one: '{drills} se responde en pantalla.',
    more: '{drills} se responden en pantalla.',
  }),

  // ── The rows ──
  instruments: 'Instrumentos',
  task: select({
    hairline: 'Qué sonido es más agudo',
    'beat-hunt': 'En qué par hay batimientos',
    home: 'Di el grado',
    gravity: 'Cualquiera de las doce sobre una tonalidad',
    'the-pull': 'Qué nota tira con más fuerza',
    cadence: 'Di la progresión',
    bassline: 'Repite las fundamentales en orden',
    'the-grid': 'Qué clic va a destiempo',
    drift: 'Si el tempo se mantuvo, subió o bajó',
    pulse: 'Repite el ritmo',
    chart: 'Toca a primera vista un compás escrito',
    subdivide: 'Di qué compás es',
    leap: 'Di el intervalo',
    contour: 'Si sube, baja o sigue igual',
    echo: 'Repite la frase',
    span: 'Cuántas notas recuerdas',
    stack: 'Di de qué tipo es el acorde',
    'desk-colour': 'La mesa de mezclas, con tus canciones',
  }),
  sungTask: select({
    echo: 'Repite la frase cantando',
    home: 'Canta el grado',
  }),
  // `{task}` opens with a capital, so it stands in a sentence of its own.
  rowStarts: 'Empezar {drill}. {task}. {reading}.',
  rowStartsSung: 'Empezar {drill}, cantando. {task}. {reading}.',
  rowSays: select({
    rating: 'Índice {reading}',
    ratingSettling: 'Índice {reading}, en ajuste',
    readingSettling: '{reading}, en ajuste',
  }),

  // ── The Field Book, on Wild's sheet ──
  noSongs: 'Aún no hay canciones.',
  openKaraoke: 'Abrir la sala de Karaoke',
  yourSongs: 'Tus canciones',
''')

W(f'{R}/src/features/ear-lab/merc/day-done.messages.es.ts',"The Ear Lab's day, done",[
 'An orb on the path is a `luz`, which is lit (`encendida`).'],
 'DayDoneMessages','day-done','i18n:ear-day-done','''\
  // ── The head ──
  headline: 'Las tres, hechas.',
  merc: 'Tres lecturas más. ¿Mañana a la misma hora?',
  close: 'Cerrar y volver a la sala Ear Lab',

  // ── What each drill moved, a row for each ──
  moves: 'Qué ha cambiado hoy',
  firstReading: '· primera lectura',
  moveKind: select({
    practice: 'práctica',
    provisional: 'provisional',
    rating: 'índice',
    'rating, settling': 'índice, en ajuste',
  }),
  moved: '{before}, ahora {after}',
  done: 'hecha',

  // ── The orb the day lit ──
  orbLit: select({
    '1': 'Primera luz encendida: {orb}.',
    '2': 'Segunda luz encendida: {orb}.',
    '3': 'Tercera luz encendida: {orb}.',
    '4': 'Cuarta luz encendida: {orb}.',
    '5': 'Quinta luz encendida: {orb}.',
    '6': 'Sexta luz encendida: {orb}.',
    '7': 'Séptima luz encendida: {orb}.',
    '8': 'Octava luz encendida: {orb}.',
    '9': 'Novena luz encendida: {orb}.',
    '10': 'Décima luz encendida: {orb}.',
    '11': 'Undécima luz encendida: {orb}.',
  }),
  orbLitMany: 'Luz {place} encendida: {orb}.',

  // ── The morning reminder, on a phone ──
  remind: 'Recuérdamelo mañana a las 8:30',
  reminderTitle: 'Merc',
  reminder: 'Las tres de hoy te esperan en la sala Ear Lab.',
  refused:
    'Las notificaciones de Mercury Pitch están desactivadas en Ajustes.',
  unavailable: 'Este teléfono no puede mostrar recordatorios de Mercury Pitch.',
  failed:
    'No se han podido programar los recordatorios. Vuelve a intentarlo.',
''',same=('reminderTitle',))

W(f'{R}/src/lib/ear/path.messages.es.ts','The Ear Path',[
 'An orb is a `luz`. The Column is the glass the seals are marked on, so it is',
 '`el cristal`, as everywhere else. Regulation, the day\'s three short runs, is',
 '`puesta a punto`.'],
 'EarPathMessages','path','i18n:ear-path','''\
  // ── The card, on the bench and on the day's close ──
  title: 'El camino del oído',
  count: @@{lit} de {n} encendida|{lit} de {n} encendidas|{lit} de {n} encendidas@@,
  next: 'Lo siguiente en el camino: {orb}.',
  allLit: 'Todas las luces del camino están encendidas.',

  // ── The milestones: a name, and what lights the orb ──
  firstReading: 'Primera lectura',
  firstReadingNote: 'Con cualquier prueba, en cualquier ronda.',
  firstSeal: 'Primer sello',
  firstSealNote: 'Una ronda de calibración marca el cristal.',
  sealed: select({
    resolution: 'Resolución sellada',
    function: 'Función sellada',
    shape: 'Forma sellada',
    colour: 'Color sellado',
    time: 'Ritmo sellado',
  }),
  sealedNote: select({
    resolution: 'Un sello con una lectura de Resolución.',
    function: 'Un sello con una lectura de Función.',
    shape: 'Un sello con una lectura de Forma.',
    colour: 'Un sello con una lectura de Color.',
    time: 'Un sello con una lectura de Ritmo.',
  }),
  firstRhythm: 'Primera toma de ritmo',
  firstRhythmNote: 'Pulso, Partitura, Subdivisión, Deriva o Cuadrícula.',
  firstWild: 'Primera página del cuaderno de campo',
  firstWildNote: 'Una prueba con una de las canciones de ejemplo.',
  firstDesk: 'Primera lectura en la mesa',
  firstDeskNote: 'Color, Peso o Crítica, en la mesa.',
  regulation: 'Treinta días de puesta a punto',
  regulationNote: 'Las tres pruebas del día, hechas en treinta días.',
''')

W(f'{R}/src/lib/ear/ear-lab.cloud.messages.es.ts',"The Ear Lab with songs of one's own",[
 'The same lines as in station-sheet.messages.es.ts and path.messages.es.ts,',
 'for a singer who can bring a song.'],
 'EarLabCloudMessages','ear-lab.cloud','i18n:ear-lab-cloud','''\
  // ── Merc's line on a station's sheet ──
  colorLine:
    'En Acordes suena uno; en Cadencia, varios seguidos. La mesa pide una canción tuya.',
  wildLine: 'Tus propias canciones, leídas por las notas en las que cae tu voz.',

  // ── The Field Book with no song yet ──
  noSongs:
    'Aún no hay canciones. Importa una en la sala de Karaoke y su página aparecerá aquí.',

  // ── The Ear Path ──
  firstWildNote: 'Una prueba con una de tus propias canciones.',
''')
