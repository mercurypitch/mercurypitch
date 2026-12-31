// ============================================================
// Voice Mirror's start screens, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.9). The three tasks are `pasos`: a `prueba` is a drill of the Ear
// Lab and an `ejercicio` one of Merc's. A door's title says `Encuentra`, as
// the app says `Encontrar mi rango`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorStartMessages } from './mirror-start.messages'

export const MESSAGES = registerCatalog('i18n:mirror-start.es', {
  // ── The doors ──
  headline: select({
    'vocal-range': 'Encuentra tu {lit}',
    'voice-type': 'Encuentra tu {lit}',
    'singer-match': '¿Qué cantante tiene {lit}',
    'voice-mirror': 'Conoce tu {lit}',
    'free-sing': 'Canta {lit}',
  }),
  lit: select({
    'vocal-range': 'rango vocal.',
    'voice-type': 'tipo de voz.',
    'singer-match': 'tu rango vocal?',
    'voice-mirror': 'voz gemela.',
    'free-sing': 'sin\u00a0más.',
  }),
  lede: select({
    'vocal-range':
      'Desliza la voz desde tu nota cómoda más grave hasta la más aguda. Lo primero que verás son las dos notas, los semitonos que abarcas y una guía orientativa de tu tipo de voz; con dos pasos cortos más se añaden la precisión y la estabilidad.',
    'voice-type':
      'Desliza la voz desde tu nota cómoda más grave hasta la más aguda. El resultado muestra con cuál de los seis tipos de voz, de bajo a soprano, coincide más tu rango: es una guía, no un veredicto. Con dos pasos cortos más se añaden la precisión y la estabilidad.',
    'singer-match':
      'Desliza la voz desde tu nota cómoda más grave hasta la más aguda, y de vuelta. Medimos las notas a las que llegas de verdad, situamos tu rango en uno de los seis tipos de voz y te presentamos una gran voz de ese tipo, en una tarjeta que puedes guardar o compartir.',
    'voice-mirror':
      'Canta en tres pasos cortos: encontramos tu rango, te presentamos una gran voz del mismo tipo que la tuya y dibujamos tu voz en una huella vocal que puedes compartir.',
    'free-sing':
      'Cuarenta segundos de lo que quieras. La canción de la ducha también vale. Sin objetivos ni puntuación: medimos el rango que usas de verdad, la nota a la que siempre vuelves y cuánto duran tus frases.',
  }),
  start: select({
    'vocal-range': 'Medir mi rango vocal',
    'voice-type': 'Encontrar mi tipo\u00a0de\u00a0voz',
    'singer-match': 'Encontrar a\u00a0mi\u00a0cantante',
    'voice-mirror': 'Encontrar mi voz\u00a0gemela',
    'free-sing': 'Cantar sin más · 40\u00a0s',
  }),
  howItWorks: select({
    'vocal-range': 'Cómo funciona el test',
    'voice-type': 'Cómo funciona el test',
    'singer-match': 'Cómo se elige tu cantante',
    'voice-mirror': 'Cómo funciona',
    'free-sing': 'Cómo funciona',
  }),
  breakGlass: 'Rompe un cristal con la voz',

  // ── The "i" in the corner ──
  privacy: 'Privacidad: cómo se trata tu audio',
  onlyYou: 'Solo tú puedes oírte.',
  analyzedHere: 'El análisis se hace aquí, en tu\u00a0navegador.',

  // ── A voiceprint that somebody sent ──
  sentToYou: 'Te han enviado esto',
  twinOf: '{singer} es la voz\u00a0gemela de {name}',
  theirTwin: '{singer} es su voz gemela',
  voiceprintOf: 'La huella vocal de {name}',
  theirVoiceprint: 'Su huella vocal',
  octaves: plural({
    one: '{n} octava',
    many: '{n} de octavas',
    other: '{n} octavas',
  }),
  semitones: plural({
    one: '{n} semitono',
    many: '{n} de semitonos',
    other: '{n} semitonos',
  }),
  firstStep:
    'Canta unas notas: medimos tu rango y te presentamos una gran voz del mismo tipo que\u00a0la\u00a0tuya.',
  secondStep:
    'Sigue cantando un minuto más o menos y medimos también tu precisión y tu estabilidad: así la próxima vez tendrás algo que\u00a0superar.',
  meetYours: 'Conocer mi voz',
} satisfies Translation<MirrorStartMessages>)
