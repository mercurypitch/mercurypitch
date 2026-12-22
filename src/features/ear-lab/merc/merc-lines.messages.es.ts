// ============================================================
// Merc's lines in the Ear Lab, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A run is a `ronda` and what it counts a `pregunta`, whether the drill calls
// it a round or a question. A rated run is a `ronda con índice`, a staircase
// turn a `cambio de sentido`, and where one answer stood for another it
// `te ha sonado a` the other, which blames nobody.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MercLinesMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:ear-merc-lines.es', {
  // ── Merc over the bench ──
  newHere: '¿Primera vez aquí? Empieza por las tres de hoy.',
  drillsLeft: select({
    '1': 'Queda una: {drill}.',
    '2': 'Quedan dos. ¿Ahora {drill}?',
    '3': 'Hoy, tres cortas. ¿Primero {drill}?',
  }),
  doneForToday: 'Ya está por hoy. Las estaciones siguen abiertas.',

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
    'Qué sonidos confunde tu oído y cómo ha cambiado cada una de sus facultades.',

  // ── The kind of run, under the drill's name ──
  mode: select({
    practice: 'ronda de práctica',
    rated: 'ronda con índice',
    short: 'ronda corta de hoy',
    sealed: 'calibración sellada',
  }),

  // ── The row under the answers ──
  playsOnce: select({
    rated: 'Con índice, suena una vez.',
    sealed: 'Al calibrar, suena una vez.',
  }),
  replaysAfter: 'Para repetir, responde primero.',

  // ── Compare, after a miss ──
  compare: 'Comparar: {answer} y, después, tu respuesta: {pick}',
  compareHint: '«Comparar» reproduce los dos, uno tras otro.',

  // ── Closing a run before its end ──
  endRunAsk: '¿Terminar la ronda?',
  endRun: 'Terminar la ronda',
  keepGoing: 'No, seguir',
  turnsIn: select({
    '1': 'Llevas un cambio de sentido.',
    '2': 'Llevas dos cambios de sentido.',
    '3': 'Llevas tres cambios de sentido.',
    '4': 'Llevas cuatro cambios de sentido.',
    '5': 'Llevas cinco cambios de sentido.',
    '6': 'Llevas seis cambios de sentido.',
    '7': 'Llevas siete cambios de sentido.',
    '8': 'Llevas ocho cambios de sentido.',
  }),
  turnsInMany: plural({
    one: 'Llevas {n} cambio de sentido.',
    many: 'Llevas {n} de cambios de sentido.',
    other: 'Llevas {n} cambios de sentido.',
  }),
  questionsIn: select({
    '1': 'Llevas una pregunta.',
    '2': 'Llevas dos preguntas.',
    '3': 'Llevas tres preguntas.',
    '4': 'Llevas cuatro preguntas.',
    '5': 'Llevas cinco preguntas.',
    '6': 'Llevas seis preguntas.',
    '7': 'Llevas siete preguntas.',
    '8': 'Llevas ocho preguntas.',
    '9': 'Llevas nueve preguntas.',
    '10': 'Llevas diez preguntas.',
    '11': 'Llevas once preguntas.',
    '12': 'Llevas doce preguntas.',
  }),
  questionsInMany: plural({
    one: 'Llevas {n} pregunta.',
    many: 'Llevas {n} de preguntas.',
    other: 'Llevas {n} preguntas.',
  }),
  roundsIn: select({
    '1': 'Llevas una pregunta.',
    '2': 'Llevas dos preguntas.',
    '3': 'Llevas tres preguntas.',
    '4': 'Llevas cuatro preguntas.',
    '5': 'Llevas cinco preguntas.',
    '6': 'Llevas seis preguntas.',
    '7': 'Llevas siete preguntas.',
    '8': 'Llevas ocho preguntas.',
    '9': 'Llevas nueve preguntas.',
    '10': 'Llevas diez preguntas.',
    '11': 'Llevas once preguntas.',
    '12': 'Llevas doce preguntas.',
  }),
  roundsInMany: plural({
    one: 'Llevas {n} pregunta.',
    many: 'Llevas {n} de preguntas.',
    other: 'Llevas {n} preguntas.',
  }),
  callsIn: select({
    '1': 'Llevas un ritmo.',
    '2': 'Llevas dos ritmos.',
    '3': 'Llevas tres ritmos.',
    '4': 'Llevas cuatro ritmos.',
    '5': 'Llevas cinco ritmos.',
    '6': 'Llevas seis ritmos.',
    '7': 'Llevas siete ritmos.',
    '8': 'Llevas ocho ritmos.',
    '9': 'Llevas nueve ritmos.',
    '10': 'Llevas diez ritmos.',
    '11': 'Llevas once ritmos.',
    '12': 'Llevas doce ritmos.',
  }),
  callsInMany: plural({
    one: 'Llevas {n} ritmo.',
    many: 'Llevas {n} de ritmos.',
    other: 'Llevas {n} ritmos.',
  }),
  chartsIn: select({
    '1': 'Llevas una partitura.',
    '2': 'Llevas dos partituras.',
    '3': 'Llevas tres partituras.',
    '4': 'Llevas cuatro partituras.',
    '5': 'Llevas cinco partituras.',
    '6': 'Llevas seis partituras.',
    '7': 'Llevas siete partituras.',
    '8': 'Llevas ocho partituras.',
    '9': 'Llevas nueve partituras.',
    '10': 'Llevas diez partituras.',
    '11': 'Llevas once partituras.',
    '12': 'Llevas doce partituras.',
  }),
  chartsInMany: plural({
    one: 'Llevas {n} partitura.',
    many: 'Llevas {n} de partituras.',
    other: 'Llevas {n} partituras.',
  }),
  nothingKept: 'De esta ronda no se guarda nada, y «Hoy» se queda como estaba.',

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
    one: 'Te espero. Esta pregunta suena otra vez desde el principio.',
    kept: 'Te espero. No se ha perdido nada.',
  }),
  answersKept: 'Tus respuestas hasta ahora se conservan.',
  onSpeaker:
    '«Reanudar» usa el altavoz; con auriculares, la lectura es más fiel.',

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
  headphonesLine: 'Un altavoz pequeño emborrona las diferencias más finas.',
  marksHead: 'La calibración marca el cristal',
  marksLine: 'Esto sella el punto en el que estás ahora.',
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
    contour: 'Con qué seguridad oyes hacia dónde va una melodía.',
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
  named: plural({
    one: '{n} acertada',
    many: '{n} acertadas',
    other: '{n} acertadas',
  }),
  tapped: plural({
    one: '{n} bien tocada',
    many: '{n} bien tocadas',
    other: '{n} bien tocadas',
  }),
  sang: plural({
    one: '{n} bien cantada',
    many: '{n} bien cantadas',
    other: '{n} bien cantadas',
  }),
  tappedBackClean: plural({
    one: '{n} tocada sin fallos',
    many: '{n} tocadas sin fallos',
    other: '{n} tocadas sin fallos',
  }),
  tappedClean: plural({
    one: '{n} tocada sin fallos',
    many: '{n} tocadas sin fallos',
    other: '{n} tocadas sin fallos',
  }),
  questions: plural({
    one: '{n} pregunta',
    many: '{n} de preguntas',
    other: '{n} preguntas',
  }),
  turns: plural({
    one: '{n} cambio',
    many: '{n} de cambios',
    other: '{n} cambios',
  }),
  noReplays: 'sin repeticiones',
  replays: plural({
    one: '{n} repetición',
    many: '{n} de repeticiones',
    other: '{n} repeticiones',
  }),
  trackNoReading: 'sin lectura',

  // ── Where it slipped ──
  missedOnce: '1 sin acertar, en {level}',
  missesAbove: plural({
    one: '{n} sin acertar, ninguna por encima de {level}',
    many: '{n} sin acertar, ninguna por encima de {level}',
    other: '{n} sin acertar, ninguna por encima de {level}',
  }),
  missesBelow: plural({
    one: '{n} sin acertar, ninguna por debajo de {level}',
    many: '{n} sin acertar, ninguna por debajo de {level}',
    other: '{n} sin acertar, ninguna por debajo de {level}',
  }),
  times: select({
    '1': 'una vez',
    '2': 'dos veces',
    '3': 'tres veces',
    '4': 'cuatro veces',
    '5': 'cinco veces',
    '6': 'seis veces',
    '7': 'siete veces',
    '8': 'ocho veces',
    '9': 'nueve veces',
    '10': 'diez veces',
    '11': 'once veces',
    '12': 'doce veces',
  }),
  timesMany: plural({
    one: '{n} vez',
    many: '{n} de veces',
    other: '{n} veces',
  }),
  slipped: select({
    '1': '«{expected}» te ha sonado a {answered} una vez.',
    '2': '«{expected}» te ha sonado a {answered} dos veces.',
    '3': '«{expected}» te ha sonado a {answered} tres veces.',
    '4': '«{expected}» te ha sonado a {answered} cuatro veces.',
    '5': '«{expected}» te ha sonado a {answered} cinco veces.',
    '6': '«{expected}» te ha sonado a {answered} seis veces.',
    '7': '«{expected}» te ha sonado a {answered} siete veces.',
    '8': '«{expected}» te ha sonado a {answered} ocho veces.',
    '9': '«{expected}» te ha sonado a {answered} nueve veces.',
    '10': '«{expected}» te ha sonado a {answered} diez veces.',
    '11': '«{expected}» te ha sonado a {answered} once veces.',
    '12': '«{expected}» te ha sonado a {answered} doce veces.',
  }),
  slippedMany: plural({
    one: '«{expected}» te ha sonado a {answered} {n} vez.',
    many: '«{expected}» te ha sonado a {answered} {n} de veces.',
    other: '«{expected}» te ha sonado a {answered} {n} veces.',
  }),

  // ── Merc, beside a plate ──
  nothingToRead: 'Aún no hay lectura. Empieza otra vez cuando quieras.',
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
  onlyThese: 'Esta vez solo {first} frente a {second}. Di cuál es.',
  tally: plural({
    one: '{right} de {n}.',
    many: '{right} de {n}.',
    other: '{right} de {n}.',
  }),
  tallyClean: plural({
    one: '{right} de {n}. Sin fallos.',
    many: '{right} de {n}. Sin fallos.',
    other: '{right} de {n}. Sin fallos.',
  }),
  untouched: 'No cuenta para el índice: el de {drill} sigue en {rating}',
  untouchedSet:
    'No cuenta para el índice: el de {drill} en este conjunto sigue en {rating}',
  untouchedVoice: 'No cuenta para el índice: el de la voz sigue en {rating}',
  untouchedVoiceSet:
    'No cuenta para el índice: el de la voz en este conjunto sigue en {rating}',
} satisfies Translation<MercLinesMessages>)
