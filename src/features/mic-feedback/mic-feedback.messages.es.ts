// ============================================================
// The microphone's notices, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md),
// the three room noise settings' names among them: «Silencioso», «En casa»
// and «Ruidoso». `noisy` names the last by the name its screen shows.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicFeedbackMessages } from './mic-feedback.messages'

export const MESSAGES = registerCatalog('i18n:mic-feedback.es', {
  // ── While a melody plays ──
  micOff:
    'Tu micrófono está desactivado. Actívalo para que la app te oiga y te puntúe mientras sigues la melodía.',
  noInput:
    'Tu micrófono está activado, pero a Mercury Pitch no le llega ningún sonido útil. Comprueba la entrada elegida y cierra otras pestañas o apps que usen el micrófono.',
  tooQuiet:
    'El sonido llega demasiado bajo para seguir tu tono. Acércate, comprueba la ganancia de entrada y cierra otras pestañas o apps que usen este micrófono.',
  nudge:
    'Tu micrófono está desactivado. Actívalo para que la app oiga y puntúe tu práctica. Puedes activarlo y desactivarlo cuando quieras con el botón del micrófono.',
  enableMic: 'Activar micrófono',

  // ── Noise in the room sets off notes nobody sang ──
  microphone: 'Micrófono',
  noisy:
    'El ruido ambiente provoca notas falsas. Prueba el ajuste «Ruidoso» o ve a un sitio más silencioso.',
  noisyStill:
    'El ruido ambiente sigue provocando notas falsas. En un sitio más silencioso, la puntuación será más fiel.',
  openMicSettings: 'Abrir ajustes',

  // ── The check, from a Run button ──
  calibrateNeedsMic: 'Activa el micrófono para autocalibrar la sensibilidad.',
  calibrating: 'Calibrando. Guarda silencio un momento…',
  calibrated: select({
    quiet: 'Sensibilidad del micrófono: «Silencioso» (ruido ambiente).',
    home: 'Sensibilidad del micrófono: «En casa» (ruido ambiente).',
    noisy: 'Sensibilidad del micrófono: «Ruidoso» (ruido ambiente).',
  }),
} satisfies Translation<MicFeedbackMessages>)
