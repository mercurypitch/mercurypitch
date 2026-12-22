// ============================================================
// The native onboarding, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Merc's lines keep the English order and about its length.
//
//   «aaa», «uuu»   the vowels Merc sings for 'ahh' and 'ooo', as a Spanish
//                  singer writes them
//   un {note}      a note's name is masculine, whichever article the
//                  English takes

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OnboardingMessages } from './onboarding.messages'

export const MESSAGES = registerCatalog('i18n:onboarding.es', {
  title: 'Tu primera nota',
  skip: 'Omitir',
  stepOf: 'Paso {step} de {steps}',

  // ── The first note ──
  hello: 'Hola, soy Merc.',
  startHere: 'Empieza aquí: la sala de canto.',
  ask: 'Cántame una nota, la que quieras.',
  example: 'Ejemplo',
  hearExample: 'Escuchar el ejemplo',
  sing: 'Cantar una nota',
  listens: 'Merc escucha mientras cantas y dibuja tu tono en pantalla.',
  opening: 'Abriendo el micrófono',
  listening: 'Escuchando. Toca para parar',
  micListening: 'Escuchando',
  // The mic is what closes: «se para» also means "stands up" in Latin America.
  stopsItself: 'Se cierra solo. No hace falta tocar nada.',
  hold: 'Mantenla ahí.',
  holdLonger: 'Mantenla un poco más.',
  comeCloser: 'No llego a oír ninguna nota. Acércate un poco.',
  anyNote: 'Cualquier nota vale. Di «aaa» y mantenla.',
  missed:
    'No he oído ninguna nota. Toca el micrófono para intentarlo otra vez.',
  // Of a note and of a range, so it agrees with neither.
  gotIt: 'Ya está',
  findRange: 'Encontrar mi rango',
  findRangeAgain: 'Encontrar mi rango otra vez',
  skipped: 'No pasa nada. Mejor cantamos una frase.',
  skippedToKeep: 'Aquí lo tienes para cuando quieras.',
  withoutMic: 'Continuar sin micrófono',
  micOff: 'No te oigo. El micrófono está desactivado en Ajustes.',
  micStillOff: 'Sigue desactivado. Activa Micrófono en Ajustes.',
  micFailed:
    'El micrófono no se ha abierto. Puede que lo esté usando otra app.',
  micStillFailed:
    'Sigue sin abrirse. Cierra la otra app y vuelve a intentarlo.',
  voicePromise: select({
    phone: 'Tu voz se queda en este teléfono.',
    iPad: 'Tu voz se queda en este iPad.',
    tablet: 'Tu voz se queda en esta tableta.',
  }),
  heard: select({ a: 'Eso es un {note}.', an: 'Eso es un {note}.' }),
  noteMeaning:
    '{note} es el nombre de la nota que has cantado. Las notas más agudas llevan números más altos.',

  // ── The range ──
  rangeTitle: 'Tu rango',
  rangeOffer: 'Encuentra tu rango y consigue tu huella vocal',
  slideDown:
    'Empieza cerca de tu voz hablada. Desliza un «uuu» hacia abajo mientras sea cómodo.',
  slideUp:
    'La misma nota otra vez. Desliza un «uuu» hacia arriba mientras sea cómodo.',
  slideUpDeep:
    'La misma nota otra vez. Desliza la voz hacia arriba sin que suene fina ni se quiebre.',
  slideDownNudge:
    'Cualquier nota cómoda con «uuu» y luego desliza la voz hacia abajo.',
  slideUpNudge: 'La misma nota con «uuu» y luego desliza la voz hacia arriba.',
  listenFirst: 'Primero escucha y luego prueba tú.',
  mercsTurnSing: 'Turno de Merc. Toca para cantar ya',
  unheard:
    'No he podido seguir tu voz. Toca el micrófono y deslízala con «uuu».',
  narrow:
    'Tu voz se ha quedado cerca de una sola nota. Toca el micrófono y deslízala más.',
  seeVoice: 'Ver mi voz',
  rangeLine: 'De {low} a {high}. Ese es tu rango hoy.',
  rangeMeaning: 'De tu nota más grave a la más aguda: {span}.',
  spanUnder: 'menos de una octava',
  spanWhole: select({
    '1': 'alrededor de una octava',
    '2': 'unas dos octavas',
    '3': 'unas tres octavas',
    '4': 'unas cuatro octavas',
    '5': 'unas cinco octavas',
    '6': 'unas seis octavas',
    '7': 'unas siete octavas',
    '8': 'unas ocho octavas',
    '9': 'unas nueve octavas',
    '10': 'unas diez octavas',
  }),
  spanWholeMany: plural({
    one: 'alrededor de {n} octava',
    many: 'alrededor de {n} de octavas',
    other: 'unas {n} octavas',
  }),
  spanAndHalf: select({
    '1': 'alrededor de una octava y media',
    '2': 'unas dos octavas y media',
    '3': 'unas tres octavas y media',
    '4': 'unas cuatro octavas y media',
    '5': 'unas cinco octavas y media',
    '6': 'unas seis octavas y media',
    '7': 'unas siete octavas y media',
    '8': 'unas ocho octavas y media',
    '9': 'unas nueve octavas y media',
    '10': 'unas diez octavas y media',
  }),
  spanAndHalfMany: plural({
    one: 'alrededor de {n} octava y media',
    many: 'alrededor de {n} de octavas y media',
    other: 'unas {n} octavas y media',
  }),

  // ── The reveal ──
  revealTitle: 'Tu voz',
  // Said of the voice, never of the singer.
  voiceType: select({
    Bass: 'Tu voz es de bajo',
    'Bass-baritone': 'Tu voz es de bajo-barítono',
    Baritone: 'Tu voz es de barítono',
    Tenor: 'Tu voz es de tenor',
    Alto: 'Tu voz es de contralto',
    'Mezzo-soprano': 'Tu voz es de mezzosoprano',
    Soprano: 'Tu voz es de soprano',
  }),
  rangeSubline: 'De {low} a {high} · {span}',
  twinLabel: 'Tu voz gemela',
  // The no-break space keeps "el tuyo" on one line.
  twinMeaning: 'Una gran voz con un rango como el\u00a0tuyo.',
  voiceprint: 'Esa es tu huella vocal. Cambia a medida que practicas.',
  keepVoiceprint: 'Guardar mi huella vocal',
  singWithMerc: 'Cantar una frase con Merc',
  continue: 'Continuar',
  share: 'Compartir',
  shareTitle: 'Mi huella vocal',
  shareTwin: '{twin} es mi voz gemela.',
  shareRange: 'Mi rango va de {low} a {high}.',
  linkCopied: 'Enlace copiado.',
  shareFailed: 'No se ha podido abrir el menú para compartir.',

  // ── The sung line ──
  lineTitle: 'Canta una frase',
  lineAsk: 'Primero escucha y luego cántala tú.',
  lineAskAgain: 'Aquí va otra vez. Escucha y luego cántala tú.',
  lineGo:
    '¿Llevas poco cantando? Escúchala varias veces o prueba con tres notas.',
  threeGo: 'Tres notas, cada una más grave. Escúchalas las veces que quieras.',
  lineHow: 'Merc la canta primero y luego es tu turno.',
  singLine: 'Cantar la frase',
  singBack: 'Cantarla yo',
  hearAgain: 'Escuchar otra vez',
  threeNotes: 'Tres notas',
  wholeLine: 'La frase entera',
  mercsTurn: 'Turno de Merc',
  humAlong: 'Tararea con Merc si quieres. Esta parte no puntúa.',
  turnNext: 'Justo después es tu turno.',
  yourTurn: 'Tu turno. Canta al acabar la cuenta.',
  getReady: 'Prepárate',
  getReadyStop: 'Prepárate. Toca para parar',
  lineUnheard: 'No te he oído. Toca el micrófono y canta la frase.',
  again: 'Otra vez',
  tryThree: 'Probar con tres notas',
  lineScore: plural({
    one: '{hit} de {n} nota afinada',
    many: '{hit} de {n} de notas afinadas',
    other: '{hit} de {n} notas afinadas',
  }),

  // `Las diez` alone is the time of day, so the notes are named.
  allClean: select({
    '0': 'Ninguna nota. Limpio.',
    '1': 'La única nota. Limpia.',
    '2': 'Las dos notas. Limpias.',
    '3': 'Las tres notas. Limpias.',
    '4': 'Las cuatro notas. Limpias.',
    '5': 'Las cinco notas. Limpias.',
    '6': 'Las seis notas. Limpias.',
    '7': 'Las siete notas. Limpias.',
    '8': 'Las ocho notas. Limpias.',
    '9': 'Las nueve notas. Limpias.',
    '10': 'Las diez notas. Limpias.',
  }),
  allCleanMany: plural({
    one: '{n} nota. Limpia.',
    many: '{n} de notas. Limpias.',
    other: 'Las {n} notas. Limpias.',
  }),
  nearlyHairFlat: 'Casi todas. El resto, un pelo por debajo.',
  nearlyFlat: 'Casi todas. El resto, por debajo. Cántalas más agudas.',
  nearlyHairSharp: 'Casi todas. El resto, un pelo por encima.',
  nearlySharp: 'Casi todas. El resto, por encima. Cántalas más graves.',
  nearlyUnsung: 'Casi todas. El resto se ha quedado sin cantar.',
  nearlyMixed: 'Casi todas. Para el resto, escucha otra vez.',
  startHighFlat: 'Buen comienzo. Las notas agudas piden subir un poco más.',
  startFlatLittle: plural({
    one: 'Buen comienzo. Una nota ha quedado por debajo. Cántala un poco más aguda.',
    many: 'Buen comienzo. Algunas notas han quedado por debajo. Cántalas un poco más agudas.',
    other:
      'Buen comienzo. Algunas notas han quedado por debajo. Cántalas un poco más agudas.',
  }),
  startFlat: plural({
    one: 'Buen comienzo. Una nota ha quedado por debajo. Cántala más aguda.',
    many: 'Buen comienzo. Algunas notas han quedado por debajo. Cántalas más agudas.',
    other:
      'Buen comienzo. Algunas notas han quedado por debajo. Cántalas más agudas.',
  }),
  startSharpLittle: plural({
    one: 'Buen comienzo. Una nota ha quedado por encima. Cántala un poco más grave.',
    many: 'Buen comienzo. Algunas notas han quedado por encima. Cántalas un poco más graves.',
    other:
      'Buen comienzo. Algunas notas han quedado por encima. Cántalas un poco más graves.',
  }),
  startSharp: plural({
    one: 'Buen comienzo. Una nota ha quedado por encima. Cántala más grave.',
    many: 'Buen comienzo. Algunas notas han quedado por encima. Cántalas más graves.',
    other:
      'Buen comienzo. Algunas notas han quedado por encima. Cántalas más graves.',
  }),
  startUnsung: plural({
    one: 'Buen comienzo. Una nota se ha quedado sin cantar. Cántalas todas.',
    many: 'Buen comienzo. Algunas notas se han quedado sin cantar. Cántalas todas.',
    other:
      'Buen comienzo. Algunas notas se han quedado sin cantar. Cántalas todas.',
  }),
  startMixed:
    'Buen comienzo. Escucha otra vez y luego repite la frase nota a nota.',
  warmingUp: 'Tu voz aún está calentando. Inténtalo otra vez.',
  warmingUpLine: 'Tu voz aún está calentando. Prueba primero con tres notas.',

  // ── What to do next ──
  nextTitle: 'El tono es una parte del canto',
  nextSays:
    'La respiración, el timbre, el ritmo y la emoción también marcan cómo suenas. Con ejercicios y canciones se trabaja todo.',
  doorWarmUp: 'Calentar la voz',
  doorWarmUpLine: plural({
    one: 'Respiración, timbre y una nota estable, en {n}\u00a0min más o menos.',
    many: 'Respiración, timbre y una nota estable, en unos {n}\u00a0min.',
    other: 'Respiración, timbre y una nota estable, en unos {n}\u00a0min.',
  }),
  doorEar: 'Entrenar el oído',
  doorEarLine: 'Oye mejor el tono y el ritmo, y cántalos mejor.',
  doorSong: 'Cantar una canción',
  doorSongLine: 'Sigue la letra y mira tu tono mientras cantas.',
  allRooms: 'Ver todas las salas',
} satisfies Translation<OnboardingMessages>)
