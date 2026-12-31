// ============================================================
// Voice Mirror's results, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.9). A visitor's numbers are a `resultado`, never a `lectura`,
// which is the Ear Lab's word. A note that was sung right is `lograda`. The
// picture is `la tarjeta`, and the two that can be sent are named by what is
// on them: `huella vocal`, `voz gemela`. `tesitura` is not said: English's
// "comfortable tessitura" is the part of the range one sings with ease.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorResultsMessages } from './mirror-results.messages'

export const MESSAGES = registerCatalog(
  'i18n:mirror-results.es',
  {
    // ── The two scores ──
    lamp: select({
      bullseye: '{note}: justo en la nota',
      hit: '{note}: lograda',
      close: '{note}: casi',
      miss: '{note}: no lograda',
      'no-voice': '{note}: no se ha oído ninguna nota',
    }),
    hits: plural({
      one: 'Has logrado {hits} de {n} nota, a menos de un tercio de\u00a0semitono.',
      many: 'Has logrado {hits} de {n} de notas, a menos de un tercio de\u00a0semitono.',
      other:
        'Has logrado {hits} de {n} notas, a menos de un tercio de\u00a0semitono.',
    }),
    baseline:
      'Es algo que se entrena, y este es tu punto de partida\u00a0real.',
    scoop:
      'Entras en las notas desde abajo y tardas unos {ms}\u00a0ms en llegar. Prueba a empezar directamente en la nota.',
    onset: 'Entrada limpia: llegas a la nota en\u00a0unos\u00a0{ms}\u00a0ms.',
    driftFlat: plural({
      one: 'Al mantener la nota, has bajado unos {drift}\u00a0cents por segundo, con un temblor de ±{n}\u00a0cent.',
      many: 'Al mantener la nota, has bajado unos {drift}\u00a0cents por segundo, con un temblor de ±{n}\u00a0de\u00a0cents.',
      other:
        'Al mantener la nota, has bajado unos {drift}\u00a0cents por segundo, con un temblor de ±{n}\u00a0cents.',
    }),
    driftSharp: plural({
      one: 'Al mantener la nota, has subido unos {drift}\u00a0cents por segundo, con un temblor de ±{n}\u00a0cent.',
      many: 'Al mantener la nota, has subido unos {drift}\u00a0cents por segundo, con un temblor de ±{n}\u00a0de\u00a0cents.',
      other:
        'Al mantener la nota, has subido unos {drift}\u00a0cents por segundo, con un temblor de ±{n}\u00a0cents.',
    }),
    vibratoIs: plural({
      one: 'Vibrato de {rate}\u00a0Hz, ±{n}\u00a0cent. Es parte de tu voz y no te resta\u00a0puntos.',
      many: 'Vibrato de {rate}\u00a0Hz, ±{n}\u00a0de\u00a0cents. Es parte de tu voz y no te resta\u00a0puntos.',
      other:
        'Vibrato de {rate}\u00a0Hz, ±{n}\u00a0cents. Es parte de tu voz y no te resta\u00a0puntos.',
    }),
    noRange:
      'Esta vez no se ha podido medir tu rango. Suele bastar con un sitio más silencioso.',

    // ── The picture, and the voice twin on its back ──
    voiceprintSays: 'Tu huella vocal: {readings}',
    semitones: plural({
      one: '{n} semitono',
      many: '{n} semitonos',
      other: '{n} semitonos',
    }),
    score: select({
      accuracy: 'precisión {score}',
      steadiness: 'estabilidad {score}',
    }),
    voiceprint: 'Tu huella vocal',
    reveal: 'Descubrir tu voz gemela',
    showVoiceprint: 'Mostrar tu huella vocal',
    tapToMeet: 'toca para conocer tu voz gemela',
    flipBack: 'toca para volver a tu huella\u00a0vocal',
    typeAndTwin: '{type} · como {singer}',
    onlyAHint:
      'Un parecido de rango, como juego. El tipo de voz y la gran voz con la que coincides dependen de más cosas que el rango, así que es solo una pista.',

    // ── The range test's own answer ──
    rangeResult: 'Resultado del\u00a0test',
    yourRange: 'Este es tu rango vocal: {notes}',
    closest: 'tipo más cercano:\u00a0{type}',
    rangeNote:
      'El tipo de voz es una guía orientativa, no un veredicto: también cuentan el timbre y la zona en la que cantas con comodidad. Más abajo están la precisión y la estabilidad.',

    // ── The buttons ──
    share: 'Compartir huella\u00a0vocal',
    shareHint: 'Compartir la tarjeta solo con la huella vocal',
    shareTwin: 'Compartir voz\u00a0gemela',
    shareTwinHint:
      'Compartir la tarjeta con el retrato de tu voz gemela detrás de los datos',
    copyLink: 'Copiar enlace',
    copyLinkHint: 'Copiar un enlace que abre esta huella vocal',
    openApp: 'Abrir MercuryPitch',
    options: 'Opciones',
    startOver: 'Empezar de cero',
    saved:
      'Se queda guardado en este dispositivo. Vuelve cuando quieras y verás qué ha\u00a0cambiado.',

    // ── The options of the picture ──
    optionsTitle: 'Opciones de la tarjeta',
    closeOptions: 'Cerrar las opciones de la tarjeta',
    trace: 'Línea de tono',
    traceHint: 'El recorrido de tu voz, dibujado en la\u00a0tarjeta.',
    story: 'Formato de historia',
    storyHint:
      'Una tarjeta vertical de 9:16, para historias, en lugar de la\u00a0cuadrada.',
    twinTrace: 'Línea en el retrato',
    twinTraceHint:
      'Si la desactivas, la cara de tu voz gemela queda despejada.',
    twinData: 'Datos en el retrato',
    twinDataHint: 'Rango, precisión y estabilidad en lugar del\u00a0texto.',
    copyCard: 'Copiar la imagen de la tarjeta',

    // ── Free Sing ──
    freeSing: 'Canto libre',
    inUse: 'rango\u00a0usado',
    livesAround:
      'Tu voz se mueve en torno a {note} · zona\u00a0cómoda: {notes}',
    breath: 'Respiración',
    style: 'Estilo',
    vibrato: 'Vibrato',
    phrases: plural({
      one: '{n} frase: lo habitual, {median}\u00a0s; la más larga, {longest}\u00a0s.',
      many: '{n} de frases: lo habitual, {median}\u00a0s; la más larga, {longest}\u00a0s.',
      other:
        '{n} frases: lo habitual, {median}\u00a0s; la más larga, {longest}\u00a0s.',
    }),
    breathSays: select({
      solid: 'Tu respiración sostiene bien la\u00a0voz.',
      building: 'Es una base para seguir trabajando la\u00a0respiración.',
    }),
    styleSays: select({
      mover: 'Te gusta el movimiento: tu melodía sube y baja\u00a0mucho.',
      sustainer: 'Te gusta quedarte a vivir en las notas\u00a0largas.',
      both: 'Equilibras las notas largas y el movimiento.',
    }),
    vibratoFree: plural({
      one: '{rate}\u00a0Hz, ±{n}\u00a0cent en tu nota más larga. Es algo tuyo que merece la pena conservar.',
      many: '{rate}\u00a0Hz, ±{n}\u00a0de\u00a0cents en tu nota más larga. Es algo tuyo que merece la pena conservar.',
      other:
        '{rate}\u00a0Hz, ±{n}\u00a0cents en tu nota más larga. Es algo tuyo que merece la pena conservar.',
    }),
    shareMine: 'Compartir mi huella\u00a0vocal',
    copy: 'Copiar',
    copyHint: 'Copiar la imagen de la huella vocal al portapapeles',
    singAgain: 'Volver a cantar',
    notEnough: 'No se ha oído lo\u00a0suficiente',
    quieterRoom:
      'Suele bastar con un sitio más silencioso o con cantar un poco más fuerte.',
  } satisfies Translation<MirrorResultsMessages>,
  { sameAsEnglish: ['vibrato'] },
)
