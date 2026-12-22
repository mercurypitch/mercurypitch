"""ear-6.py <worktree>: the Spanish of the Function drills and the Field Book."""
import sys
sys.path.insert(0,'/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc=__import__('write-catalog'); W=wc.write_catalog
R=sys.argv[1]; E=f'{R}/src/features/ear-lab'
N={2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',8:'ocho',9:'nueve',10:'diez',11:'once'}

W(f'{E}/field-book.messages.es.ts',"The Field Book's page",[
 'What a song holds: `notas largas` (landings), `frases` and `cambios de',
 'fundamental` (root motions).'],
 'FieldBookMessages','field-book','i18n:ear-field-book','''\
  // ── The page's head ──
  name: 'El cuaderno de campo',
  underTitle: 'el cuaderno de campo',
  key: 'Tonalidad',
  keyReading: 'leyendo',

  // ── What Merc says of the song ──
  noSong:
    'No hay ninguna canción abierta. Elige una en el cuaderno de campo, desde el banco de trabajo.',
  opening: 'Abriendo la canción…',
  reading: 'Leyendo la canción: {step} · {pct}\\u00a0%',
  found: '{key}: {landings}, {phrases} y {rootMotions}.',
  read: 'Leída.',

  // ── The three drills' tiles ──
  // The third says `cambios` alone: it has no room for `de fundamental`, which
  // the timeline over it has (merc/lit/lit-field-book.messages.es.ts).
  landingsTile: @@{n} nota larga · {rating}|{n} de notas largas · {rating}|{n} notas largas · {rating}@@,
  phrasesTile: @@{n} frase · {rating}|{n} de frases · {rating}|{n} frases · {rating}@@,
  rootMotionsTile: @@{n} cambio · {rating}|{n} de cambios · {rating}|{n} cambios · {rating}@@,
  noneTile: 'sin resultados · {rating}',
  unreadTile: 'cuando se lea la canción',
  rated: 'índice {rating}',
  unrated: 'sin índice',
''')

W(f'{E}/gravity-drill.messages.es.ts',"Gravity's own words",[
 'The question is about a note, so its counts are feminine (`las doce`).'],
 'GravityDrillMessages','gravity-drill','i18n:ear-gravity-drill','''\
  // ── On its "?" sheet ──
  measures: '{faculty} · escala cromática',
  description:
    'Una cadencia fija la tonalidad y suena una nota (cualquiera de las doce, no solo las de la escala). Di cuál es: las siete de la escala, por su número; las demás, por hacia dónde tiran (♭2, ♭3, ♯4, ♭6, ♭7). Las respuestas en pantalla cuentan para el índice de Gravedad, y al azar se acierta una de cada doce; las cantadas o tocadas llevan un índice aparte y nunca cambian la dificultad de las preguntas.',

  // ── Before a run ──
  prompt: 'Una cadencia y después una nota (cualquiera de las doce). ¿Cuál?',
  promptOf: 'Una cadencia y después una nota ({list}). ¿Cuál?',

  // ── The answer is due ──
  question: '¿Cuál de las doce era?',
  questionOf: select({
'''+''.join("    '%d': '¿Cuál de las %s era?',\n"%(n,w) for n,w in N.items())+'''\
  }),
  questionOfMany: @@¿Cuál de las {n} era?|¿Cuál de las {n} era?|¿Cuál de las {n} era?@@,
''')

W(f'{E}/home-drill.messages.es.ts',"Home's words, and what Gravity shares of them",[
 'In Spanish a degree is its number alone, so it takes the article of a',
 'number: `Era el 4.`'],
 'HomeDrillMessages','home-drill','i18n:ear-home-drill','''\
  // ── Home, on its "?" sheet ──
  measures: '{faculty} · grado',
  description:
    'Una cadencia corta le dice a tu oído dónde está casa. Después suena una nota. Di qué grado de la escala es. Este es el oído que sirve en la música de verdad: no «una sexta mayor», sino «esa nota es el 6, y quiere caer al 5».',

  // ── Before a run ──
  prompt: 'Una cadencia fija la tonalidad y después suena una nota. Di su grado.',
  singNote:
    'Con el micrófono respondes solo de oído (no hay botones que acertar por suerte), y se mide a qué distancia queda cada nota. La octava no importa: canta o toca el grado donde te resulte cómodo.',
  micWaiting: 'Esperando el micrófono…',
  useTap: 'Responder en pantalla',

  // ── The answer is due, said over the stage ──
  question: '¿Qué grado era?',
  sing: 'Canta o toca el grado que has oído…',
  unclear: 'No lo he oído bien. Otra vez, más fuerte y más firme.',
  listening: 'Esperando tu nota',
  mic: select({
    key: 'La tonalidad',
    note: 'La nota',
    answer: 'Escuchando',
    verdict: 'Siguiente',
  }),

  // ── The verdict ──
  rightInTune: 'Sí. El {degree}, justo en la nota.',
  rightOff: select({
    sharp: 'Sí. El {degree}, {cents}\\u00a0¢ por encima.',
    flat: 'Sí. El {degree}, {cents}\\u00a0¢ por debajo.',
  }),
  wrong: 'Era el {degree}. Escucha cómo vuelve a casa.',
  skipped:
    'No se ha oído bien. Era el {degree}. Esta pregunta no cuenta, y tu índice no cambia.',

  // ── The room's header: `ronda con índice · cantando` ──
  answersBy: select({ mic: 'cantando', tap: 'en pantalla' }),

  // ── The plate after a run ──
  voiceRating: 'Índice de la voz',
  voiceRatingSet: 'Índice de la voz en este conjunto',
  markRight: 'Grado {degree}',
  markSkipped: 'Grado {degree} (sin contar)',
  markMissed: 'Grado {degree} (tu respuesta: {pick})',
  skippedCount: @@{n} sin contar (no se oyó bien)|{n} sin contar (no se oyeron bien)|{n} sin contar (no se oyeron bien)@@,
  voiceOff:
    'Cuando aciertas, tu voz suele quedarse a {cents}\\u00a0¢ de la nota',
  earWithVoice: 'Tu oído y tu voz avanzan a la vez.',
  earLeads:
    'Tu oído (en pantalla, {ear}) va por delante de tu voz (cantando, {voice}). El oído ya está; ahora, a practicar con la voz.',
  voiceLeads:
    'Tu voz (cantando, {voice}) va por delante de tu oído (en pantalla, {ear}). Es poco común, y merece más rondas en pantalla.',
''')

W(f'{E}/merc/lit/lit-beam.messages.es.ts',"The beam's words",[
 'The beam is a `balanza` with two `platillos`, and a note that leans `tira`.'],
 'LitBeamMessages','lit-beam','i18n:ear-lit-beam','''\
  level: 'Una balanza de dos platillos, nivelada',
  sounding: select({
    first: 'Una balanza de dos platillos; suena la primera nota',
    second: 'Una balanza de dos platillos; suena la segunda nota',
  }),
  tipped: select({
    first: 'Una balanza inclinada hacia la primera nota: {leaning}; {other}',
    second: 'Una balanza inclinada hacia la segunda nota: {leaning}; {other}',
  }),
  tippedAlone: select({
    first: 'Una balanza inclinada hacia la primera nota: {leaning}',
    second: 'Una balanza inclinada hacia la segunda nota: {leaning}',
  }),
  pan: select({ first: 'Primera', second: 'Segunda' }),
''')

W(f'{E}/merc/lit/lit-field-book.messages.es.ts',"The song's timeline",[],
 'LitFieldBookMessages','lit-field-book','i18n:ear-lit-field-book','''\
  // ── The heading ──
  reading: 'Leyendo: {step}',
  read: 'Leída: {key}',
  notRead: 'Aún sin leer',
  withLength: '{heading} · {length}',

  // ── The rows ──
  row: select({
    home: 'Notas largas',
    echo: 'Frases',
    bassline: 'Cambios de fundamental',
  }),
  noRootMotions: 'ninguno en esta canción',

  // ── The drawing, to a screen reader ──
  nameReading: 'La línea de tiempo de la canción: leyendo, {pct}\\u00a0%',
  nameNotRead: 'La línea de tiempo de la canción, aún sin leer',
  nameRead:
    'La línea de tiempo de la canción: {key}; {landings}, {phrases} y {rootMotions}',

  // ── The same without the step, or without the key ──
  readingSong: 'Leyendo: la canción',
  readSong: 'Leída: la canción',
  nameReadSong:
    'La línea de tiempo de la canción: leída; {landings}, {phrases} y {rootMotions}',
''')

W(f'{E}/merc/lit/lit-probe.messages.es.ts',"The glass orb's words",[],
 'LitProbeMessages','lit-probe','i18n:ear-lit-probe','''\
  atRest: 'Una esfera de cristal sobre la escala',
  cadence: 'Una esfera de cristal, acorde {chord} de 4 de la cadencia',
  ringing: 'Una esfera de cristal; suena la nota',
  told: 'Una esfera de cristal sobre la escala: {degree}',
  home: 'casa',
''')

W(f'{E}/mic-refused.messages.es.ts',"Home's and Gravity's line about a refused microphone",[],
 'EarMicRefusedMessages','mic-refused','i18n:ear-mic-refused','''\
  refused:
    'El micrófono está desactivado para Mercury Pitch, así que no ha empezado nada. Actívalo en Ajustes y toca «Empezar» otra vez, o responde en pantalla.',
''')

W(f'{E}/phrase-answer.messages.es.ts','Giving a phrase back',[],
 'PhraseAnswerMessages','phrase-answer','i18n:ear-phrase-answer','''\
  // ── The answer is due ──
  sing: 'Cántala o tócala a tu ritmo, y luego respira.',
  tap: 'Repítela en la escalera, nota a nota.',
  ladder: @@Repite {n} nota|Repite {n} de notas|Repite las {n} notas@@,

  // ── The big microphone, to a screen reader ──
  waiting: 'Repítela con la voz o con un instrumento',
  waitingNote: 'el micrófono se activa tras la frase',
  close: 'Hecho',
  closeNote: 'o guarda silencio y se cerrará',
  judged: 'Evaluada',
  judgedNote: 'la cadena muestra cada nota',

  // ── What the microphone heard ──
  nothingHeard: 'nada que el micrófono pudiera oír',

  // ── The microphone was refused ──
  micRefused:
    'No se ha podido abrir ningún micrófono. En esta ronda se responde en pantalla.',
''')

W(f'{E}/pull-drill.messages.es.ts',"The Pull's words",[
 'A degree is its number alone here, and a sentence that says what it does',
 'follows a colon: `la primera: 7 tira hacia 8`.'],
 'PullDrillMessages','pull-drill','i18n:ear-pull-drill','''\
  // ── On its "?" sheet ──
  measures: '{faculty} · tendencia',
  description:
    'Una cadencia fija la tonalidad y suenan dos grados, uno tras otro. ¿Cuál quiere moverse? La sensible es la que más tira, hacia casa; el 4 tira hacia el 3; el 6 y el 2 tiran menos; el 1, el 3 y el 5 reposan. Tras un fallo, la nota que tira suena otra vez y resuelve, para que oigas la atracción.',

  // ── Before a run ──
  prompt: 'Dos grados sobre la tonalidad. ¿Cuál tira con más fuerza?',

  // ── The answer is due ──
  question: '¿Qué nota tira con más fuerza: la primera o la segunda?',

  // ── The two answers ──
  alone: select({ first: 'La primera', second: 'La segunda' }),
  inLine: select({ first: 'la primera', second: 'la segunda' }),
  aloneLeaning: select({
    first: 'La primera: {leaning}',
    second: 'La segunda: {leaning}',
  }),
  inLineLeaning: select({
    first: 'la primera: {leaning}',
    second: 'la segunda: {leaning}',
  }),
''')

W(f'{E}/song-reading.messages.es.ts','A song being read for the Ear Lab',[
 'A landing is a `nota larga`, a root motion a `cambio de fundamental`.'],
 'SongReadingMessages','song-reading','i18n:ear-song-reading','''\
  // ── What the reading is doing now ──
  step: select({
    vocal: 'abriendo la voz',
    instrumental: 'abriendo la instrumental',
    bass: 'abriendo el bajo',
    stems: 'abriendo las pistas',
    notes: 'escuchando la voz',
    chords: 'leyendo los acordes',
  }),

  // ── What it found, counted ──
  landings: @@{n} nota larga|{n} de notas largas|{n} notas largas@@,
  phrases: @@{n} frase|{n} de frases|{n} frases@@,
  rootMotions: @@{n} cambio de fundamental|{n} de cambios de fundamental|{n} cambios de fundamental@@,

  // ── Why it could not be read ──
  noStems: 'Esta canción aún no tiene separadas la voz y la instrumental.',
  unreadable: 'No se ha podido leer la canción.',

  // ── The song ──
  unnamed: 'Canción {id}',
''')

W(f'{E}/wild-drills.messages.es.ts','Home, Echo and Bassline in the Wild',[
 'The Column is the glass the seals are marked on: `el cristal`.'],
 'WildDrillsMessages','wild-drills','i18n:ear-wild-drills','''\
  measures: '{faculty} · {key}',

  // ── Home in the Wild ──
  homeDescription:
    'La tonalidad de la propia canción, leída en su voz. Un acorde la fija y la canción suena hasta una nota que la voz mantiene: di en qué grado cae, del uno al siete. Tras un fallo, vuelve a sonar el final del fragmento. Lleva un índice aparte, el del cuaderno de campo, y nunca mueve la marca del cristal.',
  homePrompt: '¿En qué grado cae la voz?',
  homeAnswer: '¿Qué grado de la tonalidad de la canción era?',

  // ── Echo in the Wild ──
  echoDescription:
    'Un acorde fija la tonalidad de la canción y después suena una frase de la propia voz: de tres a seis notas halladas en la lectura. Repítela en la escalera, en orden; 1′ cuenta como 1, porque los grados de la canción se nombran dentro de la octava. Tras un fallo, la frase vuelve a sonar. Lleva un índice aparte, el del cuaderno de campo, y nunca mueve la marca del cristal.',
  echoPrompt: 'Una frase de la voz de la canción. Repítela en orden.',
  echoSingNote:
    'Cuando la frase haya sonado, cántala o tócala a tu ritmo: la tira muestra cada nota que oye el micrófono, y la respuesta se cierra sola tras un momento de silencio, o con «Hecho». Las rondas cantadas llevan un índice aparte.',

  // ── Bassline in the Wild ──
  basslineDescription:
    'Un acorde fija la tonalidad de la canción y después suenan dos de sus acordes (con el bajo, si la canción tiene las pistas separadas). La primera fundamental se te da; di a qué grado se ha movido. Tras un fallo, los dos vuelven a sonar. Lleva un índice aparte, el del cuaderno de campo, y nunca mueve la marca del cristal.',
  basslinePrompt: 'La fundamental se mueve. ¿A qué grado?',
  basslineAnswer: 'La fundamental se ha movido desde {numeral}. ¿A qué grado?',
''')

W(f'{R}/src/lib/ear/tendency.messages.es.ts',"The Pull's leanings",[
 'The degrees are numbers in Spanish: `7 tira hacia 8`, `3 en reposo`.'],
 'EarTendencyMessages','tendency','i18n:ear-tendency','''\
  leaning: '{degree} tira hacia {home}',
  atRest: '{degree} en reposo',
  pair: '{a} frente a {b}',
  pairShort: '{a} o {b}',
''')

W(f'{R}/src/lib/ear/wild.messages.es.ts',"The Field Book's names",[
 'Each drill keeps its bench name, and the station\'s says where: `en',
 'canciones`.'],
 'EarWildMessages','wild','i18n:ear-wild','''\
  // ── The three drills ──
  homeInTheWild: 'Casa en canciones',
  echoInTheWild: 'Eco en canciones',
  basslineInTheWild: 'Línea de bajo en canciones',

  // ── The key a song was read in ──
  key: select({
    major: '{note} mayor',
    minor: '{note} menor',
  }),

  // ── A move of the root ──
  rootMove: 'de {from} a {to}',
''')
