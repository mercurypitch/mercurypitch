"""ear-7.py: the Spanish of the Resolution and Shape drills (Ear Lab, part 7).
Run in the es-9 worktree's root once the move is on its base: it writes whole files."""
import sys
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
from importlib import import_module
write_catalog = import_module('write-catalog').write_catalog
E = 'src/features/ear-lab/'

write_catalog(E + 'beat-hunt-drill.messages.es.ts', 'Beat Hunt', [
    '',
    "A pair `tiene batimientos`: `batir`, said of two tones, is a tuner's word.",
], 'BeatHuntDrillMessages', 'beat-hunt-drill', 'i18n:ear-beat-hunt-drill', """  // ── On its "?" sheet ──
  measures: '{faculty} · batimientos',
  description:
    'Dos pares de sonidos. Uno está afinado; en el otro, un sonido se desvía unos cents y aparecen batimientos: el volumen crece y mengua despacio, porque las dos ondas se juntan y se separan. Encuentra ese par. La desafinación se reduce hasta el batimiento más lento que tu oído aún capta. Ese número, en cents, es tu lectura.',

  // ── Before the first question ──
  prompt: 'Dos pares de sonidos. ¿Cuál tenía batimientos?',

  // ── The answer is due ──
  question: '¿Qué par tenía batimientos, el primero o el segundo?',
  padsName: '¿Qué par tenía batimientos?',
  pad: select({ first: 'El primero', second: 'El segundo' }),

  // ── The staircase's level ──
  caption: 'Desafinación',

  // ── The verdict, said over the stage ──
  right: select({
    first: 'Sí. Era el primer par: {rate} con {detune} de diferencia.',
    second: 'Sí. Era el segundo par: {rate} con {detune} de diferencia.',
  }),
  wrong: select({
    first:
      'Era el primer par: {rate} con {detune} de diferencia. La desafinación aumenta.',
    second:
      'Era el segundo par: {rate} con {detune} de diferencia. La desafinación aumenta.',
  }),
""")

write_catalog(E + 'beat-rate.messages.es.ts', 'How fast two tones beat', [], 'BeatRateMessages', 'beat-rate', 'i18n:ear-beat-rate', """  second: @@{n} batimiento por segundo|{n} de batimientos por segundo|{n} batimientos por segundo@@,
  every: 'un batimiento cada {seconds}\\u00a0s',
  none: 'sin batimientos',
""")

write_catalog(E + 'hairline-drill.messages.es.ts', 'Hairline', [], 'HairlineDrillMessages', 'hairline-drill', 'i18n:ear-hairline-drill', """  // ── On its "?" sheet ──
  measures: '{faculty} · cents',
  description:
    'Dos sonidos: elige el más agudo. La diferencia se reduce hasta la más pequeña que tu oído aún distingue. Ese número, en cents, es tu lectura. Baja a medida que mejoras, y siempre puede bajar un poco más.',

  // ── Before the first question ──
  prompt: 'Dos sonidos. ¿Cuál era más agudo?',

  // ── The answer is due ──
  question: '¿Qué sonido era más agudo, el primero o el segundo?',
  padsName: '¿Qué sonido era más agudo?',
  pad: select({ first: 'El primero', second: 'El segundo' }),

  // ── The staircase's level ──
  caption: 'Diferencia',

  // ── The verdict, said over the stage ──
  right: select({
    first: 'Sí. El primero era {gap} más agudo.',
    second: 'Sí. El segundo era {gap} más agudo.',
  }),
  wrong: select({
    first: 'El primero era {gap} más agudo. La diferencia aumenta.',
    second: 'El segundo era {gap} más agudo. La diferencia aumenta.',
  }),
""", same=('measures',))

IV = [('m2', 'segunda menor', '2.ª menor', 'una'), ('M2', 'segunda mayor', '2.ª mayor', 'una'),
      ('m3', 'tercera menor', '3.ª menor', 'una'), ('M3', 'tercera mayor', '3.ª mayor', 'una'),
      ('P4', 'cuarta', '4.ª justa', 'una'), ('TT', 'tritono', 'tritono', 'un'),
      ('P5', 'quinta', '5.ª justa', 'una'), ('m6', 'sexta menor', '6.ª menor', 'una'),
      ('M6', 'sexta mayor', '6.ª mayor', 'una'), ('m7', 'séptima menor', '7.ª menor', 'una'),
      ('M7', 'séptima mayor', '7.ª mayor', 'una'), ('P8', 'octava', 'octava', 'una')]
def sel(f):
    return '\n'.join("    'leap:%s': '%s'," % (k, f(w, p, a)) for k, w, p, a in IV)
NUM = ['Un', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez', 'Once']
def apart(way):
    return '\n'.join("    '%d': '%s semitono%s %s que tu respuesta.'," % (i + 1, w, '' if i == 0 else 's', way) for i, w in enumerate(NUM))
write_catalog(E + 'leap-drill.messages.es.ts', 'Leap, the drill', [
    '',
    'An interval inside a sentence takes its article: `Era una 5.ª justa`,',
    '`te ha sonado a un tritono`.',
], 'LeapDrillMessages', 'leap-drill', 'i18n:ear-leap-drill', """  // ── On its "?" sheet ──
  measures: '{faculty} · intervalo',
  description:
    'Dos notas, una distancia. Di qué intervalo es. Es una prueba de vocabulario, que acompaña a Casa: Casa entrena el oído que sirve en la música de verdad, y Salto pone nombre a las distancias.',

  // ── Before a run ──
  prompt: 'Dos notas. Di qué distancia hay entre ellas.',

  // ── The answer is due ──
  question: '¿Qué intervalo era?',

  // ── An interval in a sentence ──
  inLine: select({
%s
  }),

  // ── After a miss ──
  compareAnswer: select({
%s
  }),
  comparePick: select({
%s
  }),
  wider: select({
%s
  }),
  narrower: select({
%s
  }),
""" % (sel(lambda w, p, a: a + ' ' + p), sel(lambda w, p, a: ('la ' if a == 'una' else 'el ') + w), sel(lambda w, p, a: a + ' ' + w), apart('más'), apart('menos')))

write_catalog(E + 'contour-drill.messages.es.ts', 'Contour', [
    '',
    'A way has its verb on a pad and alone (`Sube`), and a noun inside a',
    'sentence: `Era una subida`, `te ha sonado a una bajada`.',
], 'ContourDrillMessages', 'contour-drill', 'i18n:ear-contour-drill', """  // ── On its "?" sheet ──
  measures: '{faculty} · dirección',
  description:
    'Dos sonidos rápidos: ¿el segundo sube, baja o es igual? Es fácil hasta que las diferencias se encogen: en el nivel más alto son de un cuarto de tono o menos, y ahí seguir el contorno ya es distinguir dos sonidos casi iguales.',

  // ── Before a run ──
  prompt: 'Dos sonidos rápidos. ¿Hacia dónde ha ido el segundo?',

  // ── The answer is due ──
  question: '¿Hacia dónde ha ido?',

  // ── The answer, in the verdict and after it ──
  alone: select({ up: 'Sube', down: 'Baja', same: 'Igual' }),
  inLine: select({
    up: 'una subida',
    down: 'una bajada',
    same: 'una nota repetida',
  }),

  // ── After a miss ──
  compareAnswer: select({
    up: 'la subida',
    down: 'la bajada',
    same: 'la nota repetida',
  }),
  comparePick: select({
    up: 'una subida',
    down: 'una bajada',
    same: 'una nota repetida',
  }),
""")

write_catalog(E + 'echo-drill.messages.es.ts', 'Echo, the drill', [], 'EchoDrillMessages', 'echo-drill', 'i18n:ear-echo-drill', """  // ── On its "?" sheet ──
  measures: '{faculty} · dictado',
  description:
    'Una cadencia fija la tonalidad y después suena una frase corta, de tres a seis notas. Repítela en la escalera, nota a nota y en orden: 1 es casa, y 1′, la casa de arriba. Con la tecla Retroceso quitas una nota antes de dar la última; la frase se evalúa entera. Tras un fallo vuelve a sonar, más despacio. A medida que sube tu índice, las frases pasan de notas vecinas a saltos.',

  // ── Before a run ──
  prompt: 'Una frase en una tonalidad ya fijada. Repítela en orden.',
  singNote:
    'Cuando la frase haya sonado, cántala o tócala a tu ritmo: la tira muestra cada nota que oye el micrófono, y la respuesta se cierra sola tras un momento de silencio, o con «Hecho». Las rondas cantadas llevan un índice aparte; las frases conservan la dificultad que les han dado las rondas en pantalla.',
""")

write_catalog(E + 'span-drill.messages.es.ts', 'Span', [
    '',
    "The run's staircase and the ladder are both an `escalera`: here only the",
    'ladder is called so.',
], 'SpanDrillMessages', 'span-drill', 'i18n:ear-span-drill', """  // ── On its "?" sheet ──
  measures: '{faculty} · memoria',
  description:
    'Una cadencia fija la tonalidad y después suena una frase. Repítela en la escalera, nota a nota y en orden; la tecla Retroceso quita la última. Si la repites entera, la siguiente tiene una nota más; si se escapa alguna, se acorta. Tu lectura se cuenta en notas recordadas: la frase más larga que tu oído retiene entera.',

  // ── Before the first question ──
  prompt: @@Para empezar, una frase de {n} nota. Repítela entera y crecerá mientras la recuerdes.|Para empezar, una frase de {n} de notas. Repítela entera y crecerá mientras la recuerdes.|Para empezar, una frase de {n} notas. Repítela entera y crecerá mientras la recuerdes.@@,
  singNote:
    'Cuando la frase haya sonado, cántala o tócala a tu ritmo: la tira muestra cada nota que oye el micrófono, y la respuesta se cierra sola tras un momento de silencio, o con «Hecho». Una ronda cantada es solo de práctica y lleva una lectura aparte, la de la voz; la calibración se responde siempre en pantalla.',

  // ── The staircase's level ──
  caption: 'Longitud',

  // ── The verdict, said over the stage ──
  held: @@Entera. {n} nota: {phrase}. La frase crece.|Entera. {n} de notas: {phrase}. La frase crece.|Entera. Las {n} notas: {phrase}. La frase crece.@@,
  slippedTapped: @@Se desvía en la nota {note} de {n}. Era {phrase} y has tocado {answer}. La frase se acorta.|Se desvía en la nota {note} de {n}. Era {phrase} y has tocado {answer}. La frase se acorta.|Se desvía en la nota {note} de {n}. Era {phrase} y has tocado {answer}. La frase se acorta.@@,
  slippedSang: @@Se desvía en la nota {note} de {n}. Era {phrase} y has cantado {answer}. La frase se acorta.|Se desvía en la nota {note} de {n}. Era {phrase} y has cantado {answer}. La frase se acorta.|Se desvía en la nota {note} de {n}. Era {phrase} y has cantado {answer}. La frase se acorta.@@,
  slippedSilent: @@Se desvía en la nota {note} de {n}. Era {phrase}. La frase se acorta.|Se desvía en la nota {note} de {n}. Era {phrase}. La frase se acorta.|Se desvía en la nota {note} de {n}. Era {phrase}. La frase se acorta.@@,
""")

write_catalog(E + 'merc/room-loupe.messages.es.ts', "The loupe, Hairline's instrument", [], 'RoomLoupeMessages', 'room-loupe', 'i18n:ear-room-loupe', """  // `El primero, más agudo` is 151 px of 142.
  higher: select({
    first: 'El 1.º, más agudo',
    second: 'El 2.º, más agudo',
  }),

  // ── The instrument's name, to a screen reader ──
  apart:
    'Una escala vertical bajo una lupa: dos líneas finas, separadas {gap}',
  firstHigher: @@Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} vez; el primer sonido, más agudo|Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} de veces; el primer sonido, más agudo|Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} veces; el primer sonido, más agudo@@,
  secondHigher: @@Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} vez; el segundo sonido, más agudo|Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} de veces; el segundo sonido, más agudo|Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} veces; el segundo sonido, más agudo@@,
""")

write_catalog(E + 'merc/lit/lit-dial.messages.es.ts', "The dial, Leap's instrument", [], 'LitDialMessages', 'lit-dial', 'i18n:ear-lit-dial', """  // ── Drawn, in lower case ──
  root: 'fundamental',
  octave: 'octava',
  semitones: @@{n} semitono|{n} de semitonos|{n} semitonos@@,

  // ── The instrument's name, to a screen reader ──
  atRest: 'Un arco de doce semitonos, en reposo',
  sounding: 'Un arco de doce semitonos: suena la nota {note}',
  hunting: 'Un arco de doce semitonos: la aguja busca',
  told: @@Un arco de doce semitonos: {name}, {n} semitono|Un arco de doce semitonos: {name}, {n} de semitonos|Un arco de doce semitonos: {name}, {n} semitonos@@,
""")

write_catalog(E + 'merc/lit/lit-strings.messages.es.ts', "The two strings, Beat Hunt's instrument", [], 'LitStringsMessages', 'lit-strings', 'i18n:ear-lit-strings', """  // ── Drawn on the two panels ──
  pair: select({ first: 'Par 1', second: 'Par 2' }),
  // The rate after it says `batimientos` already.
  beating: 'Desafinado · {rate}',
  inTune: 'Afinado',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Dos cuerdas de luz, en reposo',
  sounding: select({
    first: 'Dos cuerdas de luz: suena el primer par',
    second: 'Dos cuerdas de luz: suena el segundo par',
  }),
  told: select({
    first: 'Dos cuerdas de luz: el desafinado era el primer par, {rate}',
    second: 'Dos cuerdas de luz: el desafinado era el segundo par, {rate}',
  }),
""")

T = 'El trazo de una pluma'
write_catalog(E + 'merc/lit/lit-trace.messages.es.ts', "The pen, Contour's instrument", [], 'LitTraceMessages', 'lit-trace', 'i18n:ear-lit-trace', """  // ── Drawn on the sheet, in lower case ──
  firstTone: 'primer sonido',
  secondTone: 'el segundo sonido: tú decides',
  went: '{way} · {cents}',

  // ── The instrument's name, to a screen reader ──
  atRest: 'T, en reposo',
  sounding: select({
    first: 'T: dibuja el primer sonido',
    second: 'T: suena el segundo sonido',
  }),
  waiting: 'T, a la espera del segundo sonido',
  toldUp: @@T: el segundo sonido ha subido {n} cent|T: el segundo sonido ha subido {n} de cents|T: el segundo sonido ha subido {n} cents@@,
  toldDown: @@T: el segundo sonido ha bajado {n} cent|T: el segundo sonido ha bajado {n} de cents|T: el segundo sonido ha bajado {n} cents@@,
  toldSame: 'T: el segundo sonido era igual',
  toldWay: select({
    up: 'T: el segundo sonido ha subido',
    down: 'T: el segundo sonido ha bajado',
  }),
""".replace("'T", "'" + T).replace('@@T', '@@' + T).replace('|T', '|' + T))
