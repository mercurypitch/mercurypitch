// ============================================================
// The Ear Quiz's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A round is a `ronda`, the quiz in a sentence is `el test`, and a piano step
// is `un semitono`, said once as `de una tecla del piano a la siguiente`.
//
// A line about somebody else's ear (`pitchThey` and its like) never opens with
// a verb that is also an order: `Distingue …` and `Recuerda …`, with nobody
// named, tell the reader to do it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarQuizMessages } from './ear-quiz.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-quiz.es',
  {
    brand: 'MercuryPitch',
    name: 'Ear Quiz',

    // ── The start ──
    title: '¿Tienes buen oído?',
    lede: '26 sonidos cortos y una pregunta sobre cada uno. Descubre qué oído tienes: de afinador de pianos, de baterista o de mirlo.',
    start: 'Empezar el test',
    practical:
      'Activa el sonido y ponte auriculares si tienes. Unos 3\u00a0minutos, gratis, sin\u00a0cuenta.',
    soundless:
      'Este navegador no puede reproducir los sonidos del test. Prueba con otro.',
    getsHarder:
      'Se complica hasta que se te escapa una. Le pasa a todo el mundo.',
    apart: select({ whole: 'Un semitono', half: 'Medio semitono' }),
    apartBy: plural({
      one: '1/{n} de semitono',
      many: '1/{n} de semitono',
      other: '1/{n} de semitono',
    }),
    roundsTitle: 'Tres rondas',
    roundName: select({
      tones: 'Dos sonidos',
      clicks: 'Seis clics',
      tune: 'Una melodía, dos veces',
    }),
    roundAsks: select({
      tones: '¿Cuál es más agudo?',
      clicks: '¿Cuál va a destiempo?',
      tune: '¿Qué nota ha cambiado?',
    }),

    // ── The start, from somebody's link ──
    challengeTitle: '¿Tienes un oído mejor que este?',
    challengeLede:
      'Es el oído de quien te ha enviado el enlace. Juega las mismas tres rondas: gana quien se lleve más.',
    challengeStart: 'Aceptar el reto',

    // ── A round ──
    roundOf: 'Ronda {n} de 3',
    questionOf: 'Pregunta {n} de {all}',
    leave: 'Salir del test',
    ready: select({
      tones: 'Dos sonidos. Toca el más agudo.',
      clicks: 'Seis clics. Uno de los cuatro últimos se adelanta o se retrasa.',
      tune: 'Una melodía y, después, la misma con una nota cambiada.',
    }),
    tuneFirst: 'Esta es la melodía.',
    tuneSecond: 'Otra vez, con una nota cambiada.',
    ask: select({
      tones: '¿Qué sonido es más agudo?',
      clicks: '¿Cuál de los cuatro últimos va a destiempo?',
      tune: '¿Qué nota ha cambiado?',
    }),
    first: 'El primero',
    second: 'El segundo',
    clickPad: 'Clic {n}',
    notePad: 'Nota {n}',
    yourPick: 'Tu respuesta',
    theAnswer: 'La respuesta correcta',
    hearAgain: 'Oír otra vez',
    held: 'No sale ningún sonido. Toca «Oír otra vez».',

    rightTone: select({ first: 'Sí, el primero.', second: 'Sí, el segundo.' }),
    wrongTone: select({ first: 'Era el primero.', second: 'Era el segundo.' }),
    rightClick: 'Sí, el clic {n}.',
    wrongClick: 'Era el clic {n}.',
    rightNote: 'Sí, la nota {n}.',
    wrongNote: 'Era la nota {n}.',
    higherBy: select({
      exact: 'Por un semitono: de una tecla del piano a la siguiente.',
      one: 'Por cerca de un semitono.',
      two: 'Por cerca de dos semitonos.',
      half: 'Por medio semitono.',
    }),
    higherByPart: plural({
      one: 'Por 1/{n} de semitono.',
      many: 'Por 1/{n} de semitono.',
      other: 'Por 1/{n} de semitono.',
    }),
    clickCame: select({
      early: 'Se ha adelantado {ms}\u00a0ms.',
      late: 'Se ha retrasado {ms}\u00a0ms.',
    }),
    noteWent: select({ up: 'Ha subido.', down: 'Ha bajado.' }),
    streak: '{n} aciertos seguidos',
    firstMiss: 'Nadie las acierta todas.',

    // ── A reading ──
    readingName: select({ tones: 'Tono', clicks: 'Ritmo', tune: 'Melodías' }),
    cents: plural({
      one: '{n}\u00a0cent',
      many: '{n} de cents',
      other: '{n}\u00a0cents',
    }),
    ms: '{n}\u00a0ms',
    notes: plural({
      one: '{n}\u00a0nota',
      many: '{n} de notas',
      other: '{n}\u00a0notas',
    }),
    noTune: 'Menos de 3\u00a0notas',
    noTuneOf: 'menos de 3\u00a0notas',
    about: 'Cerca de {value}',
    orMore: '{value} o más',
    band: select({
      tones:
        'Probablemente, entre {low} y {high}. Un\u00a0semitono, de una tecla del piano a la siguiente, son 100\u00a0cents.',
      clicks:
        'Probablemente, entre {low} y {high}. Un\u00a0fotograma de cine dura 42\u00a0ms.',
    }),
    bandOrMore: select({
      tones:
        'Probablemente, {low} o más. Un\u00a0semitono, de una tecla del piano a la siguiente, son 100\u00a0cents.',
      clicks:
        'Probablemente, {low} o más. Un\u00a0fotograma de cine dura 42\u00a0ms.',
    }),
    easy: select({ tones: 'Diferencia grande', clicks: 'Desfase grande' }),
    hard: select({ tones: 'Diferencia mínima', clicks: 'Desfase mínimo' }),
    pitchYou: plural({
      one: 'Con 1/{n} de semitono ya oyes la diferencia',
      many: 'Con 1/{n} de semitono ya oyes la diferencia',
      other: 'Con 1/{n} de semitono ya oyes la diferencia',
    }),
    pitchThey: plural({
      one: 'Con 1/{n} de semitono ya oye la diferencia',
      many: 'Con 1/{n} de semitono ya oye la diferencia',
      other: 'Con 1/{n} de semitono ya oye la diferencia',
    }),
    pitchWideYou: select({
      half: 'Con medio semitono ya oyes la diferencia',
      whole: 'Con un semitono, más\u00a0o\u00a0menos, ya oyes la diferencia',
      wider: 'Con más de un semitono ya oyes la diferencia',
    }),
    pitchWideThey: select({
      half: 'Con medio semitono ya oye la diferencia',
      whole: 'Con un semitono, más\u00a0o\u00a0menos, ya oye la diferencia',
      wider: 'Con más de un semitono ya oye la diferencia',
    }),
    timingYou: plural({
      one: 'Con {n}\u00a0milésima de segundo ya notas el desfase',
      many: 'Con {n} de milésimas de segundo ya notas el desfase',
      other: 'Con {n}\u00a0milésimas de segundo ya notas el desfase',
    }),
    timingThey: plural({
      one: 'Con {n}\u00a0milésima de segundo ya nota el desfase',
      many: 'Con {n} de milésimas de segundo ya nota el desfase',
      other: 'Con {n}\u00a0milésimas de segundo ya nota el desfase',
    }),
    timingFarYou: 'Un clic que va muy a\u00a0destiempo sí lo notas',
    timingFarThey: 'Un clic que va muy a\u00a0destiempo sí lo nota',
    tuneYou: 'Retienes una melodía tan larga como {song}',
    tuneThey: 'Retiene una melodía tan larga como {song}',
    noTuneYou: 'Aún se te escapa una melodía de tres notas',
    noTuneThey: 'Aún se le escapa una melodía de tres notas',
    song: select({
      '3': '«Fum, fum, fum»',
      '4': '«Noche de paz»',
      '5': '«Arroz con leche»',
      '6': '«Los pollitos dicen»',
      '7': '«Estrellita, ¿dónde estás?»',
      '8': '«Cucú, cantaba la rana»',
      '9': '«Ahora que vamos despacio»',
    }),
    you: 'Tú: {value}',
    them: 'Tu rival: {value}',
    roundWon: select({
      you: 'Ganas tú',
      them: 'Gana tu rival',
      even: 'Empate',
    }),

    // ── Between rounds ──
    nextUp: select({
      clicks:
        'Ahora, seis clics. Uno de los cuatro últimos se adelanta o se retrasa.',
      tune: 'Última ronda. Una melodía suena dos veces, y en la segunda cambia una nota.',
    }),
    startRound: 'Empezar la ronda {n}',

    // ── The result ──
    earName: select({
      tuner: 'Tienes oído\nde afinador',
      drummer: 'Tienes oído\nde baterista',
      mockingbird: 'Tienes oído\nde mirlo',
      bandleader: 'Tienes oído\npara dirigir',
      cat: 'Tienes oído\nde gato',
    }),
    cardName: select({
      tuner: 'Oído de afinador',
      drummer: 'Oído de baterista',
      mockingbird: 'Oído de mirlo',
      bandleader: 'Oído para dirigir',
      cat: 'Oído de gato',
    }),
    earWhy: select({
      tuner:
        'El tono ha sido tu mejor ronda. Eres quien se da cuenta cuando se afloja una sola cuerda.',
      drummer:
        'El ritmo ha sido tu mejor ronda. Eres quien se da cuenta cuando la banda se acelera.',
      mockingbird:
        'Las melodías han sido tu mejor ronda. Eres quien se queda con el estribillo a\u00a0la\u00a0primera.',
      bandleader:
        'Tono, ritmo y melodías han salido igualados. Eres quien oye a toda la banda a\u00a0la\u00a0vez.',
      cat: 'Las tres rondas se han complicado pronto. Los gatos también lo oyen todo, y casi todo les da igual.',
    }),
    match: select({
      win: 'Ganas {you}\u00a0a\u00a0{them}.',
      lose: 'Gana tu\u00a0rival, {them}\u00a0a\u00a0{you}.',
      draw: 'Empate, {you}\u00a0a\u00a0{them}.',
    }),
    rematch: 'Ha estado igualado. La revancha podría salir al revés.',
    cardAlt: 'Tu tarjeta, con tus tres resultados.',
    share: 'Compartir',
    copyLink: 'Copiar enlace',
    linkDoes: 'Quien abra tu enlace jugará contra tu oído.',
    linkCopied: 'Enlace copiado. Envíaselo a alguien que tenga oído.',
    linkFailed: 'Este navegador no ha dejado copiar el enlace. Aquí lo tienes:',
    playAgain: 'Jugar otra vez',
    shareTitle: 'Mi oído',
    shareTones: plural({
      one: 'Con 1/{n} de semitono ya oigo la diferencia entre dos notas. ¿Tienes mejor oído que yo? {link}',
      many: 'Con 1/{n} de semitono ya oigo la diferencia entre dos notas. ¿Tienes mejor oído que yo? {link}',
      other:
        'Con 1/{n} de semitono ya oigo la diferencia entre dos notas. ¿Tienes mejor oído que yo? {link}',
    }),
    shareClicks: plural({
      one: 'Con {n}\u00a0milésima de segundo ya noto que un clic va a destiempo. ¿Tienes mejor oído que yo? {link}',
      many: 'Con {n} de milésimas de segundo ya noto que un clic va a destiempo. ¿Tienes mejor oído que yo? {link}',
      other:
        'Con {n}\u00a0milésimas de segundo ya noto que un clic va a destiempo. ¿Tienes mejor oído que yo? {link}',
    }),
    shareTune: plural({
      one: 'He encontrado la nota cambiada en una melodía de {n}\u00a0nota. ¿Tienes mejor oído que yo? {link}',
      many: 'He encontrado la nota cambiada en una melodía de {n} de notas. ¿Tienes mejor oído que yo? {link}',
      other:
        'He encontrado la nota cambiada en una melodía de {n}\u00a0notas. ¿Tienes mejor oído que yo? {link}',
    }),
    shareCat:
      'Tengo oído de gato: lo oye todo y casi todo le da igual. ¿Tienes mejor oído que yo? {link}',

    // ── The way into the app ──
    labTitle: select({
      tones: 'El tono ha sido tu ronda más difícil',
      clicks: 'El ritmo ha sido tu ronda más difícil',
      tune: 'Las melodías han sido tu ronda más difícil',
    }),
    labStart: select({
      tones: 'Empieza por el tono',
      clicks: 'Empieza por el ritmo',
      tune: 'Empieza por las melodías',
    }),
    labBody: select({
      tones:
        'La sala Ear Lab hace la misma pregunta en rondas de más\u00a0o\u00a0menos un minuto y guarda cada resultado. Gratis, sin\u00a0cuenta.',
      clicks:
        'La sala Ear Lab usa los mismos seis clics en rondas de más\u00a0o\u00a0menos un minuto y guarda cada resultado. Gratis, sin\u00a0cuenta.',
      tune: 'En la sala Ear Lab repites melodías nota a nota, en rondas de más\u00a0o\u00a0menos un minuto, y se guarda cada resultado. Gratis, sin\u00a0cuenta.',
    }),
    openDrill: select({
      tones: 'Practicar el tono',
      clicks: 'Practicar el ritmo',
      tune: 'Practicar melodías',
    }),
    openLab: 'Ver toda la sala Ear Lab',

    // ── The card ──
    cardBrand: 'MercuryPitch Ear Quiz',
    cardWhy: select({
      tuner: 'Se da cuenta cuando se afloja una sola cuerda.',
      drummer: 'Se da cuenta cuando la banda se acelera.',
      mockingbird: 'Se queda con el estribillo a la primera.',
      bandleader: 'No se le escapa ni un instrumento de la banda.',
      cat: 'Lo ha oído todo. Casi todo le ha dado igual.',
    }),
    cardWon: 'Reto ganado, {you} a {them}',
    cardAsk: '¿Y el tuyo?',
  } satisfies Translation<EarQuizMessages>,
  { sameAsEnglish: ['brand', 'name', 'cardBrand'] },
)
